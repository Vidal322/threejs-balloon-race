import * as THREE from 'three';
import { MyAxis } from './MyAxis.js';

/**
 *  This class contains the contents of out application
 */
class MyContents  {

    /**
       constructs the object
       @param {MyApp} app The application object
    */ 
    constructor(app) {
        this.app = app
        this.axis = null

        // box related attributes
        this.boxMesh = null
        this.boxMeshSize = 1.0
        this.boxEnabled = false
        this.lastBoxEnabled = null
        this.boxDisplacement = new THREE.Vector3(0,2,0)

        //Primitives related attributes
        this.circleMesh = null
        this.circleEnabled = false
        this.lastCircleEnabled = null

        this.sphereMesh = null
        this.sphereEnabled = false
        this.lastSphereEnabled = null

        this.cylinderMesh = null
        this.cylinderEnabled = false
        this.lastCylinderEnabled = null

        this.coneMesh = null
        this.coneEnabled = false
        this.lastConeEnabled = null
        
        this.polyhedronMesh = null
        this.polyhedronEnabled = false
        this.lastPolyhedronEnabled = null

        this.walls = null;

        this.table = null;

        this.armchair = null;

        // plane related attributes
        this.diffusePlaneColor = "#D2B48C"
        this.specularPlaneColor = "#777777"
        this.planeShininess = 30
        this.planeMaterial = new THREE.MeshPhongMaterial({ color: this.diffusePlaneColor, 
            specular: this.specularPlaneColor, emissive: "#000000", shininess: this.planeShininess })
    }

