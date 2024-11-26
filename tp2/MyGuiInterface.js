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
        this.addCameraControls(); // Initial setup of camera controls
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
     * Refresh the camera controls dynamically
     */
    refreshCameraControls() {
        this.addCameraControls(); // Recreate the folder with updated data
    }
}

export { MyGuiInterface };
