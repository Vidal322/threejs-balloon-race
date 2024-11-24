import * as THREE from 'three';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';

class Parser {
    constructor(context) {
        this.context = context;
        this.nurbsBuilder = new MyNurbsBuilder(this.context.app);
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
        const inheritedParams = {
            material: null,
            castShadow: false,
            receiveShadow: false,
        } 
        if (rootNodeKey) {
            this.processNode(sceneData.graph[rootNodeKey], sceneData.graph, inheritedParams, rootNodeKey);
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

    processNode(nodeData, graphData, isRoot = false, inheritedParams, nodeKey) { // TODO: pass shadows
        const { scene, materials, loadedNodes } = this.context;

        if (!nodeData || !nodeData.type) {
            console.error("Invalid nodeData: Missing or undefined 'type'.", { nodeData, nodeKey });
            return null; 
        }
        let node;

        switch (nodeData.type) {
            case "node":
                node = new THREE.Group();
                this.applyTransforms(node, nodeData.transforms);

                const nodeMaterial = nodeData.materialref ? materials[nodeData.materialref.materialId] : inheritedParams.material;
                const receiveShadow = nodeData.receiveShadow !== undefined ? nodeData.receiveShadow : inheritedParams.receiveShadow;
                const castShadow = nodeData.castShadow !== undefined ? nodeData.castShadow : inheritedParams.castShadow;

                const params = {
                    material: nodeMaterial,
                    receiveShadow: receiveShadow,
                    castShadow: castShadow
                };

                for (const childKey in nodeData.children) {
                    const childData = nodeData.children[childKey];
                    const childNode = this.processNode(childData, graphData, false, params, childKey);
                    if (childNode) node.add(childNode);
                }
    
                if (isRoot) {
                    scene.add(node);
                    return;
                }
    
                return node;
    
            case "pointlight":
                return this.createPointLight(nodeData);

            case "spotlight":
                return this.createSpotLight(nodeData);
            
            case "directionallight":
                return this.createDirectionalLight(nodeData);
    
            case "rectangle":
                return this.createRectangle(nodeData, inheritedParams);
    
            case "triangle":
                return this.createTriangle(nodeData, inheritedParams);
    
            case "box":
                return this.createBox(nodeData, inheritedParams);
    
            case "cylinder":
                return this.createCylinder(nodeData, inheritedParams);
    
            case "sphere":
                return this.createSphere(nodeData, inheritedParams);

            case "trapezoid":
                return this.createTrapezoid(nodeData, inheritedParams);

            case "arc":
                return this.createArc(nodeData, inheritedParams);
        
            case "nurbs":
                return this.createNURBS(nodeData, inheritedParams);
                
            case "polygon":
                return this.createPolygon(nodeData);
            case "noderef":
                if (loadedNodes[nodeKey]) {
                    const node = loadedNodes[nodeKey].clone();
                    node.material = inheritedParams.material;
                    node.castShadow = inheritedParams.castShadow;
                    node.receiveShadow = inheritedParams.receiveShadow;
                    return node;
                }
    
                const nodeRef = this.processNode(graphData[nodeKey], graphData, false, inheritedParams, nodeKey);
                loadedNodes[nodeKey] = nodeRef;
                return nodeRef.clone();
    
            default:
                console.warn(`Unknown node type: ${nodeData.type}`);
                return null;
        }
    }

    applyTransforms(node, transforms = []) {
        for (const transform of transforms) {
            switch (transform.type) {
                case "translate":
                    node.position.add(new THREE.Vector3(transform.amount.x, transform.amount.y, transform.amount.z));
                    break;
                case "rotate":
                    node.rotation.x += THREE.MathUtils.degToRad(transform.amount.x);
                    node.rotation.y += THREE.MathUtils.degToRad(transform.amount.y);
                    node.rotation.z += THREE.MathUtils.degToRad(transform.amount.z);
                    break;
                case "scale":
                    node.scale.multiply(new THREE.Vector3(transform.amount.x, transform.amount.y, transform.amount.z));
                    break;
            }
        }
    }


    // Primitives


    // Utility to create a rectangle
    createRectangle(nodeData, inheritedParams) {
        if (!nodeData.xy1 || !nodeData.xy2) {
            console.warn(`Rectangle node is missing xy1 or xy2 properties.`);
            return null;
        }

        const width = Math.abs(nodeData.xy2.x - nodeData.xy1.x);
        const height = Math.abs(nodeData.xy2.y - nodeData.xy1.y);

        const geometry = new THREE.PlaneGeometry(width, height, nodeData.parts_x || 1, nodeData.parts_y || 1);
        const offsetX = (nodeData.xy1.x + nodeData.xy2.x) / 2;
        const offsetY = (nodeData.xy1.y + nodeData.xy2.y) / 2;
        geometry.translate(offsetX, offsetY, 0);

        const rectangle = new THREE.Mesh(geometry, inheritedParams.material);
        rectangle.receiveShadow = inheritedParams.receiveShadow;
        rectangle.castShadow = inheritedParams.castShadow;
        this.applyTransforms(rectangle, nodeData.transforms);

        return rectangle;
    }

    // Utility to create a triangle
    createTriangle(nodeData, inheritedParams) {
        if (!nodeData.xyz1 || !nodeData.xyz2 || !nodeData.xyz3) {
            console.warn(`Triangle node is missing xyz1, xyz2, or xyz3 properties.`);
            return null;
        }

        const geometry = new THREE.BufferGeometry();
        const vertices = new Float32Array([
            nodeData.xyz1.x, nodeData.xyz1.y, nodeData.xyz1.z,
            nodeData.xyz2.x, nodeData.xyz2.y, nodeData.xyz2.z,
            nodeData.xyz3.x, nodeData.xyz3.y, nodeData.xyz3.z,
        ]);

        geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
        geometry.computeVertexNormals();

        const triangle = new THREE.Mesh(geometry, inheritedParams.material);
        triangle.receiveShadow = inheritedParams.receiveShadow;
        triangle.castShadow = inheritedParams.castShadow;
        
        this.applyTransforms(triangle, nodeData.transforms);

        return triangle;
    }

    createTrapezoid(nodeData, inheritedParams) {
        // Verifica se os vértices foram fornecidos e se existem 4 vértices
        if (!nodeData.vertices || nodeData.vertices.length !== 4) {
            console.error("Trapezoid must have exactly 4 vertices.");
            return null;
        }
    
        const vertices = nodeData.vertices;
    
        // Define os vértices da geometria
        const positions = new Float32Array([
            vertices[0].x, vertices[0].y, vertices[0].z, // Vértice 0
            vertices[1].x, vertices[1].y, vertices[1].z, // Vértice 1
            vertices[2].x, vertices[2].y, vertices[2].z, // Vértice 2
            vertices[3].x, vertices[3].y, vertices[3].z  // Vértice 3
        ]);
    
        // Índices para criar os triângulos das faces
        const indices = [
            0, 1, 2, // Triângulo 1
            2, 3, 0, // Triângulo 2
            2, 1, 0, // Triângulo invertido 1
            0, 3, 2  // Triângulo invertido 2
        ];
    
        // Cria a geometria do buffer
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geometry.setIndex(indices);
    
        // Computa as normais para iluminação correta
        geometry.computeVertexNormals();
    
        // Configura o material
        const material = inheritedParams.material || new THREE.MeshStandardMaterial({
            color: 0xcccccc,         // Cor padrão
            side: THREE.DoubleSide,  // Renderiza ambos os lados
            metalness: 0.5,          // Reflexividade metálica
            roughness: 0.8           // Rugosidade para luz difusa
        });
    
        // Cria o mesh com a geometria e o material
        const trapezoid = new THREE.Mesh(geometry, material);
        trapezoid.receiveShadow = inheritedParams.receiveShadow;
        trapezoid.castShadow = inheritedParams.castShadow;
    
        // Retorna o objeto mesh do trapezoide
        return trapezoid;
    }

    // Utility to create a box
    createBox(nodeData, inheritedParams) {
        if (!nodeData.xyz1 || !nodeData.xyz2) {
            console.warn(`Box node is missing xyz1 or xyz2 properties.`);
            return null;
        }

        const width = Math.abs(nodeData.xyz2.x - nodeData.xyz1.x);
        const height = Math.abs(nodeData.xyz2.y - nodeData.xyz1.y);
        const depth = Math.abs(nodeData.xyz2.z - nodeData.xyz1.z);

        const geometry = new THREE.BoxGeometry(
            width, height, depth,
            nodeData.parts_x || 1, nodeData.parts_y || 1, nodeData.parts_z || 1
        );

        const box = new THREE.Mesh(geometry, inheritedParams.material);
        this.applyTransforms(box, nodeData.transforms);

        return box;
    }

    // Utility to create a cylinder
    createCylinder(nodeData, inheritedParams) {
        const geometry = new THREE.CylinderGeometry(
            nodeData.base,
            nodeData.top,
            nodeData.height,
            nodeData.slices,
            nodeData.stacks,
            !nodeData.capsclose || false,
            nodeData.thetastart || 0,
            nodeData.thetalength || Math.PI * 2
        );

        const cylinder = new THREE.Mesh(geometry, inheritedParams.material);
        cylinder.castShadow = inheritedParams.castShadow;
        cylinder.receiveShadow = inheritedParams.receiveShadow;
        this.applyTransforms(cylinder, nodeData.transforms);

        return cylinder;
    }

    // Utility to create a sphere
    createSphere(nodeData, inheritedParams) {
        const geometry = new THREE.SphereGeometry(
            nodeData.radius,
            nodeData.slices,
            nodeData.stacks,
            nodeData.thetastart || 0,
            nodeData.thetalength || Math.PI * 2,
            nodeData.phistart || 0,
            nodeData.philength || Math.PI
        );

        const sphere = new THREE.Mesh(geometry, inheritedParams.material);
        sphere.castShadow = inheritedParams.castShadow;
        sphere.receiveShadow = inheritedParams.receiveShadow;

        this.applyTransforms(sphere, nodeData.transforms);

        return sphere;
    }

    createArc(nodeData, inheritedParams) {
        if (!nodeData.radius || nodeData.startAngle === undefined || nodeData.endAngle === undefined) {
            console.warn(`Arc node is missing radius, startAngle, or endAngle.`);
            return null;
        }
    
        // Get material from inherited parameters or create a default one
        const material = inheritedParams.material || new THREE.MeshBasicMaterial({ color: 0x000000 });
    
        // Extract thickness from nodeData, default to 0.05 if not provided
        const thickness = nodeData.thickness || 0.05;
    
        // Create the arc curve
        const curve = new THREE.ArcCurve(
            0, 0, nodeData.radius,
            nodeData.startAngle, nodeData.endAngle,
            false
        );
    
        // Convert 2D points into a 3D curve
        const points = curve.getPoints(50);
        const wheel3DCurve = new THREE.CatmullRomCurve3(
            points.map(p => new THREE.Vector3(p.x, p.y, 0))
        );
    
        // Create tube geometry using the thickness
        const tubeGeometry = new THREE.TubeGeometry(wheel3DCurve, 64, thickness, 8, false);
    
        // Create the mesh
        const mesh = new THREE.Mesh(tubeGeometry, material);
    
        // Set position and rotation from nodeData or default values
        mesh.position.set(
            nodeData.position?.x || 0,
            nodeData.position?.y || 0,
            nodeData.position?.z || 0
        );
        mesh.rotation.set(0, Math.PI / 2, 0);
        mesh.castShadow = inheritedParams.castShadow;
        mesh.receiveShadow = inheritedParams.receiveShadow;
    
        return mesh;
    }
       

    createNURBS(nodeData, inheritedParams) {

        const degree_u = nodeData.degree_u;
        const degree_v = nodeData.degree_v;
        const parts_u = nodeData.parts_u;
        const parts_v = nodeData.parts_v;
        const controlpoints = nodeData.controlpoints;

        if (!degree_u || !degree_v || !parts_u || !parts_v || !controlpoints || controlpoints.length === 0) {
            console.warn(`NURBS primitive is missing required parameters or control points.`);
            return null;
        }
    
        const controlPointRows = [];
        const numRows = degree_v + 1;
        const numCols = degree_u + 1;
    
        if (controlpoints.length !== numRows * numCols) {
            console.warn(`Incorrect number of control points for the given degrees. Expected ${numRows * numCols}.`);
            return null;
        }
    
        for (let i = 0; i < numRows; i++) {
            controlPointRows.push(controlpoints.slice(i * numCols, (i + 1) * numCols));
        }
    
    
        const geometry = this.nurbsBuilder.build(controlPointRows, degree_u, degree_v, parts_u, parts_v, inheritedParams.material);
    
        const nurbsMesh = new THREE.Mesh(geometry, material);
        nurbsMesh.castShadow = inheritedParams.castShadow;
        nurbsMesh.receiveShadow = inheritedParams.receiveShadow;

        this.applyTransforms(nurbsMesh, nodeData.transforms);
    
        return nurbsMesh;
    }

    createPolygon(nodeData, inheritedParams) { // TODO: color_c para que?
        const radius = nodeData.radius;
        const slices = nodeData.slices;
        const color_c = new THREE.Color(nodeData.color_c.r, nodeData.color_c.g, nodeData.color_c.b);
        const color_p = new THREE.Color(nodeData.color_p.r, nodeData.color_p.g, nodeData.color_p.b);
    
        const shape = new THREE.Shape();
    
        shape.moveTo(0, 0);
    
        for (let i = 0; i < slices; i++) {
            const angle = (i / slices) * 2 * Math.PI;
            const x = radius * Math.cos(angle);
            const y = radius * Math.sin(angle);
            shape.lineTo(x, y); 
        }
        shape.closePath(); 
    
        const geometry = new THREE.ShapeGeometry(shape);
    
        const material = new THREE.MeshBasicMaterial({
            color: color_p,
            side: THREE.DoubleSide
        });
    
        const polygon = new THREE.Mesh(geometry, material);
        polygon.castShadow = inheritedParams.castShadow;
        polygon.receiveShadow = inheritedParams.receiveShadow;
    
        return polygon;
    }
    
    createPointLight(nodeData) {
        if (!nodeData.color) {
            console.warn("PointLight requires a 'color' property.");
            return null;
        }
        if (!nodeData.position) {
            console.warn("PointLight requires a 'position' property.");
            return null;
        }
    
        const color = new THREE.Color(
            nodeData.color.r,
            nodeData.color.g,
            nodeData.color.b
        );
        const position = nodeData.position;
    
        const enabled = nodeData.enabled !== undefined ? nodeData.enabled : true;
        const intensity = nodeData.intensity !== undefined ? nodeData.intensity : 1;
        const distance = nodeData.distance !== undefined ? nodeData.distance : 1000;
        const decay = nodeData.decay !== undefined ? nodeData.decay : 2;
        const castShadow = nodeData.castshadow !== undefined ? nodeData.castshadow : false;
        const shadowFar = nodeData.shadowfar !== undefined ? nodeData.shadowfar : 500.0;
        const shadowMapSize = nodeData.shadowmapsize !== undefined ? nodeData.shadowmapsize : 512;
    
        const pointLight = new THREE.PointLight(color, intensity, distance, decay);
        pointLight.position.set(position.x, position.y, position.z);
    
        pointLight.castShadow = castShadow;
        if (castShadow) {
            pointLight.shadow.camera.far = shadowFar;
            pointLight.shadow.mapSize.width = shadowMapSize;
            pointLight.shadow.mapSize.height = shadowMapSize;
        }

        pointLight.enabled = enabled;
        
        // create an helper and add it directly to the scene
        const helper = new THREE.PointLightHelper(pointLight);
        this.context.scene.add(helper);
        

        return pointLight;
    }
    createSpotLight(nodeData) {
        if (!nodeData.color) {
            console.warn("SpotLight requires a 'color' property.");
            return null;
        }
        if (!nodeData.position) {
            console.warn("SpotLight requires a 'position' property.");
            return null;
        }
        if (!nodeData.angle) {
            console.warn("SpotLight requires an 'angle' property.");
            return null;
        }
        if (!nodeData.target) {
            console.warn("SpotLight requires a 'target' property.");
            return null;
        }
    
        const color = new THREE.Color(
            nodeData.color.r,
            nodeData.color.g,
            nodeData.color.b
        );
        const position = nodeData.position;
        const angle = nodeData.angle;
        const targetPosition = nodeData.target;
    
        const enabled = nodeData.enabled !== undefined ? nodeData.enabled : true;
        const intensity = nodeData.intensity !== undefined ? nodeData.intensity : 1;
        const distance = nodeData.distance !== undefined ? nodeData.distance : 1000;
        const decay = nodeData.decay !== undefined ? nodeData.decay : 2;
        const penumbra = nodeData.penumbra !== undefined ? nodeData.penumbra : 1;
        const castShadow = nodeData.castshadow !== undefined ? nodeData.castshadow : false;
        const shadowFar = nodeData.shadowfar !== undefined ? nodeData.shadowfar : 500.0;
        const shadowMapSize = nodeData.shadowmapsize !== undefined ? nodeData.shadowmapsize : 512;
    
        const spotLight = new THREE.SpotLight(color, intensity, distance, angle, penumbra, decay);
        spotLight.position.set(position.x, position.y, position.z);
    
        const target = new THREE.Object3D();
        target.position.set(targetPosition.x, targetPosition.y, targetPosition.z);
        spotLight.target = target;
    
        spotLight.castShadow = castShadow;
        if (castShadow) {
            spotLight.shadow.camera.far = shadowFar;
            spotLight.shadow.mapSize.width = shadowMapSize;
            spotLight.shadow.mapSize.height = shadowMapSize;
        }
    
        spotLight.visible = enabled;
    
        return spotLight;
    }
    
    createDirectionalLight(nodeData) {
        if (!nodeData.color) {
            console.warn("DirectionalLight requires a 'color' property.");
            return null;
        }
        if (!nodeData.position) {
            console.warn("DirectionalLight requires a 'position' property.");
            return null;
        }
    
        const color = new THREE.Color(
            nodeData.color.r,
            nodeData.color.g,
            nodeData.color.b
        );
        const position = nodeData.position;
    
        const enabled = nodeData.enabled !== undefined ? nodeData.enabled : true;
        const intensity = nodeData.intensity !== undefined ? nodeData.intensity : 1;
        const castShadow = nodeData.castshadow !== undefined ? nodeData.castshadow : false;
        const shadowLeft = nodeData.shadowleft !== undefined ? nodeData.shadowleft : -5;
        const shadowRight = nodeData.shadowright !== undefined ? nodeData.shadowright : 5;
        const shadowBottom = nodeData.shadowbottom !== undefined ? nodeData.shadowbottom : -5;
        const shadowTop = nodeData.shadowtop !== undefined ? nodeData.shadowtop : 5;
        const shadowFar = nodeData.shadowfar !== undefined ? nodeData.shadowfar : 500.0;
        const shadowMapSize = nodeData.shadowmapsize !== undefined ? nodeData.shadowmapsize : 512;
    
        const directionalLight = new THREE.DirectionalLight(color, intensity);
        directionalLight.position.set(position.x, position.y, position.z);
    
        directionalLight.castShadow = castShadow;
        if (castShadow) {
            const shadowCamera = directionalLight.shadow.camera;
            shadowCamera.left = shadowLeft;
            shadowCamera.right = shadowRight;
            shadowCamera.bottom = shadowBottom;
            shadowCamera.top = shadowTop;
            shadowCamera.far = shadowFar;
            directionalLight.shadow.mapSize.width = shadowMapSize;
            directionalLight.shadow.mapSize.height = shadowMapSize;
        }
    
        directionalLight.visible = enabled;
    
        return directionalLight;
    }
    
    

}

export { Parser };
