import { MyAxis } from './MyAxis.js';
import { MyFileReader } from './parser/MyFileReader.js';
import { Parser } from './parser/Parser.js';
import { GameLogic } from './core/GameLogic.js';
import { MyReader } from './MyReader.js';
import { MyFirework } from './MyFirework.js';
import * as THREE from 'three';

class MyContents {
    constructor(app) {
        this.app = app;
        this.axis = null;
        this.sceneParsed = false;

        this.gameLogic = new GameLogic(this.app.scene, this.app); 
        this.reader = new MyReader(this.gameLogic);     // Instantiate game-related objects

        this.parser = new Parser(this.app, this.reader);

        this.fileReader = new MyFileReader(this.onSceneLoaded.bind(this));
        this.fileReader.open("scene/teste.json");
        this.lastUpdateTime = null;

        this.pointer = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.buttons = {};

        this.playerBalloonTexture = 'assets/textures/balloon.jpg'; // Default texture
        this.opponentBalloonTexture = 'assets/textures/balloon.jpg'; // Default texture
    }

    init() {
        if (this.axis === null) {
            this.axis = new MyAxis(this);
            this.app.scene.add(this.axis);
        }

        this.createButtons();

        this.addPlayerBalloonButtonToScene();
        this.addOpponentBalloonButtonToScene();

        this.updateButtonVisibility();

        this.fireworks = [];
        
        // Add pointer event listener
        document.addEventListener("pointerdown", this.onPointerMove.bind(this));
    }

    async onSceneLoaded(data) {
        console.log("Scene loaded");
        await this.onAfterSceneLoadedAndBeforeRender(data);
    }

    async onAfterSceneLoadedAndBeforeRender(data) {
        await this.parser.parseScene(data);
        console.log("Scene parsed");
        this.sceneParsed = true;  
    }

    selectTextures() {
        if (this.gameLogic && this.gameLogic.state === "initial") {
            if (typeof this.gameLogic.showGameOptionsWithTextures === 'function') {
                this.gameLogic.showGameOptionsWithTextures(this.playerBalloonTexture, this.opponentBalloonTexture);
                console.log('Game options displayed with textures:', {
                    playerTexture: this.playerBalloonTexture,
                    opponentTexture: this.opponentBalloonTexture,
                });
            }
        } else {
            console.warn('GameLogic or showGameOptionsWithTextures method is not available.');
        }
    }
    

    createReaderWithTextures(textures) {
        if (!textures || !this.reader) {
            console.error("Textures or reader not available");
            return;
        }

        this.reader.updateBalloon({
            type: 'player',
            texture: textures.player,
            isPlayer: true,
        });

        this.reader.updateBalloon({
            type: 'opponent',
            texture: textures.opponent,
            isPlayer: false,
        });

        console.log("Reader updated with selected textures:", textures);
    }

    changeOpponentVelocity(velocity) {

        this.reader.updateBalloon({
            speed: velocity,
        });

        console.log("Reader updated with selected velocity:", velocity);
    }

    
    changeStartPositionA(startPosition) {

        this.reader.updateBalloon({
            type: 'player',
            startPosition: "positionA",
            isPlayer: true,
        });

        this.reader.updateBalloon({
            type: 'opponent',
            startPosition: "positionB",
            isPlayer: false,
        });

        console.log("Reader updated with new start position:", startPosition);
    }

    changeStartPositionB(startPosition) {

        this.reader.updateBalloon({
            type: 'player',
            startPosition: "positionB",
            isPlayer: true,
        });

        this.reader.updateBalloon({
            type: 'opponent',
            startPosition: "positionA",
            isPlayer: false,
        });

        console.log("Reader updated with new start position:", startPosition);
    }

    createButtons() {
        this.buttons = {
            "ChangeStartButtonB": this.createButton("ChangeStartButtonB", "#ddc4a7", { x: 5, y: 1.5, z: 0 }, () => {
                this.changeStartPositionB('positionB');
            }),
            "ChangeStartButtonA": this.createButton("ChangeStartButtonA", "#ddc4a7", { x: -5, y: 1.5, z: 0 }, () => {
                this.changeStartPositionA('positionA');
            })
        };

        // Add buttons to the scene
        Object.values(this.buttons).forEach(button => {
            button.visible = false; // Initially hide buttons
            this.app.scene.add(button);
        });

        console.log("Buttons added to the scene.");
    }

