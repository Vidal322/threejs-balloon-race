import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { RoomBuilder } from './RoomBuilder.js';
import { PrimitiveBuilder} from './PrimitiveBuilder.js';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';

/**
 *  This class contains the contents of out application
 */
class MyContents  {

    /**
       constructs the object
       @param {MyApp} app The application object
    */ 
    constructor(app) {
        this.app = app
        this.axis = null

        // box related attributes
        this.boxMesh = null
        this.boxMeshSize = 1.0
        this.boxEnabled = false
        this.lastBoxEnabled = null
        this.boxDisplacement = new THREE.Vector3(0,2,0)

    
        this.primitiveBuilder = new PrimitiveBuilder(this.app);

        this.roomBuilder = new RoomBuilder(this.app)  
        
        const textureLoader = new THREE.TextureLoader();

        // plane related attributes
        this.diffusePlaneColor = "#D2B48C"
        this.specularPlaneColor = "#777777"
        this.planeShininess = 30
        this.planeMaterial = new THREE.MeshPhongMaterial({ color: this.diffusePlaneColor, 
            specular: this.specularPlaneColor, emissive: "#000000", shininess: this.planeShininess })

        this.jarTexture = textureLoader.load('textures/jar.jpeg'); 
        this.jarTexture.wrapS = this.jarTexture.wrapT = THREE.RepeatWrapping;
        this.jarTexture.anisotropy = 16;
        this.jarTexture.colorSpace = THREE.SRGBColorSpace;
        
        this.jarMaterial = new THREE.MeshLambertMaterial({
            map: this.jarTexture,
            side: THREE.DoubleSide
        });


        this.builder = new MyNurbsBuilder();
        this.meshes = [];

        this.samplesU = 6; // maximum defined in MyGuiInterface
        this.samplesV = 6; // maximum defined in MyGuiInterface
    
    }


    
    

    createJar() {
        this.createHalfJar_1();  
        this.createHalfJar_2();   
    }

    createHalfJar_1() {

        const controlPoints = [
            // U = 0 (base do jarro)
            [
                [0, 0, 0, 1],    
                [0, 1, 0, 1],    
                [0, 2, 0, 1],    
                [0, 3, 0, 1]     
            ],
            // U = 1 (parte média)
            [
                [-0.5, 0, 0.5, 1],  
                [-0.5, 1, 0.5, 1],  
                [-1, 2, 0.5, 1],  
                [-1, 3, 0.5, 1]   
            ],

            [
                [0, 0, 1, 1],  
                [0, 1, 1, 1],  
                [0, 2, 1, 1],  
                [0, 3, 1, 1]   
            ]
        ];

        const orderU = 2;  
        const orderV = 3;  
        const samplesU = this.samplesU; 
        const samplesV = this.samplesV; 

        const surfaceData = this.builder.build(
            controlPoints, orderU, orderV, samplesU, samplesV, this.jarMaterial
        );
    
        const mesh = new THREE.Mesh(surfaceData, this.jarMaterial);
        mesh.position.set(-4.8, 2.2, -0.85);  
        mesh.scale.set(0.2, 0.2, 0.2);    
        this.app.scene.add(mesh);
        this.meshes.push(mesh);
    }

    createHalfJar_2() {
    
        const controlPoints = [
            // U = 0 (base do jarro)
            [
                [0, 0, 0, 1],    
                [0, 1, 0, 1],    
                [0, 2, 0, 1],    
                [0, 3, 0, 1]     
            ],
            // U = 1 (parte média)
            [
                [0.5, 0, 0.5, 1], 
                [0.5, 1, 0.5, 1],  
                [1, 2, 0.5, 1],  
                [1, 3, 0.5, 1]   
            ],

            [
                [0, 0, 1, 1],  
                [0, 1, 1, 1],  
                [0, 2, 1, 1],  
                [0, 3, 1, 1]   
            ]
        ];

        const orderU = 2;  
        const orderV = 3;  
        const samplesU = this.samplesU; 
        const samplesV = this.samplesV; 

        const surfaceData = this.builder.build(
            controlPoints, orderU, orderV, samplesU, samplesV, this.jarMaterial
        );
    
        const mesh = new THREE.Mesh(surfaceData, this.jarMaterial);
        mesh.position.set(-4.8, 2.2, -0.85);  
        mesh.scale.set(0.2, 0.2, 0.2);    
        this.app.scene.add(mesh);
        this.meshes.push(mesh);
    }

    createFlowerCenter() {
        const geometry = new THREE.CircleGeometry(0.03, 32);  
        const material = new THREE.MeshBasicMaterial({ color: 0xffff00 , side: THREE.DoubleSide});  
        const circle = new THREE.Mesh(geometry, material);
        circle.position.set(-4.65, 2.9, -0.82);  
        this.app.scene.add(circle);
    }

