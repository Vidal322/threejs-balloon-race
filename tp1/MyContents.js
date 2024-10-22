import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';

/**
 *  This class contains the contents of our application
 */
class MyContents  {

    /**
       Constructs the object
       @param {MyApp} app The application object
    */
    constructor(app) {
        this.app = app
        this.axis = null

        const map = new THREE.TextureLoader().load( 'textures/uv_grid_opengl.jpg' );
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        map.anisotropy = 16;
        map.colorSpace = THREE.SRGBColorSpace;

        this.material = new THREE.MeshLambertMaterial({
            map: map,
            side: THREE.DoubleSide,
            transparent: true, opacity: 0.90 
        });

        this.builder = new MyNurbsBuilder();
        this.meshes = [];

        this.samplesU = 6; // maximum defined in MyGuiInterface
        this.samplesV = 6; // maximum defined in MyGuiInterface

        this.init();
        this.createNurbsSurfaces();
        this.createNurbsSurfaces_2();  
        this.createNurbsSurfaces_3();  
    }

    /**
     * Initializes the contents
     */
    init() {
        // create once
        if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this);
            this.app.scene.add(this.axis);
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
    
        // add a point light on top of the model
        const pointLight = new THREE.PointLight( 0xffffff, 1000, 0 );
        pointLight.position.set( 0, 20, 20 );
        this.app.scene.add( pointLight );

        // add a point light helper for the previous point light
        const sphereSize = 0.5;
        const pointLightHelper = new THREE.PointLightHelper( pointLight, sphereSize );
        this.app.scene.add( pointLightHelper );

        // add an ambient light
        const ambientLight = new THREE.AmbientLight( 0x555555 );
        this.app.scene.add( ambientLight );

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
     * Removes (if existing) and recreates the NURBS surfaces
     */
    createNurbsSurfaces() {  
        // are there any meshes to remove?
        if (this.meshes !== null) {
            // traverse mesh array
            for (let i = 0; i < this.meshes.length; i++) {
                // remove all meshes from the scene
                this.app.scene.remove(this.meshes[i]);
            }
            this.meshes = []; // empty the array  
        }

        // declare local variables
        let controlPoints;
        let surfaceData;
        let mesh;
        let orderU = 1;
        let orderV = 1;

        // build NURB #1
        controlPoints = [
            // U = 0
            [ // V = ​​0..1;
                [-2.0, -2.0, 0.0, 3 ],
                [-2.0,  2.0, 0.0, 1 ]
            ],
            // U = 1
            [ // V = ​​0..1
                [ 2.0, -2.0, 0.0, 1 ],
                [ 2.0,  2.0, 0.0, 1 ]                                                 
            ]
        ];

        surfaceData = this.builder.build(
            controlPoints, orderU, orderV, this.samplesU, this.samplesV, this.material
        );  

        mesh = new THREE.Mesh(surfaceData, this.material);
        mesh.rotation.x = 0;
        mesh.rotation.y = 0;
        mesh.rotation.z = 0;
        mesh.scale.set( 1, 1, 1 );
        mesh.position.set( -4, 3, 0 );
        this.app.scene.add(mesh);
        this.meshes.push(mesh);
    }

    createNurbsSurfaces_2() {  
        // are there any meshes to remove?
        if (this.meshes !== null) {
            // traverse mesh array
            for (let i = 0; i < this.meshes.length; i++) {
                // remove all meshes from the scene
                this.app.scene.remove(this.meshes[i]);
            }
            this.meshes = []; // empty the array  
        }
    
        // declare local variables
        let controlPoints;
        let surfaceData;
        let mesh;
        let orderU = 2;
        let orderV = 1;
    
        // build NURB #2
        controlPoints = [
            // U = 0
            [ // V = ​​0..1
                [-1.5, -1.5, 0.0, 1 ],
                [-1.5,  1.5, 0.0, 1 ]
            ],
            // U = 1
            [ // V = ​​0..1
                [ 0, -1.5, 3.0, 1 ],
                [ 0,  1.5, 3.0, 1 ]                                                 
            ],
            // U = 2
            [ // V = ​​0..1
                [ 1.5, -1.5, 0.0, 1 ],
                [ 1.5,  1.5, 0.0, 10 ]                                                 
            ]
        ];
    
        surfaceData = this.builder.build(
            controlPoints, orderU, orderV, this.samplesU, this.samplesV, this.material
        );  
    
        mesh = new THREE.Mesh(surfaceData, this.material);
        mesh.rotation.x = 0;
        mesh.rotation.y = 0;
        mesh.rotation.z = 0;
        mesh.scale.set( 1, 1, 1 );
        mesh.position.set( 4, 3, 0 );
        this.app.scene.add(mesh);
    }

