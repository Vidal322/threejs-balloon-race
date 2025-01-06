import * as THREE from 'three';
import { TextDisplay } from '../TextDisplay.js';
import { BasReliefDisplay } from '../BasReliefDisplay.js';

class MyOutdoorDisplay {
    constructor(scene, textDisplay) {
        this.scene = scene;
        const blackTexture = new THREE.TextureLoader().load('scene/textures/black.jpg');
        const blackApp = new THREE.MeshPhongMaterial({ map: blackTexture });

        const woodTexture = new THREE.TextureLoader().load('scene/textures/wood.jpg');
        const woodApp = new THREE.MeshPhongMaterial({ map: woodTexture });
        this.materials = {
            blackApp: blackApp,
            woodApp: woodApp
        };
        this.textDisplay = textDisplay;
        this.imagePlane = null;

        this.object = this.createObject();
        this.object.position.set(-90, -6.5, 130);
        this.object.rotation.set(0, Math.PI / 6, 0);

    }

    /**
     * Creates the outdoor display as a THREE.Group.
     * @returns {THREE.Group} - The complete outdoor display object.
     */
    createObject() {
        const group = new THREE.Group();

        // Base
        const base = new THREE.Mesh(
            new THREE.BoxGeometry(20, 3, 60),
            this.materials.woodApp
        );
        base.position.set(0, 0, 0);
        group.add(base);

        // Support 1
        const support1 = new THREE.Mesh(
            new THREE.BoxGeometry(10, 40, 3),
            this.materials.woodApp
        );
        support1.position.set(0, 20, 20);
        group.add(support1);

        // Support 2 (mirrored along the z-axis)
        const support2 = support1.clone();
        support2.position.set(0, 20, -20);
        group.add(support2);

        // Support 3
        const support3 = new THREE.Mesh(
            new THREE.BoxGeometry(12, 3, 50),
            this.materials.woodApp
        );
        support3.position.set(0, 40, 0);
        group.add(support3);

        // Support 4
        const support4 = new THREE.Mesh(
            new THREE.BoxGeometry(2, 3, 40),
            this.materials.woodApp
        );
        support4.position.set(-2, 17, 0);
        group.add(support4);

        // Support 5 (raised copy of Support 4)
        const support5 = support4.clone();
        support5.position.set(-2, 32, 0); // Raise by an additional 15 units
        group.add(support5);

        // Screen
        const screen = new THREE.Mesh(
            new THREE.BoxGeometry(4, 25, 33),
            this.materials.blackApp
        );
        screen.position.set(1, 24, 0);
        group.add(screen);

        const textDisplayObject = this.textDisplay.getObject();
        textDisplayObject.position.set(3, 32, 15);
        textDisplayObject.rotation.set(0, Math.PI / 2, 0);
        textDisplayObject.scale.set(2,2,2);
        group.add(textDisplayObject);

        this.basReliefDisplay = new BasReliefDisplay(
            this.scene,
            'assets/images/logo.png', // RGB image path
            'assets/images/lgray_logo.png', // Depth image path
            { x: 4, y: 24, z: 0 }, // Position slightly in front of the screen
            2 // Rotation divisor (Math.PI / 2 for facing front)
        );

        group.add(this.basReliefDisplay.basRelief);


        // // Add the image to the front of the screen
        // const imageTexture = new THREE.TextureLoader().load('assets/images/logo.png'); 
        // const imageMaterial = new THREE.MeshBasicMaterial({ map: imageTexture });
        // const imagePlane = new THREE.Mesh(
        //     new THREE.PlaneGeometry(33, 25), // Match screen dimensions
        //     imageMaterial
        // );

        // imagePlane.position.set(3, 24, 0); // Position slightly in front of the screen
        // imagePlane.rotation.y = Math.PI / 2; // Rotate to face the front
        // group.add(imagePlane);

        // this.imagePlane = imagePlane;


        return group;
    }


    /**
     * Updates the text on the outdoor display.
     * @param {string} text - The text to display.
     */
    updateText(text) {
        if (this.basReliefDisplay) {
            this.object.remove(this.basReliefDisplay.basRelief); // Remover do grupo
            this.basReliefDisplay = null; // Limpar a referência
        }
    
        if (this.textDisplay) {
            this.textDisplay.updateText(text);
        }
    }
    
}

export { MyOutdoorDisplay };