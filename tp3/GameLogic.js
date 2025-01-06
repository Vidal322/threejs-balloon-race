import * as THREE from 'three';
import { InputManager } from './InputManager.js';
import { GameObject } from './GameObject.js';
import { MyBalloon } from './gameElements/MyBalloon.js';
import { MyPowerUp } from './gameElements/MyPowerUp.js';
import { MyObstacle } from './gameElements/MyObstacle.js';
import { EventEmitter } from './EventEmitter.js';
import { WindSystem } from './WindSystem.js';
import { WindVisualization } from './WindVisualization.js';
import { GAME_CONSTANTS } from './Constants.js';
import { GameMenu } from './screens/GameMenu.js';
import { MyOutdoorDisplay } from './gameElements/MyOutdoorDisplay.js';
import { TextDisplay } from './TextDisplay.js';
import { SpritesheetFont } from './assets/fonts/SpritesheetFont.js';
import { GameOptions } from './screens/GameOptions.js';
import { BasReliefDisplay } from './BasReliefDisplay.js';
import { FinalResults } from './screens/FinalResults.js';

class GameLogic {
    /**
     * Constructs the game logic
     * @param {THREE.Scene} scene - The THREE.js scene to which objects will be added
     */
    constructor(scene) {
        this.scene = scene;
        this.inputManager = new InputManager();
        this.eventEmitter = new EventEmitter();

        // Initialize the menu
        this.menu = new GameMenu();
        this.menu.setupListeners(
            () => this.showGameOptions(),
            () => this.quitGame()
        );

        // Initialize the name input menu
        this.gameOptions = new GameOptions();
        this.gameOptions.setOnBackToMenu(() => {
            this.gameOptions.hide();
            this.menu.show();
        });

        this.gameOptions.setOnStartGame((playerName) => {
            this.playerName = playerName;
            this.startGame();
        });

        // Show the menu initially
        this.menu.show();

        this.windSystem = new WindSystem(GAME_CONSTANTS.WIND_SPEED);
        this.windVisualization = new WindVisualization({
            scene: this.scene,
            windSystem: this.windSystem,
            width: 200,
            depth: 200,
            particleCount: 100,
            layerHeight: GAME_CONSTANTS.LAYER_HEIGHT,
            center: new THREE.Vector3(50, 0, 0),
        });

        this.textDisplay = new TextDisplay(this.createFont()); // Create a text renderer

        this.outdoorDisplay = new MyOutdoorDisplay(this.scene, this.textDisplay);
        this.addOutdoorDisplay();

        this.displayInfo = false; // Flag to display game info on the outdoor display
    
        // Containers for game objects
        this.track = null;
        this.route = null;
        this.gameObjects = [];
        this.balloons = [];
        this.playerTexture = null;
        this.opponentTexture = null;

        // Game state
        this.state = 'initial'; // Default state is menu
        this.score = 0;

        this.passed25 = false; // Track if 25% of the lap is completed
        this.passed50 = false; // Track if 50% of the lap is completed
        this.passed75 = false; // Track if 75% of the lap is completed

        this.opponentPassed25 = false; // Track if 25% of the lap is completed
        this.opponentPassed50 = false; // Track if 50% of the lap is completed
        this.opponentPassed75 = false; // Track if 75% of the lap is completed

        this.lapCount = 0; // Track the number of laps completed
        this.opponentLapCount = 0; // Track the number of laps completed by the opponent

        this.numberOfLaps = 1; // Number of laps to complete the game

        this.elapsedTime = null; // Formated elapsed time
        this.setUpSpawner = true; // Flag to spawn power-ups

        this.basReliefDisplay = new BasReliefDisplay(
          this.scene,
          './assets/images/rgb_image.jpg', 
          './assets/images/lgray_image.jpg',
          new THREE.Vector3(-102, 17.5, -150.5),
          3
        );

        this.eventEmitter.on('remove', ({ object }) => {
            this.removeGameObject(object);
        });

        this.eventEmitter.on('reset-player', ({ balloon }) => {
            this.resetPlayerPosition(balloon, this.track, this.scene);
        });

        window.addEventListener('keydown', (event) => this.handleKeyDown(event));
    }

    /**
     * Callback to show the name input screen before starting the game.
     */
    showGameOptions() {
      this.menu.hide();
      this.gameOptions.show();
    } 

    /**
     * Callback to start the game.
     */
    startGame() {
        this.menu.hide();
        this.state = 'start'; // Change state to start
        console.log(`Game started!`);
    }

