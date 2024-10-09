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
    

        // room related attributes

        this.roomSceneEnabled = true
        this.lastRoomSceneEnabled = null
        this.roomSize = 15

        this.floorMesh = null
        this.floorEnabled = true
        this.lastFloorEnabled = null
        
        this.wallMesh = null
        this.wallsEnabled = true
        this.lastWallsEnabled = null
        this.walls = []


        // plane related attributes
        this.diffusePlaneColor = "#00ffff"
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


    buildFloor() {
        let plane = new THREE.PlaneGeometry(this.roomSize, this.roomSize);
        this.planeMaterial.side = THREE.DoubleSide
        this.floorMesh = new THREE.Mesh( plane, this.planeMaterial );
        this.floorMesh.rotation.x = -Math.PI / 2;
        //this.app.scene.add( this.planeMesh );
    }
    

    buildWalls() {
        let wallMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })
        let wall = new THREE.PlaneGeometry( this.roomSize,this.roomSize / 3);
        wallMaterial.side = THREE.DoubleSide

        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                let wallMesh = new THREE.Mesh(wall, wallMaterial)
                wallMesh.rotation.y = i * Math.PI/2

                wallMesh.position.y = this.roomSize / 6

                if (i == 0) {
                    wallMesh.position.z = - this.roomSize / 2 + this.roomSize * j
                }
                else {
                    wallMesh.position.x = - this.roomSize / 2 + this.roomSize * j
                }
                this.walls.push(wallMesh)
            }
        }
    
        
    }

    // buildTable() {
    //     this.buildTableLegs();
    //     this.buildTableTop();
    // }

    

    buildRoom() {
        this.buildFloor();
        this.buildWalls();
    //     this.buildTable();
    //     this.buildPlate();
    //     this.buildCake();
    //     this.buildCandle();
    //     this.buildFlame();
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

        this.buildRoom()
        // Create a Plane Mesh with basic material
        
        let plane = new THREE.PlaneGeometry( 10, 10 );
        this.planeMesh = new THREE.Mesh( plane, this.planeMaterial );
        this.planeMesh.rotation.x = -Math.PI / 2;
        this.planeMesh.position.y = -0;
        //this.app.scene.add( this.planeMesh );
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


    updateFloorIfRequired() {
        if (this.floorEnabled !== this.lastFloorEnabled) {
            this.lastFloorEnabled = this.floorEnabled
            if (this.floorEnabled) {
                this.app.scene.add(this.floorMesh)
            }
            else {
                this.app.scene.remove(this.floorMesh)
            }
        }
    }
    
    updateWallsIfRequired() {
        if (this.wallsEnabled !== this.walllsEnabled) {
            this.lastWallsEnabled = this.wallsEnabled
            if (this.wallsEnabled) {
                for (let i = 0; i < this.walls.length; i++) {
                    this.app.scene.add(this.walls[i])
                }
            }  
            else {
                for (let i = 0; i < this.walls.length; i++) {
                    this.app.scene.remove(this.walls[i])
                }
            }
        }
    }



    updateRoom() {
        if (this.roomSceneEnabled !== this.lastRoomSceneEnabled) {
            this.lastRoomSceneEnabled = this.roomSceneEnabled
            if (this.roomSceneEnabled) {
                this.floorEnabled = true
                this.wallsEnabled = true
            }
            else {
                this.floorEnabled = false
                this.wallsEnabled = false
            }
        }
        this.updateFloorIfRequired()
        this.updateWallsIfRequired()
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

        this.updateRoom()
        
        // sets the box mesh position based on the displacement vector
        // this.boxMesh.position.x = this.boxDisplacement.x
        // this.boxMesh.position.y = this.boxDisplacement.y
        // this.boxMesh.position.z = this.boxDisplacement.z
        
    }

}

export { MyContents };