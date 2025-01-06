import { GUI } from 'three/addons/libs/lil-gui.module.min.js';

/**
 * Class responsible for managing the graphical user interface (GUI) for the application.
 */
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
        this.addGameOptions();
        this.addBalloonTextureSelectorButton();
        this.addLightControls();
    }

    /**
     * Add a folder for game options, including controls for speed, laps, and display info.
     */
    addGameOptions() {
        const gameOptionsFolder = this.datgui.addFolder('Game Options');

        const options = { 
            speed: 1.0, // Default speed value
            laps: 1,    // Default laps value
            displayInfo: false, // Default display info toggle
        };

        // Speed slider
        gameOptionsFolder
            .add(options, 'speed', 1, 50, 1) // Slider range: 1 to 25, step: 1
            .name('Opponent Speed')
            .onChange((value) => {
                this.changeOpponentVelocity(value);
            });

        // Laps slider
        gameOptionsFolder
            .add(options, 'laps', 1, 7, 1) // Slider range: 1 to 7, step: 1
            .name('Number of Laps')
            .onChange((value) => {
                this.changeNumberOfLaps(value);
            });

        // Display Info toggle
        gameOptionsFolder
            .add(options, 'displayInfo')
            .name('Display Info')
            .onChange((value) => {
                this.setDisplayInfo(value);
            });

        gameOptionsFolder.open();
    }

    /**
     * Change the opponent velocity
     * @param {number} value - The new velocity value
     */
    changeOpponentVelocity(value) {
        if (this.contents.reader && typeof this.contents.reader.changeOpponentVelocity === 'function') {
            this.contents.reader.changeOpponentVelocity(value);
        } else {
            console.warn('The changeOpponentVelocity method is not available in contentts.');
        }
    }

    /**
     * Change the number of laps in the game logic
     * @param {number} value - The new number of laps
     */
    changeNumberOfLaps(value) {
        if (this.contents.gameLogic && this.contents.gameLogic.state == 'initial') {
            if (typeof this.contents.gameLogic.setNumberOfLaps === 'function') {
                this.contents.gameLogic.setNumberOfLaps(value);
                console.log(`Number of laps set to ${value}`);
            } else {
                console.warn('The setNumberOfLaps method is not available in gameLogic.');
            }
        } else {
            console.warn('The setNumberOfLaps method is not available in gameLogic.');
        }
    }

    /**
     * Set the display info flag
     * @param {boolean} value - The new display info state
     */
    setDisplayInfo(value) {
        if (this.contents.gameLogic && typeof this.contents.gameLogic.setDisplayInfo === 'function') {
            if (this.contents.gameLogic.state !== 'initial') {
                console.warn('Cannot change display info: game is not in the "initial" state.');
                return;
            }
            this.contents.gameLogic.setDisplayInfo(value);
            console.log(`Display info set to: ${value}`);
        } else {
            console.warn('The setDisplayInfo method is not available in app.');
        }
    }

    /**
     * Add a single button to select textures and open the Game Options menu
     */
    addBalloonTextureSelectorButton() {
        if (this.textureFolder) {
            this.textureFolder.domElement.parentNode.removeChild(this.textureFolder.domElement);
            this.textureFolder = null;
        }

        this.textureFolder = this.datgui.addFolder('Balloons');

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

    /**
     * Add controls for lights in the scene.
     */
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

    /**
     * Enable or disable all point lights in the scene.
     * @param {boolean} isEnabled - Whether to enable or disable the lights.
     */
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