    createButton(name, color, position, onClickCallback) {
        const buttonGeometry = new THREE.CylinderGeometry(1.5, 1.5, 1, 32);
        const buttonMaterial = new THREE.MeshPhongMaterial({ color });
    
        const button = new THREE.Mesh(buttonGeometry, buttonMaterial);
        if (!(button instanceof THREE.Object3D)) {
            console.error("Invalid button instance:", name);
            return null; // Return null if creation fails
        }
    
        // Set button properties
        button.name = name;
        button.position.set(position.x, position.y, position.z);
        button.userData = {
            defaultColor: color, // Default color of the button
            onClick: () => {
                // Reset all buttons to their default color
                Object.values(this.buttons).forEach(btn => {
                    if (btn.material && btn.material.color) {
                        btn.material.color.set(btn.userData.defaultColor);
                    }
                });
    
                // Set clicked button color
                if (button.material && button.material.color) {
                    button.material.color.set("#b19677");
                }
    
                // Execute the onClick callback if provided
                if (onClickCallback) {
                    onClickCallback();
                }
            },
        };
    
        return button; // Return the created button
    }

    updateButtonVisibility() {
        const isInitialState = this.gameLogic.state === "initial";

        Object.values(this.buttons).forEach(button => {
            if (button) {
                button.visible = isInitialState;
            }
        });
    }


    createChangePlayerBalloon() {
        const buttonGeometry = new THREE.CylinderGeometry(2.5, 2.5, 1, 32); // Horizontal button
        const textureLoader = new THREE.TextureLoader();
        const buttonTexture = textureLoader.load('assets/textures/balloons_button.jpg');
        
        const buttonMaterial = new THREE.MeshPhongMaterial({
            map: buttonTexture, // Use the loaded texture as the material map
        });
    
        const button = new THREE.Mesh(buttonGeometry, buttonMaterial);
        if (!(button instanceof THREE.Object3D)) {
            console.error("Failed to create horizontal button");
            return null;
        }
    
        const textureOptions = {
            Red: 'assets/textures/red_balloon.jpg',
            Green: 'assets/textures/green_balloon.jpg',
            Blue: 'assets/textures/blue_balloon.jpg',
            Flame: 'assets/textures/flame_balloon.jpg',
            Cartoon: 'assets/textures/cartoon_balloon.jpg',
            Grafitti: 'assets/textures/grafitti_balloon.jpg',
            Abstract1: 'assets/textures/abstract_balloon.jpg',
            Abstract2: 'assets/textures/abstract2_balloon.jpg',
            Yellow: 'assets/textures/balloon.jpg',
        };
    
        let textureKeys = Object.keys(textureOptions);
        let currentTextureIndex = 0;
    
        button.name = "playerBalloonButton";
        button.rotation.set(0, 0, Math.PI / 2); 
        button.position.set(-35, -3, 15); 
        button.userData = {
            onClick: () => {
                const nextTexture = textureOptions[textureKeys[currentTextureIndex]];
                this.reader.updateBalloon({
                    type: 'player',
                    texture: nextTexture, 
                    isPlayer: true,
                });
    
                // Update the current player balloon texture
                this.playerBalloonTexture = nextTexture;
                console.log("Player balloon texture updated to:", nextTexture);
    
                currentTextureIndex = (currentTextureIndex + 1) % textureKeys.length;
            },
        };
    
        return button;
    }
    
