import * as THREE from 'three';
import { MyTrack } from './MyTrack.js';
import { MyRoute } from './MyRoute.js';
import { MyObstacle } from './MyObstacle.js';
import { MyPowerUp } from './MyPowerUp.js';
import { MyBalloon } from './MyBalloon.js';

class MyReader {
  /**
   * Constructs the reader
   * @param {object} gameLogic - The game logic instance where objects will be added
   */
  constructor(gameLogic) {
    this.gameLogic = gameLogic; // Reference to the game logic system
    this.balloons = {};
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
   * Adiciona um balão à lógica do jogo e ao gerenciador de balões
   * @param {object} nodeData - Dados do balão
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
      texture: nodeData.texture || `./scene/textures/balloon.png`,
      isPlayer: nodeData.isPlayer || false,
    });

    if (!nodeData.isPlayer) {
      balloon.curve = this.gameLogic.changeRoutePointsY(this.gameLogic.track.curve);
    }

    // Adiciona o balão à lógica do jogo
    this.gameLogic.addGameObject(balloon);

    // Atualiza a lista de balões com base no tipo
    const type = nodeData.isPlayer ? 'player' : 'opponent';
    this.balloons[type] = balloon;

    console.log(`Added ${type} balloon.`);
  }

  /**
   * Atualiza um balão, removendo o existente e adicionando um novo
   * @param {object} config - Configuração do balão
   */
  updateBalloon(config) {
    if (this.gameLogic.state === 'initial') {
        const type = config.isPlayer ? 'player' : 'opponent';
        const existingBalloon = this.balloons[type];

        if (existingBalloon) {
            // Remover o balão existente da lógica do jogo
            this.gameLogic.removeGameObject(existingBalloon);
            console.log(`Removed existing ${type} balloon.`);

            // Atualizar o balão no registro
            delete this.balloons[type];
        }

        // Configurar os dados para o novo balão
        const newBalloonData = {
            startPosition: config.startPosition || existingBalloon?.startPosition || 'positionA',
            position: config.position || existingBalloon?.object?.position?.clone() || new THREE.Vector3(0, 0, 0),
            size: config.size || existingBalloon?.size || 1,
            texture: config.texture || existingBalloon?.texture || `./scene/textures/balloon.png`,
            isPlayer: config.isPlayer || false,
        };

        // Adicionar o novo balão
        this.addBalloon(newBalloonData);
        console.log(`Updated ${type} balloon.`);
    } else {
        console.warn('Cannot update balloon: game is not in the "initial" state.');
    }
}

  /**    * Sets the track in the game logic
  * @param {object} nodeData - Data for the track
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
