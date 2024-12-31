import * as THREE from 'three';
import  { InputManager } from './InputManager.js';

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
        this.obstacles = [];
        this.powerUps = [];
        this.balloons = [];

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
        track.addToScene(this.scene);
    }

    /**
     * Adds a route to the game
     * @param {MyRoute} route - The route to add
     */
    setRoute(route) {

        this.route = route;
        route.addToScene(this.scene);
    }

    /**
     * Adds an obstacle to the game
     * @param {MyObstacle} obstacle - The obstacle to add
     */
    addObstacle(obstacle) {
        this.obstacles.push(obstacle);
        obstacle.addToScene(this.scene);
    }

    /**
     * Adds a power-up to the game
     * @param {MyPowerUp} powerUp - The power-up to add
     */
    addPowerUp(powerUp) {
        this.powerUps.push(powerUp);
        powerUp.addToScene(this.scene);
    }

    /**
     * Adds a balloon to the game
     * @param {MyBalloon} balloon - The balloon to add
     */
    addBalloon(balloon) {
      if(balloon.isPlayer) {
        balloon.setInputManager(this.inputManager);
      }
      this.balloons.push(balloon);

        balloon.addToScene(this.scene);
    }

    /**
     * Updates the game logic
     * @param {number} delta - Time elapsed since the last frame (in seconds)
     */
    update(delta) {
        if (this.state !== 'playing') return;

        // Update balloons
        for (const balloon of this.balloons) {
          balloon.update(delta);
        }

        // Update power-ups (e.g., animations)
        for (const powerUp of this.powerUps) {
          powerUp.update(delta);
        }

        // Handle interactions
        this.checkCollisions();
    }

    /**
     * Checks for collisions or interactions
     */
    checkCollisions() {
        for (const balloon of this.balloons) {
          // Check collisions with power-ups
          for (let i = 0; i < this.powerUps.length; i++) {
            const powerUp = this.powerUps[i];
            if (balloon.isNear(powerUp.object.position)) {
              // Collect the power-up
              powerUp.collect(this.scene);
              this.powerUps.splice(i, 1); // Remove from the list
              this.score += 10; // TODO: Add bonus for now Increasing score
              console.log('Power-up collected! Score:', this.score);
            }
          }

          // Check collisions with obstacles
          for (const obstacle of this.obstacles) {
            if (balloon.isNear(obstacle.object.position)) {
              console.log('Collision with obstacle! Balloon hit.');
              this.state = 'lose'; // TODO: penalty for now Ending the game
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
