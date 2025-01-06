import * as THREE from 'three';
import { MyTrack } from './gameElements/MyTrack.js';
import { MyRoute } from './gameElements/MyRoute.js';
import { MyObstacle } from './gameElements/MyObstacle.js';
import { MyPowerUp } from './gameElements/MyPowerUp.js';
import { MyBalloon } from './gameElements/MyBalloon.js';

/**
 * Class responsible for reading and interpreting node data to add elements to the game logic.
 */
class MyReader {
  /**
   * Constructs the reader
   * @param {object} gameLogic - The game logic instance where objects will be added
   */
  constructor(gameLogic) {
    this.gameLogic = gameLogic; // Reference to the game logic system
  }

  /**
   * Interprets node data and adds objects to the game logic
   * @param {object} nodeData - Data describing the object
   */
  interpretNode(nodeData) {
    if (!nodeData || !nodeData.type) {
      console.error('Invalid nodeData: Missing type.');
      return;
    }

    switch (nodeData.type) {
      case 'track':
        this.setTrack(nodeData);
        break;

      case 'route':
        this.addRoute(nodeData);
        break;

      case 'obstacle':
        this.addObstacle(nodeData);
        break;

      case 'powerup':
        this.addPowerUp(nodeData);
        break;

      case 'balloon':
        this.addBalloon(nodeData);
        break;

      default:
        console.warn(`Unknown type: ${nodeData.type}`);
    }
  }

  /**
   * Adds a balloon to the game logic and manager.
   * @param {object} nodeData - Data for the balloon.
   */
  addBalloon(nodeData) {
    const balloon = new MyBalloon({
      startPosition: nodeData.startPosition || 'positionA',
      position: new THREE.Vector3(
        nodeData.position.x,
        nodeData.position.y,
        nodeData.position.z
      ),
      size: nodeData.size || 1,
      texture: nodeData.texture || './assets/textures/balloon.png',
      isPlayer: nodeData.isPlayer || false,
    });
  
    if (!nodeData.isPlayer) {
      balloon.curve = this.gameLogic.changeRoutePointsY(
        this.gameLogic.track.curve
      );
    }
  
    this.gameLogic.addGameObject(balloon);
  
    console.log(
      `Added ${nodeData.isPlayer ? 'player' : 'opponent'} balloon.`
    );
  }

  /**
   * Updates a balloon, removing the existing one and adding a new one if necessary.
   * @param {object} config - Configuration of the balloon
   */
  updateBalloon(config) {

    console.log('config', config);
    
    if (this.gameLogic.state === 'initial') {
      // Find the balloon in gameObjects
      const existingBalloon = this.gameLogic.gameObjects.find(
        (obj) =>
          obj instanceof MyBalloon &&
          obj.isPlayer === !!config.isPlayer // Match based on isPlayer flag
      );

      if (existingBalloon) {
        // Remove the existing balloon from the game logic
        this.gameLogic.removeGameObject(existingBalloon);
        console.log(
          `Removed existing ${config.isPlayer ? 'player' : 'opponent'} balloon.`
        );
      }

      // Create the new balloon with the provided or default configuration
      const newBalloon = new MyBalloon({
        startPosition:
          config.startPosition || existingBalloon?.startPosition || 'positionA',
        position:
          config.position ||
          existingBalloon?.object?.position?.clone() ||
          new THREE.Vector3(0, 0, 0),
        size: config.size || existingBalloon?.size || 1,
        texture:
          config.texture ||
          existingBalloon?.texture ||
          './assets/textures/balloon.png',
        isPlayer: !!config.isPlayer,
        speed: config.speed || existingBalloon?.speed || 0,
      });

      if (!config.isPlayer) {
        newBalloon.curve = this.gameLogic.changeRoutePointsY(
          this.gameLogic.track.curve
        );
      }

      // Add the new balloon to the game logic
      this.gameLogic.addGameObject(newBalloon);
      console.log(
        `Updated ${
          config.isPlayer ? 'player' : 'opponent'
        } balloon with new data.`
      );
    } else {
      console.warn(
        'Cannot update balloon: game is not in the "initial" state.'
      );
    }
  }

  /**
   * Updates the opponent balloon's velocity.
   * This method ensures the new velocity is applied if the game is 
   * in the initial state.
   *
   * @param {number} velocity - The new velocity for the opponent balloon.
   */
  changeOpponentVelocity(velocity) {
    // Update the opponent balloon's velocity using the updateBalloon method
    this.updateBalloon({
        speed: velocity,
    });

    console.log("Reader updated with selected velocity:", velocity);
  }


  /**
   * Sets the track in the game logic.
   * @param {object} nodeData - Data for the track.
   */
  setTrack(nodeData) {
    const controlPoints = nodeData.controlPoints.map(
      (p) => new THREE.Vector3(p.x, p.y, p.z)
    );

    const track = new MyTrack(controlPoints, {
      segments: nodeData.segments || 100,
      width: nodeData.width || 1,
      closed: nodeData.closed || false,
      showLine: nodeData.showLine || false,
    });

    this.gameLogic.setTrack(track);
  }

  /**
   * Adds a route to the game logic
   * @param {object} nodeData - Data for the route
   */
  addRoute(nodeData) {
    const keyPoints = nodeData.keyPoints.map(
      (p) => new THREE.Vector3(p.x, p.y, p.z)
    );

    const route = new MyRoute(keyPoints, nodeData.closed || false);

    // Add the route to the game logic
    this.gameLogic.addRoute(route);
  }

  /**
   * Adds an obstacle to the game logic
   * @param {object} nodeData - Data for the obstacle
   */
  addObstacle(nodeData) {
    const obstacle = new MyObstacle({
      position: new THREE.Vector3(
        nodeData.position.x,
        nodeData.position.y,
        nodeData.position.z
      ),
      size: nodeData.size || 1,
      type: nodeData.obstacleType || 'sphere',
      color: nodeData.color || 0xff0000,
    });

    // Add the obstacle to the game logic
    this.gameLogic.addGameObject(obstacle);
  }

  /**
   * Adds a power-up to the game logic
   * @param {object} nodeData - Data for the power-up
   */
  addPowerUp(nodeData) {
    const powerUp = new MyPowerUp({
      position: new THREE.Vector3(
        nodeData.position.x,
        nodeData.position.y,
        nodeData.position.z
      ),
      size: nodeData.size || 1,
      type: nodeData.powerUpType || 'sphere',
      color: nodeData.color || 0x00ff00,
      glow: nodeData.glow || false,
    });

    // Add the power-up to the game logic
    this.gameLogic.addGameObject(powerUp);
  }
}

export { MyReader };
