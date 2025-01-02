import * as THREE from 'three';
import  { InputManager } from './InputManager.js';
import { GameObject } from './GameObject.js';
import { MyBalloon } from './MyBalloon.js';
import { MyPowerUp } from './MyPowerUp.js';
import {MyObstacle} from './MyObstacle.js';
import { EventEmitter } from './EventEmitter.js';
import { WindSystem } from './WindSystem.js';
import { WindVisualization } from './WindVisualization.js';
import { GAME_CONSTANTS } from './Constants.js';


class GameLogic {
    /**
     * Constructs the game logic
     * @param {THREE.Scene} scene - The THREE.js scene to which objects will be added
     */
    constructor(scene) {
        this.scene = scene;
        this.inputManager = new InputManager();
        this.eventEmitter = new EventEmitter();

        this.windSystem = new WindSystem(GAME_CONSTANTS.WIND_SPEED); // Initialize with a default speed
        this.windVisualization = new WindVisualization({
          scene: this.scene,
          windSystem: this.windSystem,
          width: 200,
          depth: 200,
          particleCount: 200, // More particles for better effect
          layerHeight: GAME_CONSTANTS.LAYER_HEIGHT,
          center: new THREE.Vector3(50, 0, 0),
        });

        // Containers for game objects
        this.track = null;
        this.route = null;
        this.gameObjects = [];

        // Game state
        this.state = 'playing'; // Possible states: 'init', 'playing', 'paused', 'win', 'lose'
        this.score = 0;

        this.eventEmitter.on('remove', ({ object }) => {
          this.removeGameObject(object);
        });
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
      if (!(gameObject instanceof GameObject)) {
        console.error('Adding non GameObject to game:', gameObject);
        return;
      }
      gameObject.setEventEmitter(this.eventEmitter);
      this.gameObjects.push(gameObject);
  
      if (gameObject.object) {

        this.scene.add(gameObject.object);
      }
  
      if (gameObject.onCollision) {
        this.eventEmitter.on('collision', (data) => {
          if (data.target === gameObject) {
            gameObject.onCollision(data.source);
          }
        });
      }
  
      if (gameObject.isPlayer) {
        gameObject.setInputManager(this.inputManager);
        gameObject.windSystem = this.windSystem;
      }
    }


    /**
     * Removes a game object from the game and scene.
     * @param {GameObject} gameObject - The game object to remove.
     */
    removeGameObject(gameObject) {
      if (!(gameObject instanceof GameObject))  {
        console.error("Trying to remove non gameObject");
      }
      if (gameObject.object) {
        this.scene.remove(gameObject.object);
      }
      this.gameObjects = this.gameObjects.filter((obj) => obj !== gameObject);
      console.log('Game object removed:', gameObject);
    }

  

    /**
     * Checks for collisions between game objects.
     */
    checkCollisions() {
      for (let i = 0; i < this.gameObjects.length; i++) {
        for (let j = i + 1; j < this.gameObjects.length; j++) {
          const objA = this.gameObjects[i];
          const objB = this.gameObjects[j];

          if (objA.isNear(objB.object.position)) {
            objA.onCollision(objB);
            objB.onCollision(objA);
          }
        }
      }
    }

    /**
     * Corrects the player's position if they drift too far from the track center.
     * @param {MyBalloon} playerBalloon - The player's balloon.
     * @param {MyTrack} track - The track object.
     * @param {number} maxDistance - The maximum allowed perpendicular distance from the track center.
     */
    correctPlayerPosition(playerBalloon, track, maxDistance) {
      if (!track || !playerBalloon) return;
  
      const balloonPosition = playerBalloon.object.position;
  
      const horizontalBalloonPosition = balloonPosition.clone();
      horizontalBalloonPosition.y = 0; // Ignore vertical differences
  
      const closestPoint = track.getClosestPoint(horizontalBalloonPosition, this.scene);
  
      const horizontalDistance = horizontalBalloonPosition.distanceTo(closestPoint);
  
      // If the balloon is too far, move it back toward the track center
      if (horizontalDistance > maxDistance) {
        console.log(horizontalDistance);
        playerBalloon.object.position.set(closestPoint.x, 0, closestPoint.z);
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

        this.windVisualization.update(delta);
        // Handle interactions
        this.checkCollisions();

        const playerBalloon = this.gameObjects.find((obj) => obj.isPlayer);
        const maxDistance = GAME_CONSTANTS.TRACK_WIDTH * 1.5;
        this.correctPlayerPosition(playerBalloon, this.track, maxDistance);    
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
