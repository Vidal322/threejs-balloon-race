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

        // plane related attributes
        this.diffusePlaneColor = "#D2B48C"
        this.specularPlaneColor = "#777777"
        this.planeShininess = 30
        this.planeMaterial = new THREE.MeshPhongMaterial({ color: this.diffusePlaneColor, 
            specular: this.specularPlaneColor, emissive: "#000000", shininess: this.planeShininess })
        
        const map = new THREE.TextureLoader().load( 'textures/newspaper.jpeg' );
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        map.anisotropy = 16;
        map.colorSpace = THREE.SRGBColorSpace;

        this.material = new THREE.MeshLambertMaterial({
            map: map,
            side: THREE.DoubleSide
        });


        this.builder = new MyNurbsBuilder();
        this.meshes = [];

        this.samplesU = 6; // maximum defined in MyGuiInterface
        this.samplesV = 6; // maximum defined in MyGuiInterface
    
    }

    createArc(radius, startAngle, endAngle, positionX, positionY, positionZ) {
        const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const curve = new THREE.ArcCurve(0, 0, radius, startAngle, endAngle, false);
        const points = curve.getPoints(50);
        
        const wheel3DCurve = new THREE.CatmullRomCurve3(
            points.map(p => new THREE.Vector3(p.x, p.y, 0))
        );
        
        const tubeGeometry = new THREE.TubeGeometry(wheel3DCurve, 64, 0.1, 8, false);
        
        const mesh = new THREE.Mesh(tubeGeometry, material);
        
        mesh.position.set(positionX, positionY, positionZ);
        
        this.app.scene.add(mesh);
    }

    beetleShape() {
        const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
        
        this.createArc(0.6, Math.PI, 2 * Math.PI, 0, 2, 4.9);  // Left wheel
        this.createArc(0.6, Math.PI, 2 * Math.PI, 2, 2, 4.9);  // Right wheel
        this.createArc(1.6, Math.PI/2, Math.PI, 1, 2, 4.9);
        this.createArc(0.8, 0, Math.PI/2, 1, 2.8, 4.9); 
        this.createArc(0.8, 0, Math.PI/2, 1.8, 2, 4.9); 

        this.app.scene.add(top);
    }

    spiralSpring() {
        const material = new THREE.MeshBasicMaterial({ color: 0x000000 });  // Cor azul para a mola
    
        const radius = 0.05; 
        const tubeRadius = 0.01;  
        const height = 0.2;  
        const turns = 6;  
        const segments = 200;  
    
        this.springCurve = new THREE.CatmullRomCurve3(
            Array.from({ length: segments + 1 }, (_, i) => {
                const angle = i / segments * turns * 2 * Math.PI;  
                const x = Math.cos(angle) * radius;
                const y = (i / segments) * height;
                const z = Math.sin(angle) * radius;
                return new THREE.Vector3(x, y, z);
            })
        );
    
        const springGeometry = new THREE.TubeGeometry(this.springCurve, segments, tubeRadius, 8, false);

        const springMesh = new THREE.Mesh(springGeometry, material);
    
        springMesh.position.set(-1, 1.05, -0.6);  
    
        this.app.scene.add(springMesh);
    }
    
    createNewspaperSurface() {  
        // are there any meshes to remove?
        if (this.meshes !== null) {
            // traverse mesh array
            for (let i = 0; i < this.meshes.length; i++) {
                // remove all meshes from the scene
                this.app.scene.remove(this.meshes[i]);
            }
            this.meshes = []; // empty the array  
        }

        // declare local variables
        let controlPoints;
        let surfaceData;
        let mesh;
        let orderU = 2;
        let orderV = 1;
    
        // build NURB #2
        controlPoints = [
            // U = 0
            [ // V = ​​0..1
                [-1.5, -1.5, 0.0, 1 ],
                [-1.5,  1.5, 0.0, 1 ]
            ],
            // U = 1
            [ // V = ​​0..1
                [ 0, -1.5, 3.0, 10 ],
                [ 0,  1.5, 3.0, 10 ]                                                 
            ],
            // U = 2
            [ // V = ​​0..1
                [ 1.5, -1.5, 0.0, 10 ],
                [ 1.5,  1.5, 0.0, 10 ]                                                 
            ]
        ];



        surfaceData = this.builder.build(
            controlPoints, orderU, orderV, this.samplesU, this.samplesV, this.material
        );  

        mesh = new THREE.Mesh(surfaceData, this.material);
        mesh.rotation.x = 180;
        mesh.rotation.y = 180;
        mesh.rotation.z = 180;
        mesh.scale.set( 0.2, 0.2, 0.2 );
        mesh.position.set( -3.8, 1, -3.3 );
        this.app.scene.add(mesh);
        this.meshes.push(mesh);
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
        const ambientLight = new THREE.AmbientLight( 0x555555 );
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
        this.beetleShape();
        this.spiralSpring();
        this.createNewspaperSurface();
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