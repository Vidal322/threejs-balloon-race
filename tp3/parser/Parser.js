import * as THREE from 'three';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';
import { MyTrackBuilder } from './MyTrackBuilder.js';

class Parser {
    constructor(app) {
        this.app = app;
        this.materials = [];
        this.textures = [];
        this.loadedNodes = [];
        this.nurbsBuilder = new MyNurbsBuilder(this.app);
        this.trackBuilder = new MyTrackBuilder(this.app);
    }

    async parseScene(sceneData) {
        if (!sceneData) {
            console.warn("No scene data provided to parse.");
            return;
        }

        if (!sceneData.globals) {
            this.parseScene(sceneData.yasf);
            return;
        }

        // Process globals 
        this.processGlobals(sceneData.globals);

        // Process fog settings
        this.processFog(sceneData.fog);

        // Load and store textures
        this.textures = await this.processTextures(sceneData.textures);

        // Process skybox
        this.processSkybox(sceneData.skybox);

        // Create and store materials
        this.materials = this.processMaterials(sceneData.materials);

        // Process cameras
        this.processCameras(sceneData.cameras);
        
        // Process the scene graph (root node and children)       
        const rootNodeKey = sceneData.graph.rootid;
        const inheritedParams = {
            material: null,
            castShadow: false,
            receiveShadow: false,
        } 
        if (rootNodeKey) {
            this.processNode(sceneData.graph[rootNodeKey], sceneData.graph, true, inheritedParams, rootNodeKey);
        } else {
            console.warn("No root node found in the scene graph.");
        }

        return;
    }

    processSkybox(skyboxData) {
        if (!skyboxData) {
            console.warn("No skybox data provided.");
            return;
        }
    
        const { front, back, up, down, left, right, size, center } = skyboxData;

        // Load textures for each face
        const loader = new THREE.TextureLoader();
        const materials = [
            new THREE.MeshBasicMaterial({ map: loader.load(front), side: THREE.BackSide }), // front
            new THREE.MeshBasicMaterial({ map: loader.load(back), side: THREE.BackSide }),  // back
            new THREE.MeshBasicMaterial({ map: loader.load(up), side: THREE.BackSide }),    // up
            new THREE.MeshBasicMaterial({ map: loader.load(down), side: THREE.BackSide }),  // down
            new THREE.MeshBasicMaterial({ map: loader.load(left), side: THREE.BackSide }),  // left
            new THREE.MeshBasicMaterial({ map: loader.load(right), side: THREE.BackSide }), // right
        ];
    
        // Create geometry and mesh
        const geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
        const skybox = new THREE.Mesh(geometry, materials);
    
        // Position the skybox
        skybox.position.set(center.x, center.y, center.z);
    
        // Add to the scene
        this.app.scene.add(skybox);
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
        if (!textures) return {};
        const loadedTextures = {};
    
        // Function to load an image texture
        const loadTexture = (filepath) => {
            return new Promise((resolve, reject) => {
                const loader = new THREE.TextureLoader();
                loader.load(
                    filepath,
                    (texture) => resolve(texture),
                    undefined,
                    (error) => {
                        console.error(`Failed to load texture at ${filepath}:`, error);
                        reject(new Error(`Failed to load texture: ${filepath}`));
                    }
                );
            });
        };  
    
        // Function to create a video texture
        const loadVideoTexture = (filepath) => {
            return new Promise((resolve, reject) => {
                const video = document.createElement('video');
                video.src = filepath;
                video.crossOrigin = 'anonymous';
                video.muted = true; 
                video.playsInline = true; 
                video.loop = true;
                video.load();
        
                video.play().catch((error) => {
                    console.warn('Autoplay blocked. Waiting for user interaction.');
                    document.addEventListener('click', () => {
                        video.play().catch((error) => {
                            console.error('Video play failed after user interaction:', error);
                        });
                    });
                });
        
                video.oncanplaythrough = () => {
                    if (video.readyState >= 3) { // "HAVE_FUTURE_DATA"
                        const texture = new THREE.VideoTexture(video);
                        texture.minFilter = THREE.NearestFilter;
                        texture.magFilter = THREE.NearestFilter;
                        texture.format = THREE.RGBAFormat;
                        texture.generateMipmaps = false; 
                        resolve(texture);
                    } else {
                        reject(new Error("Video not ready for texture creation."));
                    }
                };
        
                video.onerror = (error) => {
                    console.error(`Failed to load video: ${filepath}`, error);
                    reject(new Error(`Failed to load video: ${filepath}`));
                };
            });
        };
        
        
    
        // Function to load mipmaps manually up to level N
        const loadMipmaps = async (textureData) => {
            const mipmaps = [];
            for (let i = 0; i <= 7; i++) {
                const mipmapKey = `mipmap${i}`;
                if (textureData[mipmapKey]) {
                    const mipmapTexture = await loadTexture(textureData[mipmapKey]);
                    mipmaps.push(mipmapTexture.image);
                } else {
                    break;
                }
            }
            return mipmaps;
        };
    
        try {
            for (const textureKey of Object.keys(textures)) {
                const textureData = textures[textureKey];
                let texture;
    
                if (textureData.isVideo) {
                    texture = await loadVideoTexture(textureData.filepath);
                    loadedTextures[textureKey] = texture;
                    continue;
                } else {
                    texture = await loadTexture(textureData.filepath);
                }
    
                // mipmaps 
                if (textureData.mipmap0) {
                    const mipmaps = await loadMipmaps(textureData);

                    texture.mipmaps = mipmaps;
                    texture.generateMipmaps = false; // Handle manually
                    texture.minFilter = THREE.LinearMipMapLinearFilter;

                } else { // no mipmap
                    texture.generateMipmaps = true;
                    texture.minFilter = THREE.LinearMipMapLinearFilter; 
                }
    
                texture.magFilter = THREE.LinearFilter;
    
                loadedTextures[textureKey] = texture;
            }
        } catch (error) {
            console.error("Error loading textures:", error);
        }
    
        return loadedTextures;
    }
    

    
    processMaterials(materials) {
        if (!materials) return {};
        const loadedMaterials = {};

        for (const materialKey in materials) {
            const materialData = materials[materialKey];
            const material = this.createMaterial(materialData);
            if (material) loadedMaterials[materialKey] = material;
        }

        return loadedMaterials;
    } 