    /**
     * builds the box mesh with material assigned
     */
    buildBox() {    
        let boxMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77", 
        specular: "#000000", emissive: "#000000", shininess: 90 })

        // Create a Cube Mesh with basic material
        let box = new THREE.BoxGeometry(  this.boxMeshSize,  this.boxMeshSize,  this.boxMeshSize );
        this.boxMesh = new THREE.Mesh( box, boxMaterial );  
        this.boxMesh.position.set(0, 2, 0);  
        this.boxMesh.scale.set(1, 1, 2);       
        this.boxMesh.rotation.set(0, 0, 0);         
    }

    buildPrimitives() {
        this.buildCircle()
        this.buildSphere()
        this.buildCylinder()
        this.buildCone()
        this.buildPolyhedron()
    }

    buildCircle() {
        let circleMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })
        
        // Create a Circle Mesh with basic material
        let circle = new THREE.CircleGeometry( this.boxMeshSize, 32, Math.PI / 4, Math.PI / 2);
        this.circleMesh = new THREE.Mesh( circle, circleMaterial );
    }

    buildSphere() {
        let sphereMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })
        
        // Create a Sphere Mesh with basic material
        let sphere = new THREE.SphereGeometry( this.boxMeshSize, 16, 16);
        this.sphereMesh = new THREE.Mesh( sphere, sphereMaterial );
    }

    buildCylinder() {
        let cylinderMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })

        // Create a Cylinder Mesh with basic material
        let cylinder  = new THREE.CylinderGeometry( this.boxMeshSize, this.boxMeshSize, this.boxMeshSize + 1, 32 );
        this.cylinderMesh = new THREE.Mesh( cylinder, cylinderMaterial );

    }

    buildCone() {
        let coneMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })

        // Create a Cone Mesh with basic material
        let cone = new THREE.ConeGeometry( this.boxMeshSize, this.boxMeshSize + 1, 32 );
        this.coneMesh = new THREE.Mesh( cone, coneMaterial );
    }

    buildPolyhedron() {
        let polyhedronMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })

            const vertices = [
                1, 1, 1,
                -1, -1, 1,
                -1, 1, -1,
                1, -1, -1
             ]
             const indices = [
                2, 1, 0,
                0, 3, 2,
                1, 3, 0,
                2, 3, 1
             ]

        // Create a Polyhedron Mesh with basic material
        let polyhedron = new THREE.PolyhedronGeometry(vertices, indices, 1);
        this.polyhedronMesh = new THREE.Mesh( polyhedron, polyhedronMaterial );
    }

    buildWalls() {
        let wallMaterial = new THREE.MeshPhongMaterial({ color: "f5f5f5", specular: "#777777", shininess: 30});
    
        this.walls = new THREE.Group();
    
        let wallGeometry = new THREE.PlaneGeometry(10,6);
    
        let wall1 = new THREE.Mesh(wallGeometry, wallMaterial); // Front wall
        let wall2 = new THREE.Mesh(wallGeometry, wallMaterial); // Back wall
        let wall3 = new THREE.Mesh(wallGeometry, wallMaterial); // Left wall
        let wall4 = new THREE.Mesh(wallGeometry, wallMaterial); // Right wall
    
        wall1.position.set(0, 3, -5);  
        wall2.position.set(0, 3, 5);   
        wall3.position.set(-5, 3, 0);  
        wall3.rotation.y = Math.PI / 2; 
        wall4.position.set(5, 3, 0);   
        wall4.rotation.y = -Math.PI / 2; 
    
        this.walls.add(wall1);
        this.walls.add(wall2);
        this.walls.add(wall3);
        this.walls.add(wall4);
    
        this.app.scene.add(this.walls);
    }

    
    buildTable() {

        this.table = new THREE.Group();
    

        let tabletopMaterial = new THREE.MeshPhongMaterial({ 
            color: "#d2b48c", //B5A191   
            specular: "#555555", 
            shininess: 50 
        });
        let tabletopGeometry = new THREE.BoxGeometry(3, 0.2, 2);  // Width, Height, Depth
        let tabletop = new THREE.Mesh(tabletopGeometry, tabletopMaterial);
        tabletop.position.set(0, 1, 0);  
    
        let legMaterial = new THREE.MeshPhongMaterial({ color: "#d2b48c", specular: "#555555", shininess: 30 });
        let legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 1);  // RadiusTop, RadiusBottom, Height
    
        // Four legs positioned at the corners of the tabletop
        let leg1 = new THREE.Mesh(legGeometry, legMaterial); leg1.position.set(1.3, 0.5, 0.8);
        let leg2 = new THREE.Mesh(legGeometry, legMaterial); leg2.position.set(1.3, 0.5, -0.8);
        let leg3 = new THREE.Mesh(legGeometry, legMaterial); leg3.position.set(-1.3, 0.5, 0.8);
        let leg4 = new THREE.Mesh(legGeometry, legMaterial); leg4.position.set(-1.3, 0.5, -0.8);
    
        this.table.add(tabletop);
        this.table.add(leg1);
        this.table.add(leg2);
        this.table.add(leg3);
        this.table.add(leg4);
    
        this.app.scene.add(this.table);
    
        // ------ Add a Plate on the Table ------ //
        let plateMaterial = new THREE.MeshPhongMaterial({ color: "#FFFFFF", specular: "#AAAAAA", shininess: 100 });
        let plateGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.05, 32);  
        let plate = new THREE.Mesh(plateGeometry, plateMaterial);
        plate.position.set(0, 1.15, 0); 
        this.app.scene.add(plate);
    
        // ------ Add a Cake with a Missing Slice on the Plate ------ //
        let cakeMaterial = new THREE.MeshPhongMaterial({ color: "#C2571A", specular: "#555555", shininess: 50 });
    
        const cakeShape = new THREE.Shape();
        cakeShape.moveTo(0, 0);
        cakeShape.absarc(0, 0, 0.4, 0, Math.PI * 1.75, false); 
        cakeShape.lineTo(0, 0);
    
        const cakeGeometry = new THREE.ExtrudeGeometry(cakeShape, { depth: 0.35, bevelEnabled: false }); 
        let cake = new THREE.Mesh(cakeGeometry, cakeMaterial);
        cake.rotation.x = -Math.PI / 2;  
        cake.position.set(0, 1.175, 0); 
        this.app.scene.add(cake);
    
        // ------ Add a Candle in the Middle of the Cake ------ //
        let candleMaterial = new THREE.MeshPhongMaterial({ color: "#FFD700" });  
        let candleGeometry = new THREE.CylinderGeometry(0.02, 0.01, 0.1, 32);  
        let candle = new THREE.Mesh(candleGeometry, candleMaterial);
        candle.position.set(0, 1.55, 0);  
        this.app.scene.add(candle);


        // ------ Add a Flame on Top of the Wick ------ //
        let flameMaterial = new THREE.MeshPhongMaterial({ color: "#FFA500" });  
        let flameGeometry = new THREE.ConeGeometry(0.02, 0.15, 32);  
        let flame = new THREE.Mesh(flameGeometry, flameMaterial);
        flame.position.set(0, 1.68, 0);  
        this.app.scene.add(flame);
    }
    
    buildArmchair() {
        let armchair = new THREE.Group();
    
        // ------ Seat ------ //
        let seatMaterial = new THREE.MeshPhongMaterial({ color: "#A52A2A", specular: "#555555", shininess: 50 });  // Brown color for the seat
        let seatGeometry = new THREE.BoxGeometry(1.5, 0.5, 1.5);  // Width, Height, Depth 
        let seat = new THREE.Mesh(seatGeometry, seatMaterial);
        seat.position.set(0, 0.25, 0);  
        armchair.add(seat);
    
        // ------ Backrest ------ //
        let backrestMaterial = new THREE.MeshPhongMaterial({ color: "#A52A2A", specular: "#555555", shininess: 50 });  // Same brown color for the backrest
        let backrestGeometry = new THREE.BoxGeometry(1.5, 1.5, 0.2);  
        let backrest = new THREE.Mesh(backrestGeometry, backrestMaterial);
        backrest.position.set(0, 0.75, -0.65);  
        armchair.add(backrest);
    
        // ------ Left Armrest ------ //
        let armrestMaterial = new THREE.MeshPhongMaterial({ color: "#A52A2A", specular: "#555555", shininess: 50 });  
        let armrestGeometry = new THREE.BoxGeometry(0.2, 0.6, 1.5); 
        let leftArmrest = new THREE.Mesh(armrestGeometry, armrestMaterial);
        leftArmrest.position.set(-0.85, 0.5, 0);  
        armchair.add(leftArmrest);
    
        // ------ Right Armrest ------ //
        let rightArmrest = new THREE.Mesh(armrestGeometry, armrestMaterial);  
        rightArmrest.position.set(0.85, 0.5, 0);  
        armchair.add(rightArmrest);
    
        armchair.position.set(-3.5, 0, -3.5);  
        armchair.rotation.y = Math.PI / 5;  
    
        this.app.scene.add(armchair);
    }

    buildRug() {

        let rugMaterial = new THREE.MeshPhongMaterial({ 
            color: "#F5F5DC",  
            specular: "#AAAAAA", 
            shininess: 10 
        });
    
        let rugGeometry = new THREE.BoxGeometry(5.5, 0.05, 4.5);  
        let rug = new THREE.Mesh(rugGeometry, rugMaterial);
    
        rug.position.set(0, 0.025, 0);  
    
        this.app.scene.add(rug);
    }
    
    buildChairs() {

        let chairs = new THREE.Group();
    
        let chairMaterial = new THREE.MeshPhongMaterial({ color: "#B5A191", specular: "#555555", shininess: 50 });  // Brown color
        let seatGeometry = new THREE.BoxGeometry(1, 0.2, 1);  
        let backrestGeometry = new THREE.BoxGeometry(1, 1, 0.1);  
        let legGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.6);  
    
        function createChair(x, z, rotation) {
            let chair = new THREE.Group();
    
            // Seat
            let seat = new THREE.Mesh(seatGeometry, chairMaterial);
            seat.position.set(0, 0.4, 0);  
            chair.add(seat);
    
            // Backrest
            let backrest = new THREE.Mesh(backrestGeometry, chairMaterial);
            backrest.position.set(0, 0.8, -0.45); 
            chair.add(backrest);
    
            // Four legs
            let leg1 = new THREE.Mesh(legGeometry, chairMaterial); leg1.position.set(0.4, 0.15, 0.4);
            let leg2 = new THREE.Mesh(legGeometry, chairMaterial); leg2.position.set(0.4, 0.15, -0.4);
            let leg3 = new THREE.Mesh(legGeometry, chairMaterial); leg3.position.set(-0.4, 0.15, 0.4);
            let leg4 = new THREE.Mesh(legGeometry, chairMaterial); leg4.position.set(-0.4, 0.15, -0.4);
            chair.add(leg1);
            chair.add(leg2);
            chair.add(leg3);
            chair.add(leg4);
    
            chair.position.set(x, 0.2, z); 
            chair.rotation.y = rotation; 
    
            return chair;
        }
    
        let chair1 = createChair(0.6, 1, Math.PI);  
        let chair2 = createChair(-0.6, 1, Math.PI);  
    
        let chair3 = createChair(0.6, -1, 0);  
        let chair4 = createChair(-0.6, -1, 0);  
    
        chairs.add(chair1);
        chairs.add(chair2);
        chairs.add(chair3);
        chairs.add(chair4);
    
        this.app.scene.add(chairs);
    }
    
    
    
    
    
    
    /**
     * initializes the contents
     */
    init() {
       
        // create once 
        if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this)
            this.app.scene.add(this.axis)
        }

        // add a point light on top of the model
        const pointLight = new THREE.PointLight( 0xffffff, 500, 0 );
        pointLight.position.set( 0, 20, 0 );
        this.app.scene.add( pointLight );

        // add a point light helper for the previous point light
        const sphereSize = 0.5;
        const pointLightHelper = new THREE.PointLightHelper( pointLight, sphereSize );
        this.app.scene.add( pointLightHelper );

        // add an ambient light
        const ambientLight = new THREE.AmbientLight( 0x555555 );
        this.app.scene.add( ambientLight );

        this.buildBox()

        this.buildPrimitives()

        this.buildWalls();

        this.buildTable();

        this.buildArmchair();

        this.buildRug();

        this.buildChairs();

        // Create a Plane Mesh with basic material
        
        let plane = new THREE.PlaneGeometry( 10, 10 );
        this.planeMesh = new THREE.Mesh( plane, this.planeMaterial );
        this.planeMesh.rotation.x = -Math.PI / 2;
        this.planeMesh.position.y = -0;
        this.app.scene.add( this.planeMesh );
    }
    
    /**
     * updates the diffuse plane color and the material
     * @param {THREE.Color} value 
     */
    updateDiffusePlaneColor(value) {
        this.diffusePlaneColor = value
        this.planeMaterial.color.set(this.diffusePlaneColor)
    }
    /**
     * updates the specular plane color and the material
     * @param {THREE.Color} value 
     */
    updateSpecularPlaneColor(value) {
        this.specularPlaneColor = value
        this.planeMaterial.specular.set(this.specularPlaneColor)
    }
    /**
     * updates the plane shininess and the material
     * @param {number} value 
     */
    updatePlaneShininess(value) {
        this.planeShininess = value
        this.planeMaterial.shininess = this.planeShininess
    }
    
    /**
     * rebuilds the box mesh if required
     * this method is called from the gui interface
     */
    rebuildBox() {
        // remove boxMesh if exists
        if (this.boxMesh !== undefined && this.boxMesh !== null) {  
            this.app.scene.remove(this.boxMesh)
        }
        this.buildBox();
        this.lastBoxEnabled = null
    }
    
    /**
     * updates the box mesh if required
     * this method is called from the render method of the app
     * updates are trigered by boxEnabled property changes
     */
    updateBoxIfRequired() {
        if (this.boxEnabled !== this.lastBoxEnabled) {
            this.lastBoxEnabled = this.boxEnabled
            if (this.boxEnabled) {
                this.app.scene.add(this.boxMesh)
            }
            else {
                this.app.scene.remove(this.boxMesh)
            }
        }
    }

    updatePrimitivesIfRequired() {
        this.updateCircleIfRequired()
        this.updateSphereIfRequired()
        this.updateCylinderIfRequired()
        this.updateConeIfRequired()
        this.updatePolyhedronIfRequired()
    }

    updateCircleIfRequired() {
        if (this.circleEnabled !== this.lastCircleEnabled) {
            this.lastCircleEnabled = this.circleEnabled
            if (this.circleEnabled) {
                this.app.scene.add(this.circleMesh)
            }
            else {
                this.app.scene.remove(this.circleMesh)
            }
        }
    }

    updateSphereIfRequired() {
        if (this.sphereEnabled !== this.lastSphereEnabled) {
            this.lastSphereEnabled = this.sphereEnabled
            if (this.sphereEnabled) {
                this.app.scene.add(this.sphereMesh)
            }
            else {
                this.app.scene.remove(this.sphereMesh)
            }
        }
    }

    updateCylinderIfRequired() {
        if (this.cylinderEnabled !== this.lastCylinderEnabled) {
            this.lastCylinderEnabled = this.cylinderEnabled
            if (this.cylinderEnabled) {
                this.app.scene.add(this.cylinderMesh)
            }
            else {
                this.app.scene.remove(this.cylinderMesh)
            }
        }
    }

    updateConeIfRequired() {
        if (this.coneEnabled !== this.lastConeEnabled) {
            this.lastConeEnabled = this.coneEnabled
            if (this.coneEnabled) {
                this.app.scene.add(this.coneMesh)
            }
            else {
                this.app.scene.remove(this.coneMesh)
            }
        }
    }

    updatePolyhedronIfRequired() {
        if (this.polyhedronEnabled !== this.lastPolyhedronEnabled) {
            this.lastPolyhedronEnabled = this.polyhedronEnabled
            if (this.polyhedronEnabled) {
                this.app.scene.add(this.polyhedronMesh)
            }
            else {
                this.app.scene.remove(this.polyhedronMesh)
            }
        }
    }
    /**
     * updates the contents
     * this method is called from the render method of the app
     * 
     */
    update() {
        // check if box mesh needs to be updated
        this.updateBoxIfRequired()

        this.updatePrimitivesIfRequired()
        
        this.circleMesh.position.x = this.boxDisplacement.x
        this.circleMesh.position.y = this.boxDisplacement.y
        this.circleMesh.position.z = this.boxDisplacement.z
        
        this.sphereMesh.position.x = this.boxDisplacement.x
        this.sphereMesh.position.y = this.boxDisplacement.y
        this.sphereMesh.position.z = this.boxDisplacement.z

        this.cylinderMesh.position.x = this.boxDisplacement.x
        this.cylinderMesh.position.y = this.boxDisplacement.y
        this.cylinderMesh.position.z = this.boxDisplacement.z

        this.coneMesh.position.x = this.boxDisplacement.x
        this.coneMesh.position.y = this.boxDisplacement.y
        this.coneMesh.position.z = this.boxDisplacement.z

        this.polyhedronMesh.position.x = this.boxDisplacement.x
        this.polyhedronMesh.position.y = this.boxDisplacement.y
        this.polyhedronMesh.position.z = this.boxDisplacement.z

        // sets the box mesh position based on the displacement vector
        this.boxMesh.position.x = this.boxDisplacement.x
        this.boxMesh.position.y = this.boxDisplacement.y
        //this.boxMesh.position.z = this.boxDisplacement.z
        
    }

}

export { MyContents };