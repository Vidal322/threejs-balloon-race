import * as THREE from 'three';

class Parser {
    constructor(context) {
        this.context = context;
    }

    async parseScene(sceneData) {
        if (!sceneData) {
            console.warn("No scene data provided to parse.");
            return;
        }
        if (!sceneData.graph) {
            this.parseScene(sceneData.yasf);
        }

        // Process globals 
        this.processGlobals(sceneData.globals);

        // Process fog settings
        this.processFog(sceneData.fog);

        // Load and store textures
        this.context.textures = await this.processTextures(sceneData.textures);

        // Create and store materials
        this.context.materials = this.processMaterials(sceneData.materials, this.context.textures);

        // Create and store cameras
        this.context.cameras = this.processCameras(sceneData.cameras);

        // Process the scene graph (root node and children)
        const rootNodeKey = sceneData.graph?.rootid;
        if (rootNodeKey) {
            this.processNode(sceneData.graph[rootNodeKey], sceneData.graph, true, null, rootNodeKey);
        } else {
            console.warn("No root node found in the scene graph.");
        }

        console.info("Scene parsing completed.");
    }

    processGlobals(globals) {
        if (!globals) return;

        this.context.scene.background = new THREE.Color(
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
        this.context.scene.add(ambientLight);
    }

    processFog(fog) {
        if (!fog) return;
        this.context.scene.fog = new THREE.FogExp2(fog.color, fog.density);
    }

    async processTextures(textures) {
        if (!textures) return {};
        const loadedTextures = {};

        const loadTexture = (filepath) => {
            return new Promise((resolve, reject) => {
                const loader = new THREE.TextureLoader();
                loader.load(
                    filepath,
                    (texture) => resolve(texture),
                    undefined,
                    (error) => reject(new Error(`Failed to load texture: ${filepath}`))
                );
            });
        };

        try {
            for (const textureKey of Object.keys(textures)) {
                const textureData = textures[textureKey];
                const texture = await loadTexture(textureData.filepath);
                loadedTextures[textureKey] = texture;
            }
        } catch (error) {
            console.error("Error loading textures:", error);
        }

        return loadedTextures;
    }

    processMaterials(materials, textures) {
        if (!materials) return {};
        const loadedMaterials = {};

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
                material.map = textures[materialData.textureref];
            }

            loadedMaterials[materialKey] = material;
        }

        return loadedMaterials;
    }

    processCameras(cameras) {
        if (!cameras) return {};
        const loadedCameras = {};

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

            loadedCameras[cameraKey] = camera;
        }

        return loadedCameras;
    }

    processNode(nodeData, graphData, isRoot = false, inheritedMaterial = null, nodeKey) {
        const { scene, materials, loadedNodes } = this.context;
        let node;

        switch (nodeData.type) {
            case "node":
                node = new THREE.Group();

                for (let transform of nodeData.transforms || []) {
                    this.applyTransform(node, transform);
                }

                let nodeMaterial = inheritedMaterial;
                if (nodeData.materialref) {
                    nodeMaterial = materials[nodeData.materialref.materialId];
                }

                for (let childKey in nodeData.children) {
                    let childData = nodeData.children[childKey];
                    let childNode = this.processNode(childData, graphData, false, nodeMaterial, childKey);
                    if (childNode) {
                        node.add(childNode);
                    }
                }

                if (isRoot) {
                    scene.add(node);
                    return;
                }

                return node;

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

                let rectangle = new THREE.Mesh(geometry, inheritedMaterial);

                for (let transform of nodeData.transforms || []) {
                    this.applyTransform(rectangle, transform);
                }

                return rectangle;

            case "noderef":
                if (loadedNodes[nodeKey]) {
                    return loadedNodes[nodeKey].clone();
                }

                let nodeRef = this.processNode(graphData[nodeKey], graphData, false, inheritedMaterial, nodeKey);
                loadedNodes[nodeKey] = nodeRef;
                return nodeRef.clone();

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
}

export { Parser };