    createMaterial(materialData) {  //TODO:t_length s_length
        // Validate required properties
        if (!materialData.color) {
            console.warn("Material requires a 'color' property.");
            return null;
        }
        if (!materialData.specular) {
            console.warn("Material requires a 'specular' property.");
            return null;
        }
        if (typeof materialData.shininess === "undefined") {
            console.warn("Material requires a 'shininess' property.");
            return null;
        }
    
        // Parse required properties
        const color = new THREE.Color(
            materialData.color.r ,
            materialData.color.g,
            materialData.color.b
        );
        const specular = new THREE.Color(
            materialData.specular.r,
            materialData.specular.g,
            materialData.specular.b
        );
        const shininess = materialData.shininess;
    
        // Optional properties with default values
        const emissive = materialData.emissive
            ? new THREE.Color(
                  materialData.emissive.r,
                  materialData.emissive.g,
                  materialData.emissive.b
              )
            : new THREE.Color(0x000000); // Default emissive is black
        const transparent = materialData.transparent !== undefined ? materialData.transparent : false;
        const opacity = materialData.opacity !== undefined ? materialData.opacity : 1;
        const wireframe = materialData.wireframe !== undefined ? materialData.wireframe : false;
        const twosided = materialData.twosided !== undefined ? materialData.twosided : false;
        const textureref = materialData.textureref !== undefined ? materialData.textureref : null;
        const texlength_s = materialData.texlength_s !== undefined ? materialData.texlength_s : 1;
        const texlength_t = materialData.texlength_t !== undefined ? materialData.texlength_t : 1;
        const bumpref = materialData.bumpref !== undefined ? materialData.bumpref : null;
        const bumpscale = materialData.bumpscale !== undefined ? materialData.bumpscale : 1.0;
        const specularref = materialData.specularref !== undefined ? materialData.specularref : null;
        const flatShading = materialData.flatShading !== undefined ? materialData.flatShading : false;

        // Configure the material
        const materialProps = {
            color,
            specular,
            shininess,
            flatShading,
            emissive,
            transparent,
            opacity,
            wireframe,
            flatShading,
        };
    
        let material = new THREE.MeshPhongMaterial(materialProps);
    
        // Apply texture if specified
        if (textureref) {
            const texture = this.textures[textureref];
            if (texture) {
                material.map = texture;
                material.map.wrapS = THREE.RepeatWrapping;
                material.map.wrapT = THREE.RepeatWrapping;
                material.map.repeat.set(texlength_s, texlength_t);
            } else {
                console.warn(`Texture '${textureref}' not found.`);
            }
        }
    
        // Apply bump map if specified
        if (bumpref) {
            const bumpTexture = this.textures[bumpref];
            if (bumpTexture) {
                material.bumpMap = bumpTexture;
                material.bumpScale = bumpscale;
            } else {
                console.warn(`Bump map '${bumpref}' not found.`);
            }
        }
    
        // Apply specular map if specified
        if (specularref) {
            const specularTexture = this.textures[specularref];
            if (specularTexture) {
                material.specularMap = specularTexture;
            } else {
                console.warn(`Specular map '${specularref}' not found.`);
            }
        }
    
        // Handle double-sided rendering
        if (twosided) {
            material.side = THREE.DoubleSide;
        }
    
        return material;
    }
    
