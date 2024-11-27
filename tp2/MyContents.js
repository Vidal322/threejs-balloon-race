    import * as THREE from 'three';
    import { MyAxis } from './MyAxis.js';
    import { MyFileReader } from './parser/MyFileReader.js';
    import { Parser } from './parser/Parser.js';

    class MyContents {
        constructor(app) {
            this.app = app;
            this.axis = null;
            this.parser = new Parser(app);

            this.reader = new MyFileReader(this.onSceneLoaded.bind(this));
            this.reader.open("scenes/demo/teste.json");
        }

        init() {
            if (this.axis === null) {
                this.axis = new MyAxis(this);
                this.app.scene.add(this.axis);
            }
        }

        async onSceneLoaded(data) {
            console.log("Scene loaded");
            //console.log(data)
            await this.onAfterSceneLoadedAndBeforeRender(data);
        }

        async onAfterSceneLoadedAndBeforeRender(data) {
            await this.parser.parseScene(data);
            // if (this.app.gui) {
            //     console.log(this.app.cameras);
            //     this.app.gui.refreshCameraControls();
            // }   
        }

        update() {}
    }

    export { MyContents };
