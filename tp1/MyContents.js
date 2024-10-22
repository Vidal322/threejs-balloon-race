import * as THREE from 'three';

import { MyAxis } from './MyAxis.js';


class MyContents  {

    constructor(app) {

        this.app = app

        this.axis = null

    }


    init() {


        // create once

        if (this.axis === null) {

            // create and attach the axis to the scene

            this.axis = new MyAxis(this)

            this.app.scene.add(this.axis)

        }


        // variables to hold the curves

        this.polyline = null

        this.quadraticBezierCurve = null

        this.cubicBezierCurve = null

        this.catmullCurve = null;

        // number of samples to use for the curves (not for polyline)

        this.numberOfSamples = 20


        // hull material and geometry

        this.hullMaterial =

            new THREE.MeshBasicMaterial( {color: 0xffffff,

                    opacity: 0.50, transparent: true} );

        this.hullCatmullRom = null;

        // curve recomputation

        this.recompute();

    }



    // Deletes the contents of the line if it exists and recreates them

    recompute() {

        if (this.polyline !== null) this.app.scene.remove(this.polyline)

        this.initPolyline()

        if (this.quadraticBezierCurve !== null) this.app.scene.remove(this.quadraticBezierCurve)

        this.initQuadraticBezierCurve()

        if (this.cubicBezierCurve !== null) this.app.scene.remove(this.cubicBezierCurve);

        this.initCubicBezierCurve();

        if (this.catmullCurve !== null) this.app.scene.remove(this.catmullCurve);
        if (this.hullCatmullRom !== null) this.app.scene.remove(this.hullCatmullRom);

        this.initCatmullRomCurve();

    }


    drawHull(position, points) {

       

        const geometry = new THREE.BufferGeometry().setFromPoints( points );

        let line = new THREE.Line( geometry, this.hullMaterial );

        // set initial position

        line.position.set(position.x,position.y,position.z)

        this.app.scene.add( line );

    }

    drawHullForCatmullRom(points) {

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        let hullLine = new THREE.Line(geometry, this.hullMaterial);

        hullLine.position.set(0, 0, 0);

        if (this.hullCatmullRom !== null) {
            this.app.scene.remove(this.hullCatmullRom);
        }

        this.hullCatmullRom = hullLine;
        this.app.scene.add(this.hullCatmullRom);
    }



    initPolyline() {


        // define vertex points

        let points = [

            new THREE.Vector3( -1, -0.6, 0) ,

            new THREE.Vector3(  0.6, -0.6, 1 ),

            new THREE.Vector3(  0.6,  1 , 0 ),

            new THREE.Vector3( -0.6,  0.6, 1 ),

            new THREE.Vector3(-1, 0.6, -0.5),

            new THREE.Vector3(-1.2, -0.8, 0.5)

        ]


        let position = new THREE.Vector3(-4,4,0)

        this.drawHull(position, points);


        // define geometry

        const geometry = new THREE.BufferGeometry().setFromPoints( points );


        // create the line from material and geometry

        this.polyline = new THREE.Line( geometry,

            new THREE.LineBasicMaterial( { color: 0xff0000 } ) );


        // set initial position

        this.polyline.position.set(position.x,position.y,position.z)


        // add the line to the scene

        this.app.scene.add( this.polyline );

    }

    
    initQuadraticBezierCurve() {


        let points = [

            new THREE.Vector3( -0.6, -2, -1 ), // starting point

            new THREE.Vector3( 0, 1, 0.0 ), // control point

            new THREE.Vector3( 1, 0, 1 )  // ending point

        ]


            let position = new THREE.Vector3(-2,4,0)

            this.drawHull(position, points);




        let curve =

            new THREE.QuadraticBezierCurve3( points[0], points[1], points[2])

        // sample a number of points on the curve

        let sampledPoints = curve.getPoints( this.numberOfSamples );


        this.curveGeometry =

                new THREE.BufferGeometry().setFromPoints( sampledPoints )

        this.lineMaterial = new THREE.LineBasicMaterial( { color: 0x00ff00 } )

        this.lineObj = new THREE.Line( this.curveGeometry, this.lineMaterial )

        this.lineObj.position.set(position.x,position.y,position.z)

        this.app.scene.add( this.lineObj );


    }

    initCubicBezierCurve() {

        let points = [
            new THREE.Vector3( -0.6, -0.6,  0.0 ), 
            new THREE.Vector3( -0.6,  1, -1 ),
            new THREE.Vector3(  0.6, -1.5,  1 ),
            new THREE.Vector3(  0.6,  0.6,  -1 ) 
        ];
    
        let position = new THREE.Vector3(-4, 0, 0);

        this.drawHull(position, points);
    
        let curve = new THREE.CubicBezierCurve3(
            points[0], points[1], points[2], points[3]
        );

        let sampledPoints = curve.getPoints(16);

        this.curveGeometry = new THREE.BufferGeometry().setFromPoints(sampledPoints);

        this.lineMaterial = new THREE.LineBasicMaterial({ color: 0xff00ff }); // magenta color

        this.cubicBezierCurve = new THREE.Line(this.curveGeometry, this.lineMaterial);

        this.cubicBezierCurve.position.set(position.x, position.y, position.z);

        this.app.scene.add(this.cubicBezierCurve);
    
        console.log("Cubic Bézier curve added to the scene.");
    }

    initCatmullRomCurve() {

        let points = [
            new THREE.Vector3(-2, 1, 0),
            new THREE.Vector3(-1, -1, 0.3),
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(1, -0.4, 0.3),
            new THREE.Vector3(0.8, 0, 0),
            new THREE.Vector3(1.2, 1, 0.3),
            new THREE.Vector3(1.5, 0, 0)
        ];

        this.drawHullForCatmullRom(points);

        let curve = new THREE.CatmullRomCurve3(points);
        let sampledPoints = curve.getPoints(this.numberOfSamples); 

        this.curveGeometry = new THREE.BufferGeometry().setFromPoints(sampledPoints);
        this.lineMaterial = new THREE.LineBasicMaterial({ color: 0xffff00 }); 

        this.catmullCurve = new THREE.Line(this.curveGeometry, this.lineMaterial);
        this.catmullCurve.position.set(0, 0, 0);

        this.app.scene.add(this.catmullCurve);

        console.log("Curva Catmull-Rom adicionada à cena.");
    }

    

    /**

     * updates the contents

     * this method is called from the render method of the app

     *

     */

    update() {    

    }

}


export { MyContents };