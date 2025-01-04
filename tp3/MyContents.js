    import { MyAxis } from './MyAxis.js';
    import { MyFileReader } from './parser/MyFileReader.js';
    import { Parser } from './parser/Parser.js';
    import { GameLogic } from './GameLogic.js';
    import { MyReader } from './MyReader.js';


    class MyContents {
        constructor(app) {
            this.app = app;
            this.axis = null;
            this.sceneParsed = false;


            this.gameLogic = new GameLogic(this.app.scene); 
            this.reader = new MyReader(this.gameLogic);     // instatiate game related objects

            this.parser = new Parser(this.app, this.reader);


            this.fileReader = new MyFileReader(this.onSceneLoaded.bind(this));
            this.fileReader.open("scene/teste.json");
            this.lastUpdateTime = null;
        }

        init() {
            if (this.axis === null) {
                this.axis = new MyAxis(this);
                this.app.scene.add(this.axis);
            }
        }

        async onSceneLoaded(data) {
            console.log("Scene loaded");
            
            await this.onAfterSceneLoadedAndBeforeRender(data);
        }

        async onAfterSceneLoadedAndBeforeRender(data) {
            await this.parser.parseScene(data);
            console.log("Scene parsed");
            this.sceneParsed = true;  
        }

        createReaderWithTextures(textures) {
            if (!textures || !this.reader) {
                console.error("Textures or reader not available");
                return;
            }
    
            // Atualizar ou criar balão do jogador
            this.reader.updateBalloon({
                type: 'player',
                texture: textures.player,
                isPlayer: true,
            });
    
            // Atualizar ou criar balão do oponente
            this.reader.updateBalloon({
                type: 'opponent',
                texture: textures.opponent,
                isPlayer: false,
            });
    
            console.log("Reader updated with selected textures:", textures);
        }

        update() {
            if (!this.sceneParsed) {
                return;
            }
            const currentTime = performance.now();
            const delta = this.lastUpdateTime
                ? (currentTime - this.lastUpdateTime) / 1000
                : 0;
            this.lastUpdateTime = currentTime;
    
            // Update game logic
            this.gameLogic.update(delta);
        }
    }

    export { MyContents };
