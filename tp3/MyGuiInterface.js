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
        this.addBalloonTextureSelectors();
        this.addLightControls();
    }

    addBalloonTextureSelectors() {
        if (this.textureFolder) {
            this.textureFolder.domElement.parentNode.removeChild(this.textureFolder.domElement);
            this.textureFolder = null;
        }
    
        this.textureFolder = this.datgui.addFolder('Balloon Textures');
    
        const textureOptions = {
            Yellow: 'scene/textures/balloon.jpg',
            Red: 'scene/textures/red_balloon.jpg',
            Green: 'scene/textures/green_balloon.jpg',
            Blue: 'scene/textures/blue_balloon.jpg',
            Flame: 'scene/textures/flame_balloon.jpg',
            Cartoon: 'scene/textures/cartoon_balloon.jpg',
            Grafitti: 'scene/textures/grafitti_balloon.jpg',
            Abstract1: 'scene/textures/abstract_balloon.jpg',
            Abstract2: 'scene/textures/abstract2_balloon.jpg',
        };
    
        // Object to store the currently selected textures
        const selectedTextures = {
            playerTexture: textureOptions.Default,
            opponentTexture: textureOptions.Default,
        };
    
        this.textureFolder
            .add({ texture: 'Yellow' }, 'texture', Object.keys(textureOptions))
            .name('Player Balloon')
            .onChange((selected) => {
                selectedTextures.playerTexture = textureOptions[selected];
                if (this.contents && this.contents.reader) {
                    this.contents.reader.updateBalloon({
                        id: 'player_balloon',
                        texture: selectedTextures.playerTexture,
                        isPlayer: true,
                    });
                }
            });
    
        this.textureFolder
            .add({ texture: 'Yellow' }, 'texture', Object.keys(textureOptions))
            .name('Opponent Balloon')
            .onChange((selected) => {
                selectedTextures.opponentTexture = textureOptions[selected];
                if (this.contents && this.contents.reader) {
                    this.contents.reader.updateBalloon({
                        id: 'opponent_balloon',
                        texture: selectedTextures.opponentTexture,
                        isPlayer: false,
                    });
                }
            });
    
        this.textureFolder
            .add({ showMenu: () => this.showGameOptionsWithTextures(selectedTextures) }, 'showMenu')
            .name('Select Textures');
    
        this.textureFolder.open();
    }
    

    showGameOptionsWithTextures(textures) {
        if (this.contents.gameLogic && this.contents.gameLogic.showGameOptionsWithTextures) {
            this.contents.gameLogic.showGameOptionsWithTextures(
                textures.playerTexture,
                textures.opponentTexture
            );
        } else {
            console.warn('App does not have a showGameOptionsWithTextures method defined.');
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
