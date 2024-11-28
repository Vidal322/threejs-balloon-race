import * as THREE from 'three';

import { MyAxis } from './MyAxis.js';

import { NURBSSurface } from 'three/addons/curves/NURBSSurface.js';

import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';



/**

 *  This class contains the contents of out application

 */

class MyNurbsBuilder  {


    /**

       constructs the object

       @param {MyApp} app The application object

    */

    constructor(app) {

        this.app = app

    }

    build(controlPoints, degree1, degree2, samples1, samples2, material) {
        console.log("Building NURBS geometry...");
        console.log("Control Points Received:", controlPoints);
        console.log(`Degrees: U=${degree1}, V=${degree2}`);
        console.log(`Samples: U=${samples1}, V=${samples2}`);
    
        try {
            // Construir os nós (knots)
            const knots1 = [...Array(degree1 + 1).fill(0), ...Array(degree1 + 1).fill(1)];
            const knots2 = [...Array(degree2 + 1).fill(0), ...Array(degree2 + 1).fill(1)];
            console.log("Knots1:", knots1);
            console.log("Knots2:", knots2);
    
            // Verificar e construir os pontos de controle
            const stackedPoints = controlPoints.map((row, rowIndex) => {
                console.log(`Processing row ${rowIndex}:`, row);
                return row.map(([x, y, z, w = 1], colIndex) => {
                    console.log(`Point [${rowIndex}][${colIndex}]:`, { x, y, z, w });
                    return new THREE.Vector4(x, y, z, w);
                });
            });
    
            console.log("Stacked Points Processed:", stackedPoints);
    
            // Criar a superfície NURBS
            const nurbsSurface = new NURBSSurface(degree1, degree2, knots1, knots2, stackedPoints);
            console.log("NURBS Surface Created:", nurbsSurface);
    
            // Criar a geometria usando a superfície
            const geometry = new THREE.ParametricGeometry((u, v, target) => {
                nurbsSurface.getPoint(u, v, target);
            }, samples1, samples2);
            console.log("Generated Geometry:", geometry);
    
            return geometry;
    
        } catch (error) {
            console.error("Error in NURBS Builder:", error);
            return null;
        }
    }
    
}


export { MyNurbsBuilder };