    createNurbsSurfaces_3() {  
        // are there any meshes to remove?
        if (this.meshes !== null) {
            // traverse mesh array
            for (let i = 0; i < this.meshes.length; i++) {
                // remove all meshes from the scene
                this.app.scene.remove(this.meshes[i]);
            }
            this.meshes = []; // empty the array  
        }
    
        // declare local variables
        let controlPoints;
        let surfaceData;
        let mesh;
        let orderU = 2;
        let orderV = 3;
    
        // build NURB #2
        controlPoints = [
             // U = 0
                [ // V = ​​0..3;
                    [ -1.5, -1.5, 0.0, 1 ],
                    [ -2.0, -2.0, 2.0, 1 ],
                    [ -2.0,  2.0, 2.0, 1 ],
                    [ -1.5,  1.5, 0.0, 1 ]
                ],

            // U = 1
                [ // V = ​​0..3
                    [ 0.0,  0.0, 3.0, 1 ],
                    [ 0.0, -2.0, 3.0, 1 ],
                    [ 0.0,  2.0, 3.0, 1 ],
                    [ 0.0,  0.0, 3.0, 1 ]        
                ],

            // U = 2
                [ // V = ​​0..3
                    [ 1.5, -1.5, 0.0, 1 ],
                    [ 2.0, -2.0, 2.0, 1 ],
                    [ 2.0,  2.0, 2.0, 1 ],
                    [ 1.5,  1.5, 0.0, 1]
                ]
            
        ];
    
        surfaceData = this.builder.build(
            controlPoints, orderU, orderV, this.samplesU, this.samplesV, this.material
        );  
    
        mesh = new THREE.Mesh(surfaceData, this.material);
        mesh.rotation.x = 0;
        mesh.rotation.y = 0;
        mesh.rotation.z = 0;
        mesh.scale.set( 1, 1, 1 );
        mesh.position.set( 0, 0, 0 );
        this.app.scene.add(mesh);
    }

    createNurbsSurfaces_3() {  
        // are there any meshes to remove?
        if (this.meshes !== null) {
            // traverse mesh array
            for (let i = 0; i < this.meshes.length; i++) {
                // remove all meshes from the scene
                this.app.scene.remove(this.meshes[i]);
            }
            this.meshes = []; // empty the array  
        }
    
        // declare local variables
        let controlPoints;
        let surfaceData;
        let mesh;
        let orderU = 3;
        let orderV = 2;
    
        // build NURB #2
        controlPoints = [
                [ // V = ​​0..2;
                    [ -2.0, -2.0, 1.0, 1 ],
                    [  0, -2.0, 0, 1 ],
                    [ 2.0, -2.0, -1.0, 1 ]
                ],
            // U = 1
                [ // V = ​​0..2
                    [  -2.0, -1.0, -2.0, 1 ],
                    [ 0, -1.0, -1.0, 1  ],
                    [ 2.0, -1.0, 2.0, 1 ]
                ],
            // U = 2
                [ // V = ​​0..2
                    [ -2.0, 1.0, 5.0, 1 ],
                    [  0, 1.0, 1.5, 1 ],
                    [ 2.0, 1.0, -5.0, 1 ]
                ],
            
            // U = 3
                [ // V = ​​0..2
                    [ -2.0, 2.0, -1.0, 1 ],
                    [ 0, 2.0, 0, 1  ],
                    [  2.0, 2.0, 1.0, 1 ]
                ]    
        ];
        surfaceData = this.builder.build(
            controlPoints, orderU, orderV, this.samplesU, this.samplesV, this.material
        );  
    
        mesh = new THREE.Mesh(surfaceData, this.material);
        mesh.rotation.x = 0;
        mesh.rotation.y = 0;
        mesh.rotation.z = 0;
        mesh.scale.set( 1, 1, 1 );
        mesh.position.set( 4, -3, 0 );
        this.app.scene.add(mesh);
    }
    
    /**
     * Updates the contents
     * This method is called from the render method of the app
     */
    update() {
        // logic to update the contents goes here
    }
}

export { MyContents };
