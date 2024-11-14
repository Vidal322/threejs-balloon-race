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

                // const geometry = new THREE.PlaneGeometry(1, 1);
                // const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
                // const cube = new THREE.Mesh(geometry, material);
                // this.app.scene.add(cube);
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

        processSceneData(sceneData) {

            // Background color and ambient color
            console.log("Processing Data");
            if (sceneData.globals === undefined) {
                this.processSceneData(sceneData.yasf);
                return;
            }
            this.app.backgroundColor = new THREE.Color(sceneData.globals.background.r, sceneData.globals.background.g, sceneData.globals.background.b);
            this.app.ambientColor = new THREE.Color(sceneData.globals.ambient.r, sceneData.globals.ambient.g, sceneData.globals.ambient.b);

            // Fog settings
            const fog = sceneData.fog;
            this.app.scene.fog = new THREE.FogExp2(fog.color, fog.density);

            // Load textures
            this.textures = {};
            for (let textureKey in sceneData.textures) {
                let textureData = sceneData.textures[textureKey];
                this.textures[textureKey] = new THREE.TextureLoader().load(textureData.filepath);
            }

            // Materials
            this.materials = {};
            for (let materialKey in sceneData.materials) {
                let materialData = sceneData.materials[materialKey];
                let material = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(materialData.color.r, materialData.color.g, materialData.color.b),
                    emissive: new THREE.Color(materialData.emissive.r, materialData.emissive.g, materialData.emissive.b),
                    roughness: 1 - materialData.shininess,
                    metalness: 0.5,
                    opacity: materialData.opacity,
                    transparent: materialData.transparent || false,
                });

                if (materialData.textureref) {
                    material.map = this.textures[materialData.textureref];
                }

                this.materials[materialKey] = material;
            }

            // Cameras
            this.cameras = {};
            for (let cameraKey in sceneData.cameras) {
                let cameraData = sceneData.cameras[cameraKey];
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

            // Process scene graph and root node
            this.processNode(sceneData.graph.scene);
        }

        processNode(nodeData) {
            if (nodeData.type === "node") {
                let node = new THREE.Object3D();

                // Apply transforms
                for (let transform of nodeData.transforms || []) {
                    this.applyTransform(node, transform);
                }

                // Apply materials and meshes
                if (nodeData.materialref) {
                    let material = this.materials[nodeData.materialref];
                    if (material) {
                        node.material = material;
                    }
                }

                // Process children nodes
                for (let childKey in nodeData.children) {
                    let childData = nodeData.children[childKey];
                    this.processNode(childData);
                }

                this.app.scene.add(node);
            } else if (nodeData.type === "pointlight") {
                let pointLight = new THREE.PointLight(
                    new THREE.Color(nodeData.color.r, nodeData.color.g, nodeData.color.b),
                    nodeData.intensity,
                    nodeData.distance
                );
                pointLight.position.set(nodeData.position.x, nodeData.position.y, nodeData.position.z);
                this.app.scene.add(pointLight);
            } else if (nodeData.type === "rectangle") {
                let geometry = new THREE.PlaneGeometry(1, 1);
                let material = this.materials[nodeData.materialref] || new THREE.MeshStandardMaterial({ color: 0xFFFFFF });
                let rectangle = new THREE.Mesh(geometry, material);

                this.applyTransform(rectangle, nodeData.transforms);
                this.app.scene.add(rectangle);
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
            this.printSceneData(data);
            this.processSceneData(data);
            console.log(this.app.scene.children);
        }

        update() {
        }
    }

    export { MyContents };
