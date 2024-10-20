import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';
import * as THREE from 'three';

/**
    This class customizes the gui interface for the app
*/
class MyGuiInterface  {

    /**
     * 
     * @param {MyApp} app The application object 
     */
    constructor(app) {
        this.app = app
        this.datgui =  new GUI();
        this.contents = null
    }

    /**
     * Set the contents object
     * @param {MyContents} contents the contents objects 
     */
    setContents(contents) {
        this.contents = contents
    }

    /**
     * Initialize the gui interface
     */
    init() {
        // add a folder to the gui interface for the box
        const boxFolder = this.datgui.addFolder( 'Box' );
        // note that we are using a property from the contents object 
        boxFolder.add(this.contents, 'boxMeshSize', 0, 10).name("size").onChange( () => { this.contents.rebuildBox() } );
        boxFolder.add(this.contents, 'boxEnabled', true).name("enabled");
        boxFolder.add(this.contents.boxDisplacement, 'x', -5, 5)
        boxFolder.add(this.contents.boxDisplacement, 'y', -5, 5)
        boxFolder.add(this.contents.boxDisplacement, 'z', -5, 5)
        boxFolder.open()
        
        const data = {  
            'diffuse color': this.contents.diffusePlaneColor,
            'specular color': this.contents.specularPlaneColor,
        };

        // adds a folder to the gui interface for the plane
        const planeFolder = this.datgui.addFolder( 'Plane' );
        planeFolder.addColor( data, 'diffuse color' ).onChange( (value) => { this.contents.updateDiffusePlaneColor(value) } );
        planeFolder.addColor( data, 'specular color' ).onChange( (value) => { this.contents.updateSpecularPlaneColor(value) } );
        planeFolder.add(this.contents, 'planeShininess', 0, 1000).name("shininess").onChange( (value) => { this.contents.updatePlaneShininess(value) } );
        planeFolder.open();

        // adds a folder to the gui interface for the camera
        const cameraFolder = this.datgui.addFolder('Camera')
        cameraFolder.add(this.app, 'activeCameraName', [ 'Perspective', 'Left', 'Top', 'Front' ] ).name("active camera");
        // note that we are using a property from the app 
        cameraFolder.add(this.app.activeCamera.position, 'x', 0, 10).name("x coord")
        cameraFolder.open()

        // adds a folder to the gui interface for the spotLight
        const spotLightFolder = this.datgui.addFolder('SpotLight');

        spotLightFolder.addColor(this.contents.spotLight, 'color').name('color');

        spotLightFolder.add(this.contents.spotLight, 'intensity', 0, 40).name("intensity (cd)").onChange((value) => {
            this.contents.spotLight.intensity = value;
        });

        spotLightFolder.add(this.contents.spotLight, 'distance', 0, 20).name("distance").onChange((value) => {
            this.contents.spotLight.distance = value;
        });

        // convert angle from radius to degrees
        const spotAngle = { angleInDegrees: THREE.MathUtils.radToDeg(this.contents.spotLight.angle) }; // Current angle in degrees
        spotLightFolder.add(spotAngle, 'angleInDegrees', 0, 90).name("angle (degrees)").onChange((value) => {
            this.contents.spotLight.angle = THREE.MathUtils.degToRad(value); // Convert to radians
        });

        spotLightFolder.add(this.contents.spotLight, 'penumbra', 0, 1).name("penumbra").onChange((value) => {
            this.contents.spotLight.penumbra = value;
        });
        spotLightFolder.add(this.contents.spotLight, 'decay', 0, 2).name("decay").onChange((value) => {
            this.contents.spotLight.decay = value;
        });

        spotLightFolder.add(this.contents.spotLight.position, 'x', -10, 10).name("position X").onChange((value) => {
            this.contents.spotLight.position.x = value;
        });
        spotLightFolder.add(this.contents.spotLight.position, 'y', 0, 10).name("position Y").onChange((value) => {
            this.contents.spotLight.position.y = value;
        });

        spotLightFolder.add(this.contents.spotLight.target.position, 'x', -10, 10).name("target X").onChange((value) => {
            this.contents.spotLight.target.position.x = value;
        });
        spotLightFolder.add(this.contents.spotLight.target.position, 'y', -10, 10).name("target Y").onChange((value) => {
            this.contents.spotLight.target.position.y = value;
        });

        spotLightFolder.open();
        


        // Texture folder
        const textureFolder = this.datgui.addFolder('Texture');

        const wrappingModes = {
            'Clamp': THREE.ClampToEdgeWrapping,
            'Repeat': THREE.RepeatWrapping,
            'Mirror Repeat': THREE.MirroredRepeatWrapping
        };

        textureFolder.add(this.contents.planeTexture, 'wrapS', wrappingModes).name('Wrapping mode U').onChange((value) => {
            this.contents.planeTexture.wrapS = value;
            this.contents.planeTexture.needsUpdate = true;
        });

        textureFolder.add(this.contents.planeTexture, 'wrapT', wrappingModes).name('Wrapping mode V').onChange((value) => {
            this.contents.planeTexture.wrapT = value;
            this.contents.planeTexture.needsUpdate = true;
        });

        textureFolder.add(this.contents.planeTexture.repeat, 'x', 0, 10).name('Repeat U').onChange(() => {
            this.contents.planeTexture.needsUpdate = true;
        });

        textureFolder.add(this.contents.planeTexture.repeat, 'y', 0, 10).name('Repeat V').onChange(() => {
            this.contents.planeTexture.needsUpdate = true;
        });

        textureFolder.add(this.contents.planeTexture.offset, 'x', 0, 1).name('Offset U').onChange(() => {
            this.contents.planeTexture.needsUpdate = true;
        });

        textureFolder.add(this.contents.planeTexture.offset, 'y', 0, 1).name('Offset V').onChange(() => {
            this.contents.planeTexture.needsUpdate = true;
        });

        textureFolder.add(this.contents.planeTexture, 'rotation', 0, Math.PI * 2).name('Rotation').onChange(() => {
            this.contents.planeTexture.needsUpdate = true;
        });

        textureFolder.open();
    }
}

export { MyGuiInterface };