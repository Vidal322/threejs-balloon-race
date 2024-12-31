// TODO: Create event driven collisions
// to remove powerups from the scene and logic when they are collected by the player
// in the GameLogic class and not in the MyPowerUp class

import * as THREE from 'three';
import  { InputManager } from './InputManager.js';
import { GameObject } from './GameObject.js';
import { MyBalloon } from './MyBalloon.js';
import { MyPowerUp } from './MyPowerUp.js';
import {MyObstacle} from './MyObstacle.js';

class GameLogic {
    /**
     * Constructs the game logic
     * @param {THREE.Scene} scene - The THREE.js scene to which objects will be added
     */
    constructor(scene) {
        this.scene = scene;
        this.inputManager = new InputManager();

        // Containers for game objects
        this.track = null;
        this.route = null;
        this.gameObjects = [];

        // Game state
        this.state = 'playing'; // Possible states: 'init', 'playing', 'paused', 'win', 'lose'
        this.score = 0;
    }

    /**
     * Adds a track to the game
     * @param {MyTrack} track - The track
     */
    setTrack(track) {

        this.track = track;
        this.scene.add(track.object);
    }

    /**
     * Adds a route to the game
     * @param {MyRoute} route - The route to add
     */
    setRoute(route) {

        this.route = route;
        this.scene.add(route.object);
    }

     /**
   * Adds a game object to the game and scene
   * @param {GameObject} gameObject - The game object to add
   */
  addGameObject(gameObject) {
    if (gameObject instanceof GameObject) {
      this.gameObjects.push(gameObject);

      if (gameObject.object) {
        this.scene.add(gameObject.object);
      }

      // Set input manager for player-controlled objects
      if (gameObject.isPlayer) {
        gameObject.setInputManager(this.inputManager);
      }
    } else {
      console.warn('Object does not implement GameObject interface:', gameObject);
    }
  }
    /**
     * Updates the game logic
     * @param {number} delta - Time elapsed since the last frame (in seconds)
     */
    update(delta) {
        if (this.state !== 'playing') return;

         // Update all game objects
        for (const gameObject of this.gameObjects) {
          gameObject.update(delta);
        }
        // Handle interactions
        this.checkCollisions();
    }

    checkCollisions() {
      const balloons = this.gameObjects.filter((obj) => obj instanceof MyBalloon);
      const powerUps = this.gameObjects.filter((obj) => obj instanceof MyPowerUp);
  
      for (const balloon of balloons) {
        for (const powerUp of powerUps) {
          if (balloon.isNear(powerUp.object.position)) {
            powerUp.collect(); // Perform collection logic
            this.scene.remove(powerUp.object); // Remove from scene
            this.gameObjects = this.gameObjects.filter((obj) => obj !== powerUp); // Remove from logic
            this.score += 10;
            console.log('Score:', this.score);
          }
        }
      }
    }

    /**
     * Starts the game
     */
    start() {
        this.state = 'playing';
        console.log('Game started!');
    }

    /**
     * Pauses the game
     */
    pause() {
        this.state = 'paused';
        console.log('Game paused.');
    }

    /**
     * Ends the game with a win
     */
    win() {
        this.state = 'win';
        console.log('You win! Final score:', this.score);
    }

    /**
     * Ends the game with a loss
     */
    lose() {
        this.state = 'lose';
        console.log('You lose!');
    }
}

export { GameLogic };
