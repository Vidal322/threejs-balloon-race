import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { MyFileReader } from './parser/MyFileReader.js';
import { Parser } from './parser/Parser.js';

class MyContents {
    constructor(app) {
        this.app = app;
        this.axis = null;

        this.sceneContext = {
            scene: this.app.scene,
            materials: {},
            textures: {},
            cameras: {},
            loadedNodes: {},
        };

        this.parser = new Parser(this.sceneContext);

        this.reader = new MyFileReader(this.onSceneLoaded.bind(this));
        this.reader.open("scenes/demo/demo.json");
    }

    init() {
        if (this.axis === null) {
            this.axis = new MyAxis(this);
            this.app.scene.add(this.axis);
        }
    }

    async onSceneLoaded(data) {
        console.log("Scene loaded");
        console.log(data)
        await this.onAfterSceneLoadedAndBeforeRender(data);
    }

    async onAfterSceneLoadedAndBeforeRender(data) {
        await this.parser.parseScene(data);
    }

    update() {}
}

export { MyContents };
