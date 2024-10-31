import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { RoomBuilder } from './RoomBuilder.js';
import { PrimitiveBuilder} from './PrimitiveBuilder.js';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';

/**
 *  This class contains the contents of out application
 */
class MyContents  {  // TODO: Change Plane to RoomBuilder and remove from GUI

    /**
       constructs the object
       @param {MyApp} app The application object
    */
    constructor(app) {
        this.app = app
        this.axis = null
    
        this.primitiveBuilder = new PrimitiveBuilder(this.app);

        this.roomBuilder = new RoomBuilder(this.app)  
        
    }


    /**
     * initializes the contents
     */
    init() {
       
        // create once 
        if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this)
            //this.app.scene.add(this.axis)
        }
        this.addLights();
       
    }
    
    /**
     * Add Lights to the scene
     */
    addLights() {
        // const pointLight = new THREE.PointLight(0xffffff, 400, 30);
        // pointLight.position.set(0, 20, 0);
    
        // pointLight.castShadow = true;
    
        // // Adjust the shadow properties for more realistic shadows
        // pointLight.shadow.mapSize.width = 2048; // Increase shadow resolution
        // pointLight.shadow.mapSize.height = 2048; // Increase shadow resolution
    
        // // Adjust shadow camera properties
        // pointLight.shadow.camera.near = 5; // Distance from the light to the near clipping plane
        // pointLight.shadow.camera.far = 40; // Increase the far clipping plane
        // pointLight.shadow.camera.fov = 60; // Widen the field of view to capture more area
    
        // this.app.scene.add(pointLight);


        const directionalLight = new THREE.DirectionalLight(0xffffff, 1); // White light, intensity 1
        directionalLight.position.set(0, 20, 10); // Position the light above the scene
        
        // Enable shadows
        directionalLight.castShadow = true;
        
        // Adjust shadow properties
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50; 
        directionalLight.shadow.camera.left = -20; 
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        
        this.app.scene.add(directionalLight);

        // add a point light helper for the previous point light
        const sphereSize = 0.5;
        const pointLightHelper = new THREE.PointLightHelper( directionalLight, sphereSize );
        this.app.scene.add( pointLightHelper );

        // add an ambient light
        const ambientLight = new THREE.AmbientLight( 0x555555, 2);
        this.app.scene.add( ambientLight );

        this.primitiveBuilder.build()

        this.roomBuilder.build()

        
    }   

    /**
     * updates the contents
     * this method is called from the render method of the app
     * 
     */
    update() {

        this.primitiveBuilder.updateIfRequired()
        
    }

}

export { MyContents };