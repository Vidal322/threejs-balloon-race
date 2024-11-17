    import * as THREE from 'three';
    import { MyAxis } from './MyAxis.js';
    import { MyFileReader } from './parser/MyFileReader.js';

    /**
     *  This class contains the contents of our application
     */
    class MyContents {

        /**
         * Constructs the object
         * @param {MyApp} app The application object
         */
        constructor(app) {
            this.app = app;
            this.axis = null;
            this.reader = new MyFileReader(this.onSceneLoaded.bind(this));
            this.reader.open("scenes/demo/demo.json");
        }

        /**
         * Initializes the contents
         */
        init() {
            if (this.axis === null) {
                // Create and attach the axis to the scene
                this.axis = new MyAxis(this);
                this.app.scene.add(this.axis);

                this.materials = {};
                this.textures = {};
                this.cameras = {};
                this.loadedNodes = {};

            }

        }

        /**
         * Called when the scene JSON file load is completed
         * @param {Object} data The entire scene object
         */
        onSceneLoaded(data) {
            console.info("Scene loaded.");
            this.onAfterSceneLoadedAndBeforeRender(data);
        }

        printSceneData(data, indent = '') {
            for (let key in data) {
                if (typeof data[key] === 'object' && data[key] !== null) {
                    console.log(`${indent}${key}:`);
                    this.printSceneData(data[key], indent + '\t');
                } else {
                    console.log(`${indent}${key}: ${data[key]}`);
                }
            }
        }

        async processSceneData(sceneData) {
            // Recursive processing of scene data
            if (sceneData.globals === undefined) {
                console.log("Recursing into subscene...");
                this.processSceneData(sceneData.yasf);
                return;
            }
        
            console.log("Processing Data");
        
            // Process global settings
            this.processGlobals(sceneData.globals);
        
            // Process fog settings
            this.processFog(sceneData.fog);
        
            // Process textures
            await this.processTextures(sceneData.textures)
                
            // Process materials
            this.processMaterials(sceneData.materials);
        
            // Process cameras
            this.processCameras(sceneData.cameras);
        
            // Prcocess the root node
            this.processNode(sceneData.graph[sceneData.graph.rootid], sceneData.graph, true, null, sceneData.graph.rootid);
        }
        
        
        processGlobals(globals) {
            if (!globals) return;
        
            this.app.scene.background = new THREE.Color(
                globals.background.r,
                globals.background.g,
                globals.background.b
            );
        
            const ambientColor = new THREE.Color(
                globals.ambient.r,
                globals.ambient.g,
                globals.ambient.b
            );
            const ambientLight = new THREE.AmbientLight(ambientColor, 1); 
            this.app.scene.add(ambientLight);
        }
        
        processFog(fog) {
            if (!fog) return;
            this.app.scene.fog = new THREE.FogExp2(fog.color, fog.density);
        }
        
        async processTextures(textures) {
            if (!textures) return;
        
            this.textures = this.textures || {};
        
            // A helper function to load a texture with a promise
            const loadTexture = (filepath) => {
                return new Promise((resolve, reject) => {
                    const loader = new THREE.TextureLoader();
                    loader.load(
                        filepath,
                        (texture) => resolve(texture), // On success
                        undefined, // On progress (optional)
                        (error) => reject(new Error(`Failed to load texture: ${filepath}`)) // On error
                    );
                });
            };
        
            try {
                const textureKeys = Object.keys(textures);
                for (const textureKey of textureKeys) {
                    const textureData = textures[textureKey];
                    const texture = await loadTexture(textureData.filepath);
                    this.textures[textureKey] = texture;
                }
        
                console.log("All textures loaded");
            } catch (error) {
                console.error("Error loading textures:", error);
            }
        }
        
        
        processMaterials(materials) {
            if (!materials) return;
            this.materials = this.materials || {};
            for (let materialKey in materials) {
                let materialData = materials[materialKey];
                let material = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(materialData.color.r, materialData.color.g, materialData.color.b),
                    emissive: new THREE.Color(materialData.emissive.r, materialData.emissive.g, materialData.emissive.b),
                    roughness: 1 - materialData.shininess,
                    opacity: materialData.opacity,
                    transparent: materialData.transparent || false,
                });
        
                if (materialData.textureref) {
                    material.map = this.textures[materialData.textureref];
                }
        
                this.materials[materialKey] = material;
            }
        }
        
        processCameras(cameras) {
            if (!cameras) return;
            this.cameras = this.cameras || {};
            for (let cameraKey in cameras) {
                let cameraData = cameras[cameraKey];
                let camera;
        
                if (cameraData.type === "perspective") {
                    camera = new THREE.PerspectiveCamera(
                        cameraData.angle,
                        window.innerWidth / window.innerHeight,
                        cameraData.near,
                        cameraData.far
                    );
                    camera.position.set(cameraData.location.x, cameraData.location.y, cameraData.location.z);
                } else if (cameraData.type === "orthogonal") {
                    camera = new THREE.OrthographicCamera(
                        cameraData.left, cameraData.right, cameraData.top, cameraData.bottom,
                        cameraData.near, cameraData.far
                    );
                    camera.position.set(cameraData.location.x, cameraData.location.y, cameraData.location.z);
                    camera.lookAt(new THREE.Vector3(cameraData.target.x, cameraData.target.y, cameraData.target.z));
                }
        
                this.cameras[cameraKey] = camera;
            }
        }
        
        processNode(nodeData, graphData, isRoot = false, inheritedMaterial = null, nodeKey) {
            let node;
        
            switch (nodeData.type) {
                case "node":
                    // Create a generic Group for the node
                    node = new THREE.Group();
        
                    // Apply transforms to the node
                    for (let transform of nodeData.transforms || []) {
                        this.applyTransform(node, transform);
                    }
        
                    // Determine the material for the node (use node's material if available, otherwise inherit)
                    let nodeMaterial = inheritedMaterial;
                    if (nodeData.materialref) {
                        nodeMaterial = this.materials[nodeData.materialref.materialId];
                    }
        
                    // Process and attach child nodes
                    for (let childKey in nodeData.children) {
                        let childData = nodeData.children[childKey];
                        let childNode = this.processNode(childData, graphData, false, nodeMaterial, childKey); // Pass nodeMaterial to children
                        if (childNode) {
                            node.add(childNode); // Add the child node to this parent node
                        }
                    }
        
                    // Add the parent node to the scene if it's the root node
                    if (isRoot) {
                        this.app.scene.add(node);
                        return;
                    }
        
                    return node;
        
                case "pointlight":
                    // Create and configure a PointLight
                    let pointLight = new THREE.PointLight(
                        new THREE.Color(nodeData.color.r, nodeData.color.g, nodeData.color.b),
                        nodeData.intensity,
                        nodeData.distance
                    );
                    pointLight.position.set(nodeData.position.x, nodeData.position.y, nodeData.position.z);
                    return pointLight; // Return the PointLight directly
        
                    case "rectangle":
                        if (!nodeData.xy1 || !nodeData.xy2) {
                            console.warn(`Rectangle node is missing xy1 or xy2 properties.`);
                            return null;
                        }
                    
                        const width = Math.abs(nodeData.xy2.x - nodeData.xy1.x);
                        const height = Math.abs(nodeData.xy2.y - nodeData.xy1.y);
                    
                        let geometry = new THREE.PlaneGeometry(width, height);
                    
                        const offsetX = (nodeData.xy1.x + nodeData.xy2.x) / 2;
                        const offsetY = (nodeData.xy1.y + nodeData.xy2.y) / 2;
                        geometry.translate(offsetX, offsetY, 0);
                    
                        let rectangle = new THREE.Mesh(geometry, inheritedMaterial)
                        console.log(`texture used: ${inheritedMaterial.map}`)
                        console.log(inheritedMaterial.map.image)
                        if (nodeData.transforms) {
                            for (let transform of nodeData.transforms) {
                                this.applyTransform(rectangle, transform);
                            }
                        }
                    
                        return rectangle; 
                case "noderef":

                    if (this.loadedNodes[nodeKey]) {
                        console.log("Returning cached node: " + nodeKey);
                        return this.loadedNodes[nodeKey].clone(); // Return the referenced node if it has already been loaded
                    }
                    console.log("Creating node: " + nodeKey);
                    let nodeRef = this.processNode(graphData[nodeKey], graphData, false, inheritedMaterial, nodeKey); // Pass inherited material to referenced node
                    this.loadedNodes[nodeKey] = nodeRef; // Cache the loaded node
                    return nodeRef.clone(); // Return a clone of the referenced node
        
                default:
                    console.warn(`Unknown node type: ${nodeData.type}`);
                    return null;
            }
        }
        
        

        applyTransform(node, transformData) {
            
            if (transformData.type === "translate") {
                node.position.add(new THREE.Vector3(transformData.amount.x, transformData.amount.y, transformData.amount.z));
            } else if (transformData.type === "rotate") {
                node.rotation.x += THREE.MathUtils.degToRad(transformData.amount.x);
                node.rotation.y += THREE.MathUtils.degToRad(transformData.amount.y);
                node.rotation.z += THREE.MathUtils.degToRad(transformData.amount.z);
            } else if (transformData.type === "scale") {
                node.scale.set(
                    node.scale.x * transformData.amount.x,
                    node.scale.y * transformData.amount.y,
                    node.scale.z * transformData.amount.z
                );
            }
        }

        onAfterSceneLoadedAndBeforeRender(data) {
            // this.printSceneData(data);
            this.processSceneData(data);
        }

        update() {
        }
    }

    export { MyContents };