    createChangeOpponentBalloon() {
        const buttonGeometry = new THREE.CylinderGeometry(2.5, 2.5, 1, 32); // Horizontal button
        const textureLoader = new THREE.TextureLoader();
        const buttonTexture = textureLoader.load('assets/textures/balloons_button.jpg'); 
        
        const buttonMaterial = new THREE.MeshPhongMaterial({
            map: buttonTexture, 
        });
    
        const button = new THREE.Mesh(buttonGeometry, buttonMaterial);
        if (!(button instanceof THREE.Object3D)) {
            console.error("Failed to create horizontal button for opponent");
            return null;
        }
    
        const textureOptions = {
            Red: 'assets/textures/red_balloon.jpg',
            Green: 'assets/textures/green_balloon.jpg',
            Blue: 'assets/textures/blue_balloon.jpg',
            Flame: 'assets/textures/flame_balloon.jpg',
            Cartoon: 'assets/textures/cartoon_balloon.jpg',
            Grafitti: 'assets/textures/grafitti_balloon.jpg',
            Abstract1: 'assets/textures/abstract_balloon.jpg',
            Abstract2: 'assets/textures/abstract2_balloon.jpg',
            Yellow: 'assets/textures/balloon.jpg',
        };
    
        let textureKeys = Object.keys(textureOptions);
        let currentTextureIndex = 0;
    
        button.name = "opponentBalloonButton";
        button.rotation.set(0, 0, Math.PI / 2); 
        button.position.set(-35, -3, -15); 
        button.userData = {
            onClick: () => {
                const nextTexture = textureOptions[textureKeys[currentTextureIndex]];
                this.reader.updateBalloon({
                    type: 'opponent',
                    texture: nextTexture, 
                    isPlayer: false,
                });
    
                // Update the current opponent balloon texture
                this.opponentBalloonTexture = nextTexture;
                console.log("Opponent balloon texture updated to:", nextTexture);
    
                currentTextureIndex = (currentTextureIndex + 1) % textureKeys.length;
            },
        };
    
        return button;
    }

    addPlayerBalloonButtonToScene() {
        const playerBalloonButton = this.createChangePlayerBalloon();
        if (playerBalloonButton) {
            this.app.scene.add(playerBalloonButton);
            this.buttons.playerBalloon = playerBalloonButton; // Salve no objeto this.buttons
            console.log("Player Balloon button added to the scene.");
        }
    }
    
    addOpponentBalloonButtonToScene() {
        const opponentBalloonButton = this.createChangeOpponentBalloon();
        if (opponentBalloonButton) {
            this.app.scene.add(opponentBalloonButton);
            this.buttons.opponentBalloon = opponentBalloonButton; // Salve no objeto this.buttons
            console.log("Opponent Balloon button added to the scene.");
        }
    }

    update() {
        if (!this.sceneParsed) {
            return; // Exit if the scene is not fully parsed
        }
        const currentTime = performance.now();
        const delta = this.lastUpdateTime
            ? (currentTime - this.lastUpdateTime) / 1000
            : 0;
        this.lastUpdateTime = currentTime;

        // Update the game logic with the delta time
        this.gameLogic.update(delta);

        // Continuously update button visibility based on game logic state
        this.updateButtonVisibility();

        if (this.gameLogic.state === "finalResults") {
            // Add new fireworks with a 5% probability
            if (Math.random() < 0.05) {
                this.fireworks.push(new MyFirework(this.app, this.app.scene));
                console.log("Firework added");
            }

            // Update or remove fireworks
            for (let i = 0; i < this.fireworks.length; i++) {
                if (this.fireworks[i].done) {
                    // Remove finished firework
                    this.fireworks.splice(i, 1);
                    console.log("Firework removed");
                    i--; // Adjust index after removal
                } else {
                    // Update active firework
                    this.fireworks[i].update();
                }
            }
        }
    }

    onPointerMove(event) {

        if (this.gameLogic.state !== "initial") {
            return; // Exit if the game is not in the initial state
        }
        // Calculate pointer position in normalized device coordinates
        this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
        // Update the raycaster with the current pointer position and active camera
        this.raycaster.setFromCamera(this.pointer, this.app.activeCamera);
        const intersects = this.raycaster.intersectObjects(this.app.scene.children, true);
    
        if (intersects.length > 0) {
            const obj = intersects[0].object; // Get the first intersected object
            if (obj.userData && typeof obj.userData.onClick === 'function') {
                obj.userData.onClick(); // Trigger the click action
            } else {
                console.warn("Intersected object has no valid onClick handler:", obj);
            }
        }
    }
}

export { MyContents };
