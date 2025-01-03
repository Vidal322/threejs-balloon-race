class GameMenu {
    /**
     * Creates the game menu interface and manages user interactions.
     */
    constructor() {
        // Add font dynamically
        const fontLink = document.createElement('link');
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);

        // Create menu container
        this.menu = document.createElement('div');
        this.menu.id = 'game-menu';
        this.menu.style.cssText = `
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            color: white;
            font-family: 'Poppins', sans-serif;
            z-index: 10;
        `;

        // Add title
        const title = document.createElement('h1');
        title.innerText = 'Game Menu';
        title.style.cssText = `
            font-size: 28px;
            margin-bottom: 20px;
            font-weight: 600;
        `;
        this.menu.appendChild(title);

        // Path to the texture for all buttons
        const buttonBackground = 'url("scene/textures/bottom.jpg")';

        // Add buttons using the same background
        this.startButton = this.createButton('Play', buttonBackground);
        this.selectBalloonsButton = this.createButton('Select Balloons', buttonBackground);
        this.instructionsButton = this.createButton('Instructions', buttonBackground);
        this.quitButton = this.createButton('Quit', buttonBackground);

        this.menu.appendChild(this.startButton);
        this.menu.appendChild(this.selectBalloonsButton);
        this.menu.appendChild(this.instructionsButton);
        this.menu.appendChild(this.quitButton);

        // Append to body (hidden by default)
        document.body.appendChild(this.menu);
        this.hide();
    }

    /**
     * Creates a button with the specified label and texture.
     * @param {string} label - The button label.
     * @param {string} texturePath - The path to the button's background texture.
     * @returns {HTMLButtonElement} - The created button.
     */
    createButton(label, texturePath) {
        const button = document.createElement('button');
        button.innerText = label;
        button.style.cssText = `
            width: 200px;
            height: 70px;
            margin: 10px;
            cursor: pointer;
            background-image: ${texturePath};
            background-size: cover; /* Ensure the image covers the button */
            background-position: center;
            border: none;
            border-radius: 8px;
            text-transform: uppercase;
            font-family: 'Poppins', sans-serif;
            color: white;
            font-size: 16px;
            font-weight: 600;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
            transition: transform 0.2s ease, opacity 0.3s ease;
        `;
        button.addEventListener('mouseover', () => {
            button.style.opacity = '0.8'; // Slightly dim on hover
        });
        button.addEventListener('mouseout', () => {
            button.style.opacity = '1';
        });
        button.addEventListener('mousedown', () => {
            button.style.transform = 'scale(0.95)'; // Shrinks on click
        });
        button.addEventListener('mouseup', () => {
            button.style.transform = 'scale(1)';
        });
        return button;
    }

    /**
     * Shows the menu.
     */
    show() {
        this.menu.style.display = 'flex';
    }

    /**
     * Hides the menu.
     */
    hide() {
        this.menu.style.display = 'none';
    }

    /**
     * Sets up event listeners for the menu buttons.
     * @param {Function} onStart - Callback for the Start button.
     * @param {Function} onInstructions - Callback for the Instructions button.
     * @param {Function} onQuit - Callback for the Quit button.
     * @param {Function} onSelectBalloons - Callback for the Select Balloons button.
     */
    setupListeners(onStart, onInstructions, onQuit, onSelectBalloons) {
        this.startButton.addEventListener('click', onStart);
        this.selectBalloonsButton.addEventListener('click', onSelectBalloons);
        this.instructionsButton.addEventListener('click', onInstructions);
        this.quitButton.addEventListener('click', onQuit);
    }
}

export { GameMenu };
