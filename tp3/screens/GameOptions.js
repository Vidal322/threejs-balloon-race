class GameOptions {
    /**
     * Creates the game options menu.
     * @param {Object} options - Initial options.
     * @param {string} options.playerTexture - Initial texture for the player's balloon.
     * @param {string} options.opponentTexture - Initial texture for the opponent's balloon.
     */
    constructor({ playerTexture = '', opponentTexture = '' } = {}) {
        // Dynamically add a font
        const fontLink = document.createElement('link');
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Raleway:wght@400;600&display=swap';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);

        // Create the main container for game options
        this.optionsContainer = document.createElement('div');
        this.optionsContainer.id = 'game-options-menu';
        this.optionsContainer.style.cssText = `
            display: none;
            flex-direction: column;
            align-items: center;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            font-family: 'Raleway', sans-serif;
            z-index: 10;
        `;

        // Create the main options box
        const optionsBox = document.createElement('div');
        optionsBox.style.cssText = `
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            margin-top: 50px;
            position: relative;
            padding: 20px;
            width: 40%;
            max-width: 550px;
            border-radius: 15px;
            background-image: url('assets/images/button.jpg');
            background-size: cover;
            background-position: center;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.8);
        `;
        this.optionsContainer.appendChild(optionsBox);

        // Create a smaller options box
        const miniOptionsBox = document.createElement('div');
        miniOptionsBox.style.cssText = `
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 20px;
            width: 90%;
            border-radius: 12px;
            background-color: rgb(0, 0, 0);
        `;
        optionsBox.appendChild(miniOptionsBox);

        // Add Back button
        const backButton = document.createElement('button');
        backButton.style.cssText = `
            position: absolute;
            top: 35px;
            left: 45px;
            width: 30px;
            height: 20px;
            cursor: pointer;
            background-color: transparent;
            border: 2px solid white;
            color: white;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        `;

        const arrow = document.createElement('div');
        arrow.innerHTML = '&#8592;'; // Unicode for left arrow
        arrow.style.cssText = `
            font-size: 16px;
            font-weight: 1200;
            text-align: center;
            color: white;
            user-select: none;
        `;
        backButton.appendChild(arrow);

        backButton.addEventListener('mouseover', () => {
            backButton.style.opacity = '0.5';
        });

        backButton.addEventListener('mouseout', () => {
            backButton.style.opacity = '1';
        });

        backButton.addEventListener('click', () => {
            this.hide(); // Hide game options menu
            if (this.onBackToMenu) {
                this.onBackToMenu(); // Call callback if defined
            }
        });

        optionsBox.appendChild(backButton);
        

        // Add a title to the menu
        const title = document.createElement('h1');
        title.innerText = 'GAME OPTIONS';
        title.style.cssText = `
            font-size: 28px;
            font-weight: bold;
            color: white;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
            margin-bottom: 10px;
        `;
        miniOptionsBox.appendChild(title);

        // Add subtitle (the additional phrase)
        const subtitle = document.createElement('p');
        subtitle.innerText = 'Before getting started, please customize your adventure for a unique gaming experience!';
        subtitle.style.cssText = `
            font-size: 14px;
            font-weight: 400;
            color: white;
            margin-bottom: 10px;
            margin-right: 20px;
            margin-left: 20px;
        `;
        miniOptionsBox.appendChild(subtitle);

        // Add a section for player's name input
        const nameBoldText = document.createElement('p');
        nameBoldText.innerHTML = '<b>NAME</b>';
        nameBoldText.style.cssText = `
            font-size: 16px;
            font-weight: 600;
            color: white;
            margin-bottom: 10px;
            align-self: flex-start;
            margin-left: 20px;
        `;
        miniOptionsBox.appendChild(nameBoldText);

        const nameRow = document.createElement('div');
        nameRow.style.cssText = `
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: flex-start;
            width: 100%;
            margin-bottom: 20px;
            flex-wrap: wrap;
        `;

        const nameLabel = document.createElement('label');
        nameLabel.innerText = 'Enter your name:';
        nameLabel.style.cssText = `
            font-size: 16px;
            font-weight: 400;
            color: white;
            margin-right: 20px;
            margin-left: 20px;
            white-space: nowrap;
        `;
        nameRow.appendChild(nameLabel);

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.placeholder = 'Your Name';
        nameInput.style.cssText = `
            padding: 5px;
            font-size: 14px;
            color: white;
            padding-left: 10px;
            margin-left: 20px;
            margin-right: 20px;
            border-radius: 5px;
            border: 2px solid white;
            background-color: rgba(255, 255, 255, 0);
            text-align: left;
            flex-grow: 1;
            box-sizing: border-box;
        `;
        nameRow.appendChild(nameInput);
        miniOptionsBox.appendChild(nameRow);

        // Create balloon options section
        const balloonBoldText = document.createElement('p');
        balloonBoldText.innerHTML = '<b>BALLOON</b>';
        balloonBoldText.style.cssText = `
            font-size: 16px;
            font-weight: 600;
            color: white;
            margin-bottom: 10px;
            align-self: flex-start;
            margin-left: 20px;
        `;
        miniOptionsBox.appendChild(balloonBoldText);

        // Balloon rows for player and opponent
        this.balloonOptionsContainer = document.createElement('div');
        this.balloonOptionsContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 15px;
            width: 100%;
            margin-left: 20px;
            margin-bottom: 20px;
        `;
        this.yourBalloonRow = this.createBalloonRow('Your Balloon', playerTexture);
        this.opponentBalloonRow = this.createBalloonRow("Opponent's Balloon", opponentTexture);
        this.balloonOptionsContainer.appendChild(this.yourBalloonRow);
        this.balloonOptionsContainer.appendChild(this.opponentBalloonRow);
        miniOptionsBox.appendChild(this.balloonOptionsContainer);

        // Add buttons for starting the game
        // Add start game button
        const selectBallonsButton = document.createElement('button');
        selectBallonsButton.innerText = 'Select Balloons';
        selectBallonsButton.style.cssText = `
            padding: 10px 20px;
            font-size: 14px;
            border-radius: 5px;
            border: 2px solid white;
            background-color: transparent;
            color: white;
            cursor: pointer;
            transition: background-color 0.3s;
        `;

        selectBallonsButton.addEventListener('mouseover', () => {
            selectBallonsButton.style.opacity = '0.5';
        });

        selectBallonsButton.addEventListener('mouseout', () => {
            selectBallonsButton.style.opacity = '1';
        });

        selectBallonsButton.addEventListener('click', () => {
            this.hide(); // Hide the options menu

            if (this.onSelectBalloons) {
                console.log('Selecting balloons...');   
                this.onSelectBalloons(); // Trigger callback if defined
            }
        });

        miniOptionsBox.appendChild(selectBallonsButton);


        // Add start game button
        const startButton = document.createElement('button');
        startButton.innerText = 'Start Game';
        startButton.style.cssText = `
            width: 200px;
            height: 70px;
            margin: 25px;
            cursor: pointer;
            background-image: url('assets/images/button.jpg');
            background-size: cover; /* Ensure the image covers the button */
            background-position: center;
            border: none;
            border-radius: 8px;
            text-transform: uppercase;
            font-family: 'Poppins', sans-serif;
            color: white;
            font-size: 16px;
            font-weight: 600;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.8);
            transition: transform 0.2s ease, opacity 0.3s ease;
        `;

        startButton.addEventListener('click', () => {
            const playerName = nameInput.value.trim();

            if (!playerName) {
                alert('Please enter your name.');
                return;
            }

            if (!playerTexture || !opponentTexture) {
                alert('Select both balloon textures to continue.');
                return;
            }


            this.playerName = playerName; // Save the player's name
            console.log('Player Name:', this.playerName);

            this.hide(); // Hide the options screen
            if (this.onStartGame) {
                this.onStartGame(this.playerName); // Call callback if defined
            }
        });

        this.optionsContainer.appendChild(startButton);

        document.body.appendChild(this.optionsContainer);
    }

    /**
     * Creates a row for displaying balloon textures.
     * @param {string} label - The label for the row.
     * @param {string} texture - The initial texture URL.
     * @returns {HTMLElement} The row element.
     */
    createBalloonRow(label, texture) {
        const row = document.createElement('div');
        row.style.cssText = `
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
            width: 100%;
        `;

        const labelText = document.createElement('p');
        labelText.innerText = label;
        labelText.style.cssText = `
            font-size: 14px;
            font-weight: 400;
            color: white;
            margin-left: 10px;
        `;
        row.appendChild(labelText);

        const textureDisplay = document.createElement('div');
        textureDisplay.style.cssText = `
            width: 100px;
            height: 40px;
            background-color: rgba(255, 255, 255, 0.2);
            border: 2px solid white;
            border-radius: 5px;
            margin-right: 30px;
        `;
        if (texture) {
            textureDisplay.style.backgroundImage = `url(${texture})`;
            textureDisplay.style.backgroundSize = 'cover';
            textureDisplay.style.backgroundPosition = 'center';
        }
        row.appendChild(textureDisplay);
        row.textureDisplay = textureDisplay;
        return row;
    }


    /**
     * Shows the game options menu.
     */
    show() {
        this.optionsContainer.style.display = 'flex';
    }

    /**
     * Hides the game options menu.
     */
    hide() {
        this.optionsContainer.style.display = 'none';
    }

    /**
     * Sets the callback for returning to the main menu.
     * @param {Function} callback - The callback function.
     */
    setOnBackToMenu(callback) {
        this.onBackToMenu = callback;
    }

    /**
     * Sets the callback for starting the game.
     * @param {Function} callback - The callback function.
     */
    setOnStartGame(callback) {
        this.onStartGame = callback;
    }

    /**
     * Sets the callback for selecting balloon textures.
     * @param {Function} callback - The callback function.
     */
    setOnSelectBalloons(callback) {
        this.onSelectBalloons = callback;
    }
}

export { GameOptions };
