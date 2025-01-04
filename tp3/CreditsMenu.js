class CreditsMenu {
    /**
     * Creates the credits menu interface.
     */
    constructor() {
        // Add font dynamically
        const fontLink = document.createElement('link');
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Raleway:wght@400;600&display=swap';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);

        // Create credits container
        this.creditsContainer = document.createElement('div');
        this.creditsContainer.id = 'credits-menu';
        this.creditsContainer.style.cssText = `
            display: none;
            flex-direction: column;
            justify-content: center;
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

        // Create main credits box
        const creditsBox = document.createElement('div');
        creditsBox.style.cssText = `
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            position: relative;
            padding: 20px;
            width: 50%;
            max-width: 550px;
            border-radius: 15px;
            background-image: url('scene/textures/bottom.jpg');
            background-size: cover;
            background-position: center;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.8);
        `;
        this.creditsContainer.appendChild(creditsBox);

        // Create smaller box inside the credits box
        const miniCreditsBox = document.createElement('div');
        miniCreditsBox.style.cssText = `
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 20px;
            width: 90%;
            border-radius: 12px;
            background-color: rgb(0, 0, 0);
            background-size: cover;
            background-position: center;
        `;
        creditsBox.appendChild(miniCreditsBox);

        // Add Back to Menu button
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
            this.hide(); // Hide credits
            if (this.onBackToMenu) {
                this.onBackToMenu(); // Call callback if defined
            }
        });

        creditsBox.appendChild(backButton);

        // Add title
        const title = document.createElement('h1');
        title.innerText = 'CREDITS';
        title.style.cssText = `
            font-size: 28px;
            font-weight: bold;
            color: white;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
        `;
        miniCreditsBox.appendChild(title);

        // Add authors
        const authors = [
            { name: 'Inês Almeida', email: 'up202004513@up.pt' },
            { name: 'Pedro Vidal Marcelino', email: 'up202108754@up.pt' },
        ];

        authors.forEach((author) => {
            const row = document.createElement('div');
            row.style.cssText = `
                display: flex;
                justify-content: space-between;
                align-items: center;
                width: 90%;
                margin: 8px; /* Remove qualquer margem extra */
            `;
        
            const name = document.createElement('p');
            name.innerText = author.name;
            name.style.cssText = `
                font-size: 18px;
                font-weight: 600;
                color: white;
                text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
                margin: 5px; /* Remove margens */
            `;
        
            const email = document.createElement('p');
            email.innerText = author.email;
            email.style.cssText = `
                font-size: 18px;
                font-weight: 400;
                color: white;
                text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
                text-align: right;
                margin: 5px; /* Remove margens */
            `;
        
            row.appendChild(name);
            row.appendChild(email);
            miniCreditsBox.appendChild(row);
        });
        

        // Add central text
        const centralText = document.createElement('div');
        centralText.style.cssText = `
            margin-top: 20px;
            font-weight: 600;
            text-align: center;
            color: white;
            font-size: 16px;
            text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
            line-height: 1.5;
        `;
        centralText.innerHTML = `
            Master in Informatics and Computing Engineering<br>
            SGI | Interactive Graphics Systems
        `;
        miniCreditsBox.appendChild(centralText);

        // Add FEUP image
        const feupImage = document.createElement('img');
        feupImage.src = 'scene/textures/feup.jpg';
        feupImage.alt = 'FEUP Logo';
        feupImage.style.cssText = `
            margin-top: 16px;
            width: 70%;
            max-width: 200px;
            border-radius: 8px;
        `;
        miniCreditsBox.appendChild(feupImage);

        // Append to body
        document.body.appendChild(this.creditsContainer);
    }

    /**
     * Shows the credits menu.
     */
    show() {
        this.creditsContainer.style.display = 'flex';
    }

    /**
     * Hides the credits menu.
     */
    hide() {
        this.creditsContainer.style.display = 'none';
    }

    /**
     * Sets the callback for returning to the main menu.
     * @param {Function} callback - The callback function.
     */
    setOnBackToMenu(callback) {
        this.onBackToMenu = callback;
    }
}

export { CreditsMenu };