    restartGame() {
      this.state = 'restart'; // Change state to restart
      console.log(`Game restarted!`);
    }

    /**
     * Callback to show instructions.
     */
    showInstructions() {
        alert('Use arrow keys to move and collect power-ups!');
    }

    /**
     * Callback to quit the game.
     */
    quitGame() {
        alert('Thank you for playing!');
        this.menu.hide();
        this.state = 'quit'; // Add a quit state if needed
        console.log('Game quit.');
    }

    /**
     * Creates a font object for the spritesheet text renderer.
     */
    createFont() {
      const textureLoader = new THREE.TextureLoader();
      const spritesheetTexture = textureLoader.load('assets/fonts/ss.jpg');
      spritesheetTexture.magFilter = THREE.NearestFilter;
      spritesheetTexture.minFilter = THREE.NearestFilter;

      return new SpritesheetFont(spritesheetTexture, 16, 16, 16, 6);
    }

    addOutdoorDisplay() {
        this.scene.add(this.outdoorDisplay.object);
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
          console.error('Invalid game object:', gameObject);
          return;
      }

      if (gameObject instanceof MyBalloon) {
          this.balloons.push(gameObject);
          console.log('Added balloon:', gameObject);
      }

      gameObject.setEventEmitter(this.eventEmitter);
      this.gameObjects.push(gameObject);

      if (gameObject.object) {
          this.scene.add(gameObject.object);
      }

