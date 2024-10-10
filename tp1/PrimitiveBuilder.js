import * as THREE from 'three';

// PrimitiveBuilder.js
// This class is responsible for building and updating the primitive meshes
export class PrimitiveBuilder {
    constructor(app) {
        this.app = app;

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
    }


    /**
     * builds the circle mesh with material assigned
     */
    buildCircle() {
        let circleMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })
        
        let circle = new THREE.CircleGeometry( this.boxMeshSize, 32);
        this.circleMesh = new THREE.Mesh( circle, circleMaterial );
    }

    /**
     * builds the sphere mesh with material assigned
     */
    buildSphere() {
        let sphereMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })
                let sphere = new THREE.SphereGeometry( this.boxMeshSize, 16, 16);
        this.sphereMesh = new THREE.Mesh( sphere, sphereMaterial );
    }

    /**
     * builds the cylinder mesh with material assigned
     */
    buildCylinder() {
        let cylinderMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })

        let cylinder  = new THREE.CylinderGeometry( this.boxMeshSize, this.boxMeshSize, this.boxMeshSize + 1, 32 );
        this.cylinderMesh = new THREE.Mesh( cylinder, cylinderMaterial );
    }

    /**
     * builds the cone mesh with material assigned
     */
    buildCone() {
        let coneMaterial = new THREE.MeshPhongMaterial({ color: "#ffff77",
            specular: "#000000", emissive: "#000000", shininess: 90 })
        let cone = new THREE.ConeGeometry( this.boxMeshSize, this.boxMeshSize + 1, 32 );
        this.coneMesh = new THREE.Mesh( cone, coneMaterial );
    }

    /**
     * builds the polyhedron mesh with material assigned
     */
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

    /**
     * wrapper function to build all primitives
     */
    build() {
        this.buildCircle()
        this.buildSphere()
        this.buildCylinder()
        this.buildCone()
        this.buildPolyhedron()
    }

    /**
     * wrapper function to update all primitives if required by GUI checkboxes
     */
    updateIfRequired() {
        this.updateCircleIfRequired()
        this.updateSphereIfRequired()
        this.updateCylinderIfRequired()
        this.updateConeIfRequired()
        this.updatePolyhedronIfRequired()
    }

    /**
     * updates the circle mesh if required by GUI checkbox
     */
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

    /**
     * updates the sphere mesh if required by GUI checkbox
     */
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

    /**
     * updates the cylinder mesh if required by GUI checkbox
     */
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

    /**
     * updates the cone mesh if required by GUI checkbox
     */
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

    /**
     * updates the polyhedron mesh if required by GUI checkbox
     */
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

}

export default PrimitiveBuilder;