    processCameras(cameras) {
        if (!cameras) return {};
        const loadedCameras = {};
        const activeCamera = cameras.initial;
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

            }
            else {
                continue;
            }
            const target  = new THREE.Vector3(cameraData.target.x, cameraData.target.y, cameraData.target.z);
            camera.lookAt(target);

            camera.userData.target = target;
            
            camera.updateProjectionMatrix();
            camera.updateMatrixWorld();


            loadedCameras[cameraKey] = camera;
        }
        this.app.setCameras(loadedCameras);
        this.app.setActiveCamera(activeCamera);
        this.app.gui.refreshCameraControls();

        return loadedCameras;
    }

    processNode(nodeData, graphData, isRoot = false, inheritedParams, nodeKey) { 
        if (!nodeData || !nodeData.type) {
            console.error("Invalid nodeData: Missing or undefined 'type'.", { nodeData, nodeKey });
            return null; 
        }
        let node;
        switch (nodeData.type) {
            case "node":

                node = new THREE.Group();
                this.applyTransforms(node, nodeData.transforms);
                
                // Check if needs to change inherited properties
                const nodeMaterial = nodeData.materialref
                    ? this.materials[nodeData.materialref.materialId]
                    : inheritedParams.material;
                const receiveShadow = nodeData.receiveshadows !== undefined
                    ? nodeData.receiveshadows
                    : inheritedParams.receiveShadow;
                const castShadow = nodeData.castshadows !== undefined
                    ? nodeData.castshadows
                    : inheritedParams.castShadow;

                const params = {
                    material: nodeMaterial,
                    receiveShadow: receiveShadow,
                    castShadow: castShadow,
                };
                for (const childKey in nodeData.children) {
                    
                    if (childKey == "nodesList" || childKey == "lodsList") { 
                        for (let referencedNodeKey of nodeData.children[childKey]) { // iterate over nodesList
                            if (!graphData[referencedNodeKey]) { // node não existe
                                console.warn(`Child node '${referencedNodeKey}' not found in graphData.`);
                                continue;
                            }
                            if (this.loadedNodes.includes(referencedNodeKey)) { // node já foi carregado
                                const referencedNode = this.loadedNodes[referencedNodeKey].clone();
                                referencedNode.material = nodeMaterial;
                                referencedNode.receiveShadow = receiveShadow;
                                referencedNode.castShadow = castShadow;
                                node.add(referencedNode);
                            }
                            else {  // node ainda não foi carregado
                                const referencedNodeData = graphData[referencedNodeKey];
                                const childNode = this.processNode(referencedNodeData, graphData, false, params, referencedNodeKey);
                                if (childNode) node.add(childNode);

                            }
                        }
                    }
                    else { // Primitive or Light chamada recursiva 
                        const childData = nodeData.children[childKey];
                        const childNode = this.processNode(childData, graphData, false, params, childKey);
                        if (childNode) node.add(childNode);
                    }
                }
    
                if (isRoot) {
                    this.app.scene.add(node);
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
            
            case "lod":
                return this.createLod(nodeData, inheritedParams, graphData);

            case "track":
                return this.createTrack(nodeData, inheritedParams);
            
            case "balloon":
                return this.createBalloon(nodeData, inheritedParams);
    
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
        // Validate vertices and ensure exactly 4 are provided
        if (!nodeData.vertices || nodeData.vertices.length !== 4) {
            console.error("Trapezoid must have exactly 4 vertices.");
            return null;
        }
    
        const vertices = nodeData.vertices;
    
        // Define the geometry's vertices (positions)
        const positions = new Float32Array([
            vertices[0].x, vertices[0].y, vertices[0].z, // Vertex 0
            vertices[1].x, vertices[1].y, vertices[1].z, // Vertex 1
            vertices[2].x, vertices[2].y, vertices[2].z, // Vertex 2
            vertices[3].x, vertices[3].y, vertices[3].z  // Vertex 3
        ]);
    
        // Correct indices to form two triangles with consistent winding
        const indices = [
            0, 1, 2, // Triangle 1
            0, 2, 3  // Triangle 2
        ];
    
        // Create the geometry
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geometry.setIndex(indices);
    
        // Ensure normals are computed correctly
        geometry.computeVertexNormals();
    
        // Configure the material
        const material = inheritedParams.material || new THREE.MeshStandardMaterial({
            color: 0xcccccc,        // Default color
            metalness: 0.5,         // Reflectivity
            roughness: 0.8          // Surface roughness
        });
    
        // Create the trapezoid mesh
        const trapezoid = new THREE.Mesh(geometry, material);
        trapezoid.receiveShadow = inheritedParams.receiveShadow || false;
        trapezoid.castShadow = inheritedParams.castShadow || false;
    
    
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
        const controlPoints = nodeData.controlpoints;
    

        // Validação inicial
        if (!degree_u || !degree_v || !parts_u || !parts_v || !controlPoints || controlPoints.length === 0) {
            console.warn("NURBS primitive is missing required parameters or control points.");
            return null;
        }
    
    
        // Chamada para o builder
        try {
            const geometry = this.nurbsBuilder.build(
                controlPoints,
                degree_u,
                degree_v,
                parts_u,
                parts_v,
                inheritedParams.material
            );
    
    
            // Criar o Mesh
            const material = inheritedParams.material || new THREE.MeshBasicMaterial({ color: 0xffffff });
            const nurbsMesh = new THREE.Mesh(geometry, material);
            nurbsMesh.castShadow = inheritedParams.castShadow;
            nurbsMesh.receiveShadow = inheritedParams.receiveShadow;
            
    
    
            return nurbsMesh;
    
        } catch (error) {
            console.error("Error while building NURBS geometry:", error);
            return null;
        }
    
    }
    
    
    
    

    createPolygon(nodeData) {
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];
        const indices = [];
        
        if (!nodeData.radius || !nodeData.stacks || !nodeData.slices || !nodeData.color_c || !nodeData.color_p) {
            console.warn("Polygon node is missing required properties.");
            return null;
        }
        const radius = nodeData.radius;
        const stacks = nodeData.stacks;
        const slices = nodeData.slices;
        const color_c = nodeData.color_c;
        const color_p = nodeData.color_p;


        const centerColor = new THREE.Color(
            color_c.r,
            color_c.g,
            color_c.b,
        );
    
        const peripheryColor = new THREE.Color(
            color_p.r,
            color_p.g,
            color_p.b
        );
    
        // Helper to interpolate between two colors
        const interpolateColor = (startColor, endColor, factor) => {
            const r = startColor.r + (endColor.r - startColor.r) * factor;
            const g = startColor.g + (endColor.g - startColor.g) * factor;
            const b = startColor.b + (endColor.b - startColor.b) * factor;
            return new THREE.Color(r, g, b);
        };
    
        // Generate vertices and colors
        for (let stack = 0; stack <= stacks; stack++) {
            const stackFactor = stack / stacks; 
            const currentRadius = stackFactor * radius;
    
            for (let slice = 0; slice <= slices; slice++) {
                const sliceAngle = (slice / slices) * Math.PI * 2;
    
                const x = Math.cos(sliceAngle) * currentRadius;
                const y = Math.sin(sliceAngle) * currentRadius;
                const z = 0;
    
                const color = interpolateColor(centerColor, peripheryColor, stackFactor);
    
                positions.push(x, y, z);
                colors.push(color.r, color.g, color.b);
            }
        }
    
        for (let stack = 0; stack < stacks; stack++) {
            for (let slice = 0; slice < slices; slice++) {
                const first = stack * (slices + 1) + slice;
                const second = first + slices + 1;
    
                indices.push(first, second, first + 1);
                indices.push(second, second + 1, first + 1);
            }
        }

        geometry.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(positions, 3)
        );
        geometry.setAttribute(
            'color',
            new THREE.Float32BufferAttribute(colors, 3)
        );
        geometry.setIndex(indices);
    
        const material = new THREE.MeshBasicMaterial({ vertexColors: true });
    
        const mesh = new THREE.Mesh(geometry, material);
    
        // Return the mesh directly
        return mesh;
    }
    
    createLod(nodeData, inheritedParams, graphData) {
        if (!nodeData || nodeData.type !== "lod" || !Array.isArray(nodeData.lodNodes)) {
            console.error("Invalid nodeData provided for LOD creation.", nodeData);
            return null;
        }
        // Create the LOD object
        const lod = new THREE.LOD();
    
        // Loop through each LOD node
        nodeData.lodNodes.forEach((lodNode) => {
            const { nodeId, mindist } = lodNode;
            if (!nodeId || typeof mindist !== "number") {
                console.warn("LOD node is missing required properties:", lodNode);
                return;
            }
    
            // Attempt to resolve the node from graphData
            if (!graphData[nodeId]) {
                console.warn(`LOD node with ID '${nodeId}' not found in graphData.`);
                return;
            }

            let childNode;
            if (this.loadedNodes.includes(nodeId)) {
                childNode = this.loadedNodes[nodeId].clone();
                childNode.material = inheritedParams.material;
                childNode.receiveShadow = inheritedParams.receiveShadow;
                childNode.castShadow = inheritedParams.castShadow;
            }
            else {
                childNode = this.processNode(graphData[nodeId], graphData, false, inheritedParams, nodeId);
            }
            
            if (childNode) {
                lod.addLevel(childNode, mindist);
            } else {
                console.warn(`Failed to process LOD node with ID: ${nodeId}`);
            }
        });
    
        return lod;
    }

    createTrack(nodeData, inheritedParams) {
        if (!nodeData || !nodeData.controlPoints) {
          console.error("Invalid nodeData: Missing 'controlPoints'.", { nodeData });
          return null;
        }
    
        // Extract control points from the nodeData
        const controlPoints = nodeData.controlPoints.map(
          (point) => new THREE.Vector3(point.x, point.y, point.z)
        );
    
        // Get track material
        const trackMaterial = nodeData.materialref
          ? this.app.materials[nodeData.materialref.materialId]
          : inheritedParams.material;
    
        // Set additional options for the track
        const options = {
          segments: nodeData.segments || 100,
          width: nodeData.width || 1,
          closedCurve: nodeData.closed || false,
          showMesh: nodeData.showMesh !== undefined ? nodeData.showMesh : true,
          showWireframe:
            nodeData.showWireframe !== undefined ? nodeData.showWireframe : true,
          showLine: nodeData.showLine !== undefined ? nodeData.showLine : true,
        };
    
        // Build and return the track using MyTrackBuilder
        return this.trackBuilder.build(controlPoints, trackMaterial, options);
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
        this.app.scene.add(helper);
        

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
        const targetMarker = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xff0000 })
        );
        targetMarker.position.copy(target.position);
        target.add(targetMarker);

        this.app.scene.add(target);
        spotLight.target = target;
    
        spotLight.castShadow = castShadow;
        if (castShadow) {
            spotLight.shadow.camera.far = shadowFar;
            spotLight.shadow.mapSize.width = shadowMapSize;
            spotLight.shadow.mapSize.height = shadowMapSize;
        }
        
        //const helper = new THREE.SpotLightHelper(spotLight);
        //this.app.scene.add(helper);

        const spotLightGroup = new THREE.Group();

        spotLightGroup.add(spotLight);
        spotLightGroup.add(target);

        spotLight.visible = enabled;
    
        return spotLightGroup;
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
    
        // const helper = new THREE.DirectionalLightHelper(directionalLight);
        // this.app.scene.add(helper);
        

        return directionalLight;
    }
    createBalloon(nodeData, inheritedParams) {
        const balloon = new MyBalloon({
            position: new THREE.Vector3(
            nodeData.position.x,
            nodeData.position.y,
            nodeData.position.z
            ),
            size: nodeData.size || 1,
            color: nodeData.color || 0xff0000,
            isPlayer: nodeData.isPlayer || false,
        });
        balloon.addToScene(this.app.scene);
        return balloon;
        }

}

export { Parser };