    createPetals() {
        const material = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide });  // Cor vermelha para as pétalas
        const petalShape = new THREE.Shape();
        
        petalShape.moveTo(0, 0);  
        petalShape.quadraticCurveTo(0.5, 1, 0, 1);  
        petalShape.quadraticCurveTo(-0.5, 1, 0, 0);  
                
        const geometry = new THREE.ShapeGeometry(petalShape);
        
        const numPetals = 6;
        const radius = 0.13; 

        for (let i = 0; i < numPetals; i++) {
            const petal = new THREE.Mesh(geometry, material);

            petal.scale.set(0.1, 0.1, 0.1);  
            
            const angle = (i / numPetals) * 2 * Math.PI; 
            const x = Math.cos(angle) * radius;  
            const y = Math.sin(angle) * radius; 
            
            petal.position.set(-4.65 + x, 2.9 + y, -0.82);  
            petal.rotation.z = angle + Math.PI / 2;  
            
            this.app.scene.add(petal);  
        }
    }
    

    createStem() {
        const material = new THREE.MeshBasicMaterial({ color: 0x008000 });  
    
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),   
            new THREE.Vector3(0.05, 0.8, 0), 
            new THREE.Vector3(0.15, 0.7, 0)
        ]);
    
        const tubeGeometry = new THREE.TubeGeometry(curve, 64, 0.01, 8, false); 
    
        const stem = new THREE.Mesh(tubeGeometry, material);  
    
        stem.position.set(-4.8, 2.2, -0.82);  
        this.app.scene.add(stem);  
    }
    
    
    createFlower() {
        this.createFlowerCenter();  
        this.createPetals();        
        this.createStem();         
    }

    /**
     * builds the box mesh with material assigned
     */
    buildBox() {    
        let boxMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77", 
        specular: "#000000", emissive: "#000000", shininess: 90 })

        // Create a Cube Mesh with basic material
        let box = new THREE.BoxGeometry(this.boxMeshSize,  this.boxMeshSize,  this.boxMeshSize );
        this.boxMesh = new THREE.Mesh( box, boxMaterial );  
        this.boxMesh.position.set(0, 2, 0);  
        this.boxMesh.scale.set(1, 1, 2);       
        this.boxMesh.rotation.set(0, 0, 0);         
    }

    /**
     * initializes the contents
     */
    init() {
       
        // create once 
        if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this)
            this.app.scene.add(this.axis)
        }

        // add a point light on top of the model
        const pointLight = new THREE.PointLight( 0xffffff, 400, 0 );
        pointLight.position.set( 0, 20, 0 );
        this.app.scene.add( pointLight );

        // add a point light helper for the previous point light
        const sphereSize = 0.5;
        const pointLightHelper = new THREE.PointLightHelper( pointLight, sphereSize );
        this.app.scene.add( pointLightHelper );

        // add an ambient light
        const ambientLight = new THREE.AmbientLight( 0x555555, 3 );
        this.app.scene.add( ambientLight );

        this.buildBox()

        this.primitiveBuilder.build()

        this.roomBuilder.build()


        // Create a Plane Mesh with basic material
        
        let plane = new THREE.PlaneGeometry( 10, 10 );
        this.planeMesh = new THREE.Mesh( plane, this.planeMaterial );
        this.planeMesh.rotation.x = -Math.PI / 2;
        this.planeMesh.position.y = -0;
        this.app.scene.add( this.planeMesh );
        this.createJar();
        this.createFlower();
    }
    
    /**
     * updates the diffuse plane color and the material
     * @param {THREE.Color} value 
     */
    updateDiffusePlaneColor(value) {
        this.diffusePlaneColor = value
        this.planeMaterial.color.set(this.diffusePlaneColor)
    }
    /**
     * updates the specular plane color and the material
     * @param {THREE.Color} value 
     */
    updateSpecularPlaneColor(value) {
        this.specularPlaneColor = value
        this.planeMaterial.specular.set(this.specularPlaneColor)
    }
    /**
     * updates the plane shininess and the material
     * @param {number} value 
     */
    updatePlaneShininess(value) {
        this.planeShininess = value
        this.planeMaterial.shininess = this.planeShininess
    }
    
    /**
     * rebuilds the box mesh if required
     * this method is called from the gui interface
     */
    rebuildBox() {
        // remove boxMesh if exists
        if (this.boxMesh !== undefined && this.boxMesh !== null) {  
            this.app.scene.remove(this.boxMesh)
        }
        this.buildBox();
        this.lastBoxEnabled = null
    }
    
    /**
     * updates the box mesh if required
     * this method is called from the render method of the app
     * updates are trigered by boxEnabled property changes
     */
    updateBoxIfRequired() {
        if (this.boxEnabled !== this.lastBoxEnabled) {
            this.lastBoxEnabled = this.boxEnabled
            if (this.boxEnabled) {
                this.app.scene.add(this.boxMesh)
            }
            else {
                this.app.scene.remove(this.boxMesh)
            }
        }
    }


    /**
     * updates the contents
     * this method is called from the render method of the app
     * 
     */
    update() {
        // check if box mesh needs to be updated
        this.updateBoxIfRequired()

        this.primitiveBuilder.updateIfRequired()
        
        // sets the box mesh position based on the displacement vector
        this.boxMesh.position.x = this.boxDisplacement.x
        this.boxMesh.position.y = this.boxDisplacement.y
        this.boxMesh.position.z = this.boxDisplacement.z
        
    }

}

export { MyContents };