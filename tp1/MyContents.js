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
        // add a point light on top of the model
        const pointLight = new THREE.PointLight( 0xffffff, 400, 0 );
        pointLight.position.set( 0, 20, 0 );

        pointLight.castShadow = true;
        pointLight.shadow.mapSize.width = 1024;
        pointLight.shadow.mapSize.height = 1024;
        pointLight.shadow.camera.near = 1;
        pointLight.shadow.camera.far = 5;
        pointLight.shadow.camera.fov = 50;
        

        this.app.scene.add( pointLight );

        // add a point light helper for the previous point light
        const sphereSize = 0.5;
        const pointLightHelper = new THREE.PointLightHelper( pointLight, sphereSize );
        this.app.scene.add( pointLightHelper );

        // add an ambient light
        const ambientLight = new THREE.AmbientLight( 0x555555, 1 );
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