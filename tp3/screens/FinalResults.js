class FinalResults {
    /**
     * Creates the final results screen for the game.
     * @param {Object} options - Configuration options for the final results screen.
     * @param {string} options.winner - Name of the winner.
     * @param {string} options.loser - Name of the loser.
     * @param {number} options.winnerTime - Time taken by the winner (in seconds).
     * @param {string} options.playerBalloon - URL for the player's balloon texture.
     * @param {string} options.opponentBalloon - URL for the opponent's balloon texture.
     */
    constructor({ winner = '', loser = '', winnerTime = 0, playerBalloon = '', opponentBalloon = '' } = {}) {
        // Dynamically add a font
        const fontLink = document.createElement('link');
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Raleway:wght@400;600&display=swap';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);

        // Create the main container for final results
        this.resultsContainer = document.createElement('div');
        this.resultsContainer.id = 'final-results';
        this.resultsContainer.style.cssText = `
            display: none;
            flex-direction: column;
            align-items: center;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.4);
            font-family: 'Raleway', sans-serif;
            z-index: 10;
        `;

        // Create the main results box
        const resultsBox = document.createElement('div');
        resultsBox.style.cssText = `
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            margin-top: 30px;
            position: relative;
            padding: 20px;
            width: 40%;
            max-width: 450px;
            border-radius: 15px;
            background-image: url('assets/images/button.jpg');
            background-size: cover;
            background-position: center;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.8);
        `;
        this.resultsContainer.appendChild(resultsBox);

        // Create a smaller internal box with a black background
        const miniResultsBox = document.createElement('div');
        miniResultsBox.style.cssText = `
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 20px;
            margin: 0px 20px;
            width: 90%;
            border-radius: 12px;
            background-color: rgb(0, 0, 0); /* Black background */
        `;
        resultsBox.appendChild(miniResultsBox);


        // Add Back button (Arrow to hide menu)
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
            this.hide();
        });

        miniResultsBox.appendChild(backButton);

        // Add title
        const title = document.createElement('h1');
        title.innerText = 'FINAL RESULTS';
        title.style.cssText = `
            font-size: 28px;
            font-weight: bold;
            color: white;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
            margin-bottom: 15px;
        `;
        miniResultsBox.appendChild(title);

        // Add winner details
        const winnerSection = this.createResultSection('Winner', winner);
        miniResultsBox.appendChild(winnerSection);

        // Add loser details
        const loserSection = this.createResultSection('Loser', loser);
        miniResultsBox.appendChild(loserSection);

        // Add winner time
        const timeSection = this.createResultSection('Winner Time', `${winnerTime}`);
        miniResultsBox.appendChild(timeSection);

        // Add balloon textures
        const balloonSection = document.createElement('div');
        balloonSection.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 10px;
            align-items: center;
            margin-top: 20px;
            width: 85%;
        `;
        miniResultsBox.appendChild(balloonSection);

        const balloonBoldText = document.createElement('p');
        balloonBoldText.innerHTML = '<b>BALLOON</b>';
        balloonBoldText.style.cssText = `
            font-size: 16px;
            font-weight: 600;
            color: white;
            margin-bottom: 10px;
            align-self: flex-start;
        `;
        balloonSection.appendChild(balloonBoldText);

        // Add balloon labels and images
        const yourBalloonRow = this.createBalloonRow('Your Balloon', playerBalloon);
        const opponentBalloonRow = this.createBalloonRow("Opponent's Balloon", opponentBalloon);
        balloonSection.appendChild(yourBalloonRow);
        balloonSection.appendChild(opponentBalloonRow);
        
        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 40%;
            max-width: 450px;
            margin-top: 20px;
        `;

        // Back to Menu Button
        const backToMenuButton = document.createElement('button');
        backToMenuButton.innerText = 'Back to Menu';
        backToMenuButton.style.cssText = `
            flex: 1;
            margin-right: 10px;
            height: 70px;
            cursor: pointer;
            background-image: url('assets/images/button.jpg');
            background-size: cover;
            background-position: center;
            border: none;
            border-radius: 8px;
            text-transform: uppercase;
            font-family: 'Poppins', sans-serif;
            color: white;
            font-size: 16px;
            font-weight: 600;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.8);
            transition: transform 0.2s ease;
        `;

        backToMenuButton.addEventListener('click', () => {
            this.hide();
            if (this.onBackToMenuCallback) {
                this.onBackToMenuCallback();
            }
        });

        // Restart button
        const restartButton = document.createElement('button');
        restartButton.innerText = 'Restart';
        restartButton.style.cssText = `
            flex: 1;
            margin-left: 10px;
            height: 70px;
            cursor: pointer;
            background-image: url('assets/images/button.jpg');
            background-size: cover;
            background-position: center;
            border: none;
            border-radius: 8px;
            text-transform: uppercase;
            font-family: 'Poppins', sans-serif;
            color: white;
            font-size: 16px;
            font-weight: 600;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.8);
            transition: transform 0.2s ease;
        `;

        restartButton.addEventListener('click', () => {
            this.hide();
            if (this.onRestartCallback) {
                this.onRestartCallback();
            }
        });

        buttonContainer.appendChild(backToMenuButton);
        buttonContainer.appendChild(restartButton);

        this.resultsContainer.appendChild(buttonContainer);


        document.body.appendChild(this.resultsContainer);
    }

    /**
     * Creates a section for displaying winner, loser, or time.
     * @param {string} label - The label for the section.
     * @param {string} value - The value to display.
     * @returns {HTMLElement} The section element.
     */
    createResultSection(label, value) {

        const section = document.createElement('div');
        section.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 85%;
            padding: 5px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.2);
        `;

        const sectionLabel = document.createElement('p');
        sectionLabel.innerText = label;
        sectionLabel.style.cssText = `
            font-size: 16px;
            font-weight: 600;
            color: white;
        `;

        const sectionValue = document.createElement('p');
        sectionValue.innerText = value;
        sectionValue.style.cssText = `
            font-size: 16px;
            font-weight: 400;
            color: white;
        `;

        section.appendChild(sectionLabel);
        section.appendChild(sectionValue);

        return section;
    }

    /**
     * Creates a row for displaying balloon textures.
     * @param {string} label - The label for the row.
     * @param {string} texture - The texture URL.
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
        `;
        row.appendChild(labelText);

        const textureDisplay = document.createElement('div');
        textureDisplay.style.cssText = `
            width: 100px;
            height: 40px;
            background-color: rgba(255, 255, 255, 0.2);
            border: 2px solid white;
            border-radius: 5px;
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
     * Shows the final results screen.
     */
    show() {
        this.resultsContainer.style.display = 'flex';
    }

    /**
     * Hides the final results screen.
     */
    hide() {
        this.resultsContainer.style.display = 'none';
    }

    /**
     * Sets the callback function to be executed when the "Restart" button is clicked.
     * @param {Function} onRestartCallback - The function to invoke on "Restart" button click.
     */
    setupListeners(onRestartCallback) {
        this.onRestartCallback = onRestartCallback;
    }

    /**
     * Sets the callback function to be executed when the "Back to Menu" button is clicked.
     * @param {Function} onBackToMenuCallback - The function to invoke on "Back to Menu" button click.
     */
    setupBackToMenuListener(onBackToMenuCallback) {
        this.onBackToMenuCallback = onBackToMenuCallback;
    }
}

export { FinalResults };