      if (gameObject.isPlayer) {
          gameObject.setInputManager(this.inputManager);
          gameObject.windSystem = this.windSystem;
      }
  }

  removeGameObject(gameObject) {
      if (!(gameObject instanceof GameObject)) {
          console.error('Attempting to remove non-game object');
          return;
      }

      if (gameObject.object) {
          this.scene.remove(gameObject.object);
      }

      this.gameObjects = this.gameObjects.filter(obj => obj !== gameObject);

      if (gameObject instanceof MyBalloon) {
          this.balloons = this.balloons.filter(balloon => balloon !== gameObject);
      }
  }

  /**
   * Updates the number of laps required to complete the game.
   * @param {number} laps - The new number of laps.
   */
  setNumberOfLaps(laps) {
    if (typeof laps !== 'number' || laps <= 0) {
        console.error('Invalid number of laps. It must be a positive number.');
        return;
    }
    this.numberOfLaps = laps;
    console.log(`Number of laps updated to: ${this.numberOfLaps}`);
  }

  setDisplayInfo(displayInfo) {
    this.displayInfo = displayInfo;
    console.log(`Display info set to: ${this.displayInfo}`);
  }


  showGameOptionsWithTextures(playerTexture, opponentTexture) {
    this.gameOptions = new GameOptions({
        playerTexture,
        opponentTexture,
    });
    this.playerTexture = playerTexture;
    this.opponentTexture = opponentTexture;
    this.gameOptions.setOnStartGame((playerName) => {
      this.playerName = playerName;
      this.startGame();
    });

    this.gameOptions.show();
  }


  setGameState(newState) {
      this.state = newState;

      for (const balloon of this.balloons) {
          if (balloon.setGameState) {
              balloon.setGameState(newState);
          } else {
              console.error('Erro: o balão não possui o método setGameState.', balloon);
              // console.log('Updated balloon state:', balloon);
          }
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
    }

      /**
     * Composes and updates the text to be displayed on the outdoor display.
     * This will include elapsed time, lap count, air layer, vouchers, and game status.
     */
      updateOutdoorDisplay(playerBalloon) {
        // Calculate elapsed time
        const currentTime = performance.now();
        const elapsedTime = currentTime - this.startTime; // Elapsed time in milliseconds
        const minutes = Math.floor(elapsedTime / 60000); // Convert to minutes
        const seconds = Math.floor((elapsedTime % 60000) / 1000); // Convert to seconds
        const formattedTime = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
        this.elapsedTime = formattedTime;

        // Number of laps completed
        const lapCount = this.lapCount;

        // Air layer (current layer of the balloon)
        const airLayer = playerBalloon ? playerBalloon.currentLayer + 1 : 0; // Adding 1 for 1-based indexing

        // Available vouchers (from power-ups or obstacles)
        const availableVouchers = playerBalloon ? playerBalloon.powerupsCollected : 0;

        // Game status (running or paused)
        const gameStatus = this.state === 'playing' ? 'running' : this.state.charAt(0).toUpperCase() + this.state.slice(1); // Capitalize state

        // Compose the text to be displayed
        const displayText = 
        `time:${formattedTime}\n` +
        `laps:${lapCount}\n` +
        `layer:${airLayer}\n` +
        `shields:${availableVouchers}\n` +
        `status:${gameStatus}`;

        // Send the composed text to the outdoor display
        if (this.displayInfo) {
          this.outdoorDisplay.updateText(displayText);
        }
    }


    /**
    * Spawns a power-up at a random position on the track.
    */
    spawnPowerUp() {
      if (this.state !== 'playing') {
          console.log('Cannot spawn power-up. Game is not running.'); 
          return;
      }
      if (!this.track || !this.track.curve) {
          console.error('Track or curve is not defined. Cannot spawn power-up.');
          return;
      }

      const t = Math.random();

      // Get the position on the curve for the given `t`
      const powerUpPosition = this.track.curve.getPointAt(t);
      const yOffset = Math.max(10,(Math.random() * (GAME_CONSTANTS.BALLOON_Y_LIMIT)));
      powerUpPosition.y = yOffset;
      // Create a new power-up at the computed position

      const powerUp = new MyPowerUp({ //TODO: Have subclasses of powerups
          position: powerUpPosition,
          size: 2.5, 
          type: 'sphere',
          color: 0x00ff00,
          glow: true,
      });

      // Add the power-up to the game
      this.addGameObject(powerUp);


      // Set a timeout to remove the power-up after a certain duration
      const powerUpLifetime = GAME_CONSTANTS.POWERUP_LIFETIME * 1000; 
      setTimeout(() => {
          if (!powerUp.collected) {
              this.eventEmitter.emit('remove', { object: powerUp });
          }
      }, powerUpLifetime);
    }
    
    /**
     * Sets up a timer to spawn power-ups periodically.
     */
    setupPowerUpSpawner() {
      if (this.setUpSpawner === false) {
          return;
      }
      this.setUpSpawner = false;
      setInterval(() => {
          this.spawnPowerUp();
      }, GAME_CONSTANTS.POWERUP_RATE * 1000);
    }


    /**
     * Spawns an obstacle at a random position on the track with some sideways and vertical randomness.
     */
    spawnObstacle() {
      if (!this.track || !this.track.curve) {
        console.error('Track or curve is not defined. Cannot spawn obstacle.');
        return;
      }
      // Get a random parameter `t` along the track curve (0 to 1)
      const t = Math.min(Math.max(0.1, Math.random()), 0.9);
    
      // Get the position on the curve for the given `t`
      const trackPosition = this.track.curve.getPointAt(t);
    
      const tangent = this.track.curve.getTangentAt(t).normalize();
    
      // Calculate the perpendicular vector
      const perpendicular = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    
      // Add randomness to the position
      const yOffset = Math.max(10, Math.random() * (GAME_CONSTANTS.BALLOON_Y_LIMIT)); 
      const sidewaysOffset = (Math.random() - 0.5) * GAME_CONSTANTS.TRACK_WIDTH;
    
      const obstaclePosition = trackPosition.clone();
      obstaclePosition.y = yOffset;
      obstaclePosition.add(perpendicular.multiplyScalar(sidewaysOffset)); // Offset sideways
    
      // Randomize the type of the obstacle
      const obstacleType = Math.random() < 0.5 ? 'rock' : 'cloud';
    
      // Create a new obstacle at the computed position
      const obstacle = new MyObstacle({
        position: obstaclePosition,
        size: 3.3,
        type: obstacleType, // Use the randomized type
        color: obstacleType === 'rock' ? 0x808080 : 0xffffff, 
      });
    
      // Add the obstacle to the game
      this.addGameObject(obstacle);


    }
    
    /**
    * Spawns obstacles
    */
    spawnObstacles() {
      const n = GAME_CONSTANTS.NR_OBSTACLES;
      for (let i = 0; i < n; i++) {
        this.spawnObstacle();
      }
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
        playerBalloon.object.position.set(closestPoint.x, 0, closestPoint.z);
      }
  }

  /**
   * Resets the player's position on the track, to the closest point on the track.
   * @param {MyBalloon} playerBalloon - The player's balloon.
   * @param {MyTrack} track - The track object.
   * @param {THREE.Scene} scene - The scene.
   */
  resetPlayerPosition(playerBalloon, track, scene) {
    if (!track || !playerBalloon) return;
    const closestPoint = track.getClosestPoint(playerBalloon.object.position, scene);
    playerBalloon.object.position.set(closestPoint.x, 0, closestPoint.z);
    }

    checkGameOver() {
      if (this.lapCount >= this.numberOfLaps) {
          this.finalResults('win');
      } 
      else if (this.opponentLapCount >= this.numberOfLaps) {
          this.finalResults('lose');
      }
    }


  /**
   *  Updates the game info display with the player's current layer and amount of power-ups collected.
   * @param {*} playerBalloon 
   */
  updateGameInfo(playerBalloon) {
    const gameInfoDiv = document.getElementById('game-info');
    if (gameInfoDiv) {
        const currentLayer = playerBalloon.currentLayer + 1; // Adjust for 1-based indexing
        const powerupsCollected = playerBalloon.powerupsCollected;

        gameInfoDiv.innerHTML = `
            <p>Current Layer: ${currentLayer}</p>
            <p>Shields: ${powerupsCollected}</p>
        `;

        gameInfoDiv.style.backgroundColor = 'black';
        gameInfoDiv.style.opacity = 0.25;
        gameInfoDiv.style.color = 'white';
        gameInfoDiv.style.padding = '10px 20px';
        gameInfoDiv.style.borderRadius = '0px';
        gameInfoDiv.style.fontSize = '14px';
        gameInfoDiv.style.lineHeight = '1';
        gameInfoDiv.style.fontFamily = 'Arial, sans-serif';
        gameInfoDiv.style.top = '10px';
        gameInfoDiv.style.left = '10px'; 
    }
}



    /**
     * Calculates the percentage of the track the balloon is currently at.
     * @param {MyBalloon} playerBalloon - The player's balloon.
     * @returns {number} - The percentage of the track (0 to 100).
     */
    calculateTrackProgress(playerBalloon) {
      if (!this.track || !this.track.curve || !playerBalloon) {
          console.error('Track or player balloon is not defined.');
          return 0;
      }
  
      const balloonPosition = playerBalloon.object.position;
  
      // Get points along the track curve
      const points = this.track.curve.getSpacedPoints(100); // Break the curve into 100 segments
  
      // Find the closest segment on the curve to the balloon
      let closestSegmentIndex = 0;
      let closestDistance = Infinity;
      for (let i = 0; i < points.length; i++) {
          const distance = balloonPosition.distanceTo(points[i]);
          if (distance < closestDistance) {
              closestDistance = distance;
              closestSegmentIndex = i;
          }
      }
  
      // Accumulate distances up to the closest segment
      let accumulatedDistance = 0;
      for (let i = 1; i <= closestSegmentIndex; i++) {
          accumulatedDistance += points[i - 1].distanceTo(points[i]);
      }
  
      // Calculate total track length 
      let totalTrackLength = 0;
      for (let i = 1; i < points.length; i++) {
          totalTrackLength += points[i - 1].distanceTo(points[i]);
      }

      // Convert accumulated distance to percentage
      const trackPercentage = accumulatedDistance / totalTrackLength;
      return trackPercentage;
  }


  /**
   * Checks if the player has completed a lap.
   * @param {MyBalloon} playerBalloon - The player's balloon.
   */
  checkLapCompletion(playerBalloon) {
      if (!this.track || !playerBalloon) {
          console.error('Track or player balloon is not defined.');
          return;
      }

      const trackProgress = this.calculateTrackProgress(playerBalloon);

      // Check thresholds sequentially for lap validation
      if (this.checkThresholdPassed(trackProgress, 0.25)) {
          this.passed25 = true; // Passed 25% of the track
          console.log('Passed 25%');
        }
      if (this.passed25 && this.checkThresholdPassed(trackProgress, 0.50)) {
          this.passed50 = true; // Passed 50% of the track
          console.log('Passed 50%');
      }
      if (this.passed50 && this.checkThresholdPassed(trackProgress, 0.75)) {
          this.passed75 = true; // Passed 75% of the track
          console.log('Passed 75%');
      }

      // Lap completed if all thresholds were passed in sequence
      if (this.passed25 && this.passed50 && this.passed75 && trackProgress < 0.25) {
          this.lapCount++; // Increment lap count
          this.passed25 = this.passed50 = this.passed75 = false; // Reset thresholds for the next lap
          console.log(`Lap completed! Total laps: ${this.lapCount}`);
      }
  }

    /**
   * Checks if the opponent has completed a lap.
   * @param {MyBalloon} opponentBalloon - The opponent's balloon.
   */
    checkOpponentLapCompletion(opponentBalloon) {
      if (!this.track || !opponentBalloon) {
          console.error('Track or opponent balloon is not defined.');
          return;
      }
  
      const trackProgress = this.calculateTrackProgress(opponentBalloon);
  
      // Check thresholds sequentially for lap validation
      if (!this.opponentPassed25 && this.checkThresholdPassed(trackProgress, 0.25)) {
          this.opponentPassed25 = true; // Passed 25% of the track
          console.log('Opponent passed 25%');
      }
      if (this.opponentPassed25 && !this.opponentPassed50 && this.checkThresholdPassed(trackProgress, 0.50)) {
          this.opponentPassed50 = true; // Passed 50% of the track
          console.log('Opponent passed 50%');
      }
      if (this.opponentPassed50 && !this.opponentPassed75 && this.checkThresholdPassed(trackProgress, 0.75)) {
          this.opponentPassed75 = true; // Passed 75% of the track
          console.log('Opponent passed 75%');
      }
  
      // Lap completed if all thresholds were passed in sequence
      if (this.opponentPassed25 && this.opponentPassed50 && this.opponentPassed75 && trackProgress < 0.25) {
          this.opponentLapCount++; // Increment lap count
          this.opponentPassed25 = this.opponentPassed50 = this.opponentPassed75 = false; // Reset thresholds for the next lap
          console.log(`Opponent completed a lap! Total laps: ${this.opponentLapCount}`);
      }
  }
  

  /**
   * Checks if the player has passed a specific track progress threshold.
   * @param {number} trackProgress - The player's current track progress (0 to 1).
   * @param {number} threshold - The track progress threshold (e.g., 0.25 for 25%).
   * @param {number} tolerance - The allowable margin for passing the threshold (default 0.05).
   * @returns {boolean} - True if the threshold was passed.
   */
  checkThresholdPassed(trackProgress, threshold, tolerance = 0.03) {
      return Math.abs(trackProgress - threshold) <= tolerance;
  }
  /**
   * Returns a catmullcurve with the controls points' y values changed to a range from 10 to 50
   * @param {} track 
   */

  changeRoutePointsY(curve) {
    const newCurve = curve.clone();

    const points = newCurve.points;

    for (let i = 1; i < points.length; i++) {
        points[i].y = Math.random() * 40 + 14.6;
    }
      points[0].y = 4.6;
    return newCurve;

  }

    /**
     * Updates the game logic
     * @param {number} delta - Time elapsed since the last frame (in seconds)
     */
    update(delta) {
      if (this.state === 'initial') {
          this.setGameState('initial');
          // Pause updates when in menu
          return;
      }

      if (this.state === 'start') {
          this.start();
          this.setGameState('playing');
      }

      if (this.state === 'restart') {
        this.restart();
        this.setGameState('playing');
      }

      if (this.state === 'playing') {
          for (const gameObject of this.gameObjects) {
              gameObject.update(delta);
          }
          

          this.basReliefDisplay.update();

          this.windVisualization.update(delta);
          this.checkCollisions();

          const playerBalloon = this.gameObjects.find((obj) => obj.isPlayer);

          if (playerBalloon) {
              // Update game info display
              // Track lap progress
              this.checkLapCompletion(playerBalloon);
              this.updateGameInfo(playerBalloon);
              const maxDistance = GAME_CONSTANTS.TRACK_WIDTH * 1.5;
              this.correctPlayerPosition(playerBalloon, this.track, maxDistance);
          }

          const opponentBalloon = this.gameObjects.find((obj) => !obj.isPlayer);

          if (opponentBalloon) {
            // Track opponent's lap progress
            this.checkOpponentLapCompletion(opponentBalloon);
          }

          this.updateOutdoorDisplay(playerBalloon);

          this.checkGameOver();
      }
  }

        restart() {
          console.log('Restarting game...');
          
          this.score = 0;
          this.lapCount = 0;
          this.opponentLapCount = 0;

          this.passed25 = false;
          this.passed50 = false;
          this.passed75 = false;

          this.opponentPassed25 = false;
          this.opponentPassed50 = false;
          this.opponentPassed75 = false;

          this.elapsedTime = null;
          this.startTime = performance.now(); // Restart the timer

          // Remove all non-balloon game objects
          this.gameObjects = this.gameObjects.filter(gameObject => {
              if (gameObject instanceof MyBalloon) {
                  return true; // Keep balloons in the game
              } else {
                  this.removeGameObject(gameObject); // Remove other objects
                  return false;
              }
          });

          // Reinitialize track, obstacles, and power-ups
          if (this.track) {
              this.spawnObstacles();
          }
          this.setupPowerUpSpawner();

          console.log('Game restarted!');
      }

      resetGame() {
        console.log('Resetting game...');

        // Reset game state
        this.state = 'initial';
        this.score = 0;
        this.lapCount = 0;
        this.opponentLapCount = 0;

        this.passed25 = false;
        this.passed50 = false;
        this.passed75 = false;

        this.opponentPassed25 = false;
        this.opponentPassed50 = false;
        this.opponentPassed75 = false;

        this.elapsedTime = null;

        // Remove all game objects
        for (const gameObject of this.gameObjects) {
            this.removeGameObject(gameObject);
        }

        this.playerTexture = null;
        this.opponentTexture = null;

        const playerBalloon = this.resetPlayer();
        this.addGameObject(playerBalloon);

        const opponentBalloon = this.resetOpponent();
        this.addGameObject(opponentBalloon);

        // Initialize the menu
        this.menu = new GameMenu();
        this.menu.setupListeners(
            () => this.showGameOptions(),
            () => this.quitGame()
        );

        // Initialize the name input menu
        this.gameOptions = new GameOptions();
        this.gameOptions.setOnBackToMenu(() => {
            this.gameOptions.hide();
            this.menu.show();
        });

        this.gameOptions.setOnStartGame((playerName) => {
            this.playerName = playerName;
            this.startGame();
        });

        // Show the menu initially
        this.menu.show();

        console.log('Game reset and back to menu.');
      }

          /**
       * Resets the player's balloon (isPlayer = true).
       * @returns {MyBalloon} - A new balloon instance for the player.
       */
      resetPlayer() {
        return new MyBalloon({
            startPosition: 'positionA',
            isPlayer: true,
        });
      }

      /**
      * Resets the opponent's balloon (isPlayer = false).
      * @returns {MyBalloon} - A new balloon instance for the opponent.
      */
      resetOpponent() {
        return new MyBalloon({
            startPosition: 'positionB',
            isPlayer: false,
        });
      }

      handleKeyDown(event) {
        if (event.code === 'Space') {
            this.togglePause();
        }
      }
      
      togglePause() {
          if (this.state === 'playing') {
              this.pause();
          } else if (this.state === 'paused') {
              this.state = 'playing';
              console.log('Game resumed.');
          }
      }
            /**
       * Starts the game
       */
      start() {
        // Start spawning power-ups periodically

        if (!this.track) {
          return;
        }

        this.startTime = performance.now();
        this.setupPowerUpSpawner();
        this.spawnObstacles();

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
     * Ends the game
     */
    finalResults(result) {
      this.state = 'finalResults';
  
      // Declare winnerTime, playerBalloon, and opponentBalloon
      const winnerTime = this.elapsedTime; // Use this.elapsedTime to get the elapsed time
      console.log('Winner time:', winnerTime);
  
      const playerBalloon = this.playerTexture; // Use the player texture for the player's balloon
      console.log('Player balloon:', playerBalloon);
  
      const opponentBalloon = this.opponentTexture; // Use the opponent texture for the opponent's balloon
      console.log('Opponent balloon:', opponentBalloon);
  
      let winner;
      let loser;
  
      if (result === 'win') {
          winner = this.playerName; // Player wins
          loser = 'Opponent';
          console.log('Winner:', winner);
          console.log('Loser:', loser);
          console.log('You win! Final score:', this.score);
      }
  
      if (result === 'lose') {
          winner = 'Opponent'; // Opponent wins
          loser = this.playerName;
          console.log('Winner:', winner);
          console.log('Loser:', loser);
          console.log('You lose.');
      }

      this.showFinalResults(winner, loser, winnerTime, playerBalloon, opponentBalloon);
  }  
  showFinalResults(winner, loser, winnerTime, playerBalloon, opponentBalloon) {
    console.log("Showing final results with data:", { winner, loser, winnerTime, playerBalloon, opponentBalloon });
    const finalResults = new FinalResults({
        winner: winner,
        loser: loser,
        winnerTime: winnerTime,
        playerBalloon: playerBalloon,
        opponentBalloon: opponentBalloon,
    });

    // Passa a função de callback para reiniciar o jogo
    finalResults.setupListeners(() => {
        this.restartGame(); // Reinicia o jogo
    });

    finalResults.setupBackToMenuListener(() => {
      this.resetGame(); // Volta ao menu inicial
    });

    finalResults.show();
  }
}

export { GameLogic };
