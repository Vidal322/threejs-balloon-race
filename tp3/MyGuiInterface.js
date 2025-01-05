import { GUI } from 'three/addons/libs/lil-gui.module.min.js';

class MyGuiInterface {
    constructor(app) {
        this.app = app;
        this.datgui = new GUI();
        this.contents = null;
        this.cameraFolder = null; // Reference to the Camera folder
    }

    /**
     * Set the contents object
     * @param {MyContents} contents - The contents instance
     */
    setContents(contents) {
        this.contents = contents;
    }

    /**
     * Initialize the GUI
     */
    init() {
        this.addCameraControls();
        this.addWireframeToggle();
        this.addBalloonTextureSelectorButton();
        this.addLightControls();
    }

    /**
         * Add a single button to select textures
         */
    addBalloonTextureSelectorButton() {
        if (this.textureFolder) {
            this.textureFolder.domElement.parentNode.removeChild(this.textureFolder.domElement);
            this.textureFolder = null;
        }

        this.textureFolder = this.datgui.addFolder('Balloon Textures');

        // Add a button that calls the selectTextures method from MyContents
        this.textureFolder
            .add({ selectTextures: () => this.callSelectTextures() }, 'selectTextures')
            .name('Select Balloons');

        this.textureFolder.open();
    }

    /**
     * Call the selectTextures method from MyContents
     */
    callSelectTextures() {
        if (this.contents && typeof this.contents.selectTextures === 'function') {
            this.contents.selectTextures();
        } else {
            console.warn('The selectTextures method is not available in MyContents.');
        }
    }

    /**
     * Add or refresh camera controls
     */
    addCameraControls() {
        // If a camera folder exists, remove it manually
        if (this.cameraFolder) {
            this.cameraFolder.domElement.parentNode.removeChild(this.cameraFolder.domElement); // Remove DOM
            this.cameraFolder = null; // Clear reference
        }

        // Create a new Camera folder
        this.cameraFolder = this.datgui.addFolder('Camera');

        // Add a dropdown for selecting the active camera
        this.cameraFolder
            .add(this.app, 'activeCameraName', Object.keys(this.app.cameras))
            .name('Active Camera')
            .onChange((value) => this.app.setActiveCamera(value));

        this.cameraFolder.open(); // Ensure the folder is expanded
    }

        /**
     * Add a toggle for the wireframe mode
     */
        addWireframeToggle() {
            this.datgui
                .add({ wireframe: false }, 'wireframe')
                .name('Wireframe')
                .onChange((value) => {
                    this.toggleWireframe(value);
                });
        }

    /**
     * Toggle the wireframe mode for all materials in the scene
     * @param {boolean} value - The desired wireframe state
     */
   toggleWireframe(value) {
    this.app.scene.traverse((object) => {
        if (object.isMesh && object.material) {
            if (Array.isArray(object.material)) {
                // If the material is an array (e.g., multi-material), update all materials
                object.material.forEach((mat) => {
                    if (mat.isMaterial) {
                        mat.wireframe = value;
                    }
                });
            } else {
                // Update a single material
                object.material.wireframe = value;
            }
        }
    });
}



    /**
     * Refresh the camera controls dynamically
     */
    refreshCameraControls() {
        this.addCameraControls(); // Recreate the folder with updated data
    }

    addLightControls() {
        const lightFolder = this.datgui.addFolder('Lights');
    
        const pointLightState = { enabled: true }; 
        lightFolder
            .add(pointLightState, 'enabled')
            .name('Enable')
            .onChange((value) => {
                this.togglePointLights(value);
            });
    
        lightFolder.open(); 
    }

    togglePointLights(isEnabled) {
        if (this.contents && this.contents.parser) {
            if (isEnabled) {
                this.contents.parser.enableAllPointLights();
            } else {
                this.contents.parser.disableAllPointLights();
            }
        } else {
            console.warn('Parser is not available in contents.');
        }
    }    
    
}

export { MyGuiInterface };
