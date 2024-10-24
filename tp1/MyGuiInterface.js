import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';

/**
    This class customizes the gui interface for the app
*/
class MyGuiInterface  {

    /**
     * 
     * @param {MyApp} app The application object 
     */
    constructor(app) {
        this.app = app;
        this.datgui =  new GUI();
        this.contents = null;
    }

    /**
     * Set the contents object
     * @param {MyContents} contents the contents object 
     */
    setContents(contents) {
        this.contents = contents;
    }

    /**
     * Initialize the gui interface
     */
    init() {

        // Floor Folder
        const floorFolder = this.datgui.addFolder('Floor');
        floorFolder.addColor(this.contents, 'diffuseFloorColor').name('Diffuse Color').onChange((value) => {
            this.contents.floorMaterial.color.set(value);
        });
        floorFolder.addColor(this.contents, 'specularFloorColor').name('Specular Color').onChange((value) => {
            this.contents.floorMaterial.specular.set(value);
        });
        floorFolder.add(this.contents, 'shininessFloor', 0, 100).name('Shininess').onChange((value) => {
            this.contents.floorMaterial.shininess = value;
        });
        floorFolder.open();

        // Volume Folder
        const volumeFolder = this.datgui.addFolder('Volume');
        volumeFolder.add(this.contents, 'volumeDimX', 0, 20).name('Volume Dim X').onChange(() => {
            this.contents.rebuildVolume();
        });
        volumeFolder.add(this.contents, 'volumeDimY', 0, 20).name('Volume Dim Y').onChange(() => {
            this.contents.rebuildVolume();
        });
        volumeFolder.add(this.contents, 'volumeDimZ', 0, 20).name('Volume Dim Z').onChange(() => {
            this.contents.rebuildVolume();
        });
        volumeFolder.open();

        // Light Control
        const lightFolder = this.datgui.addFolder('Lights');
        lightFolder.add(this.contents.light1.position, 'x', -50, 50).name('Light 1 X');
        lightFolder.add(this.contents.light1.position, 'y', -50, 50).name('Light 1 Y');
        lightFolder.add(this.contents.light1.position, 'z', -50, 50).name('Light 1 Z');
        lightFolder.add(this.contents.light2.position, 'x', -50, 50).name('Light 2 X');
        lightFolder.add(this.contents.light2.position, 'y', -50, 50).name('Light 2 Y');
        lightFolder.add(this.contents.light2.position, 'z', -50, 50).name('Light 2 Z');

        // Add toggles to enable/disable light sources
        lightFolder.add(this.contents.light1, 'visible').name('Light 1 Enabled');
        lightFolder.add(this.contents.light2, 'visible').name('Light 2 Enabled');
        lightFolder.open();

        // Camera Folder
        const cameraFolder = this.datgui.addFolder('Camera');
        cameraFolder.add(this.app, 'activeCameraName', ['Perspective', 'Left', 'Top', 'Front']).name('Active Camera');
        cameraFolder.add(this.app.activeCamera.position, 'x', 0, 10).name('Camera X');
        cameraFolder.add(this.app.activeCamera.position, 'y', 0, 10).name('Camera Y');
        cameraFolder.add(this.app.activeCamera.position, 'z', 0, 10).name('Camera Z');
        cameraFolder.open();

        // Polygons Control
        const polygonFolder = this.datgui.addFolder('Polygon');
        polygonFolder.add(this.contents, 'nbrPolyg', 10, 1000).name('Number of Polygons').onChange((value) => {
            this.contents.updatePolygons(value);
        });
        polygonFolder.open();
    }
}

export { MyGuiInterface };
