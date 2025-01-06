import * as THREE from 'three';

class MyFirework {
    constructor(app, scene) {
        this.app = app;
        this.scene = scene;

        this.done = false;
        this.dest = [];

        this.vertices = null;
        this.colors = null;
        this.geometry = null;
        this.points = null;

        // Choose a random color for the firework at creation
        const possibleColors = [
            new THREE.Color(0xffff00), // Yellow
            new THREE.Color(0xff0000), // Red
            new THREE.Color(0x00ff00), // Green
            new THREE.Color(0x0000ff), // Blue
            new THREE.Color(0xffa500), // Orange
            new THREE.Color(0xff69b4), // Pink
            new THREE.Color(0x800080), // Purple
        ];
        const randomColor = possibleColors[Math.floor(Math.random() * possibleColors.length)];

        this.material = new THREE.PointsMaterial({
            size: 0.5, // Larger particle size
            color: randomColor, // Assign the random color here
            opacity: 1,
            vertexColors: true,
            transparent: true,
            depthTest: false,
        });

        this.height = 20; // Initial height
        this.speed = 60;

        this.launch();
    }

    /**
     * Compute particle launch
     */
    launch() {
        let color = new THREE.Color();
        color.setHSL(THREE.MathUtils.randFloat(0.1, 0.9), 1, 0.9);
        let colors = [color.r, color.g, color.b];

        // Scale height and distance for larger explosions
        const explosionFactor = THREE.MathUtils.randFloat(1.5, 3); // Scaling multiplier
        this.height *= explosionFactor;

        let x = THREE.MathUtils.randFloat(-10 * explosionFactor, 10 * explosionFactor);
        let y = THREE.MathUtils.randFloat(this.height * 0.9, this.height * 1.1);
        let z = THREE.MathUtils.randFloat(-10 * explosionFactor, 10 * explosionFactor);

        this.dest.push(x, y, z);

        let vertices = [0, 0, 0];

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3));
        this.points = new THREE.Points(this.geometry, this.material);
        this.points.castShadow = true;
        this.points.receiveShadow = true;
        this.app.scene.add(this.points);
        console.log('Firework launched with height and distance scaled by:', explosionFactor);
    }

    /**
     * Compute explosion
     * @param {*} origin
     * @param {*} n
     * @param {*} rangeBegin
     * @param {*} rangeEnd
     */
    explode(origin, n, rangeBegin, rangeEnd) {
        if (!origin || origin.length < 3) {
            console.error('Explosion failed: invalid origin.');
            return;
        }

        this.app.scene.remove(this.points);
        this.geometry.dispose();

        const vertices = [];
        const colors = [];
        this.velocities = [];

        // Choose a random color for the explosion
        const possibleColors = [
            new THREE.Color(0xffff00), // Yellow
            new THREE.Color(0xff0000), // Red
            new THREE.Color(0x00ff00), // Green
            new THREE.Color(0x0000ff), // Blue
            new THREE.Color(0xffa500), // Orange
            new THREE.Color(0xff69b4), // Pink
            new THREE.Color(0x800080), // Purple
        ];
        const explosionColor = possibleColors[Math.floor(Math.random() * possibleColors.length)];

        for (let i = 0; i < n; i++) {
            const theta = THREE.MathUtils.randFloat(0, Math.PI * 2);
            const phi = THREE.MathUtils.randFloat(0, Math.PI);
            const radius = THREE.MathUtils.randFloat(rangeBegin, rangeEnd);

            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.cos(phi);
            const z = radius * Math.sin(phi) * Math.sin(theta);

            vertices.push(origin[0] + x, origin[1] + y, origin[2] + z);
            colors.push(explosionColor.r, explosionColor.g, explosionColor.b);

            const speedFactor = THREE.MathUtils.randFloat(0.5, 1); // Adjusted initial speed
            this.velocities.push(new THREE.Vector3(x, y, z).normalize().multiplyScalar(speedFactor));
        }

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3));

        this.points = new THREE.Points(this.geometry, this.material);
        this.app.scene.add(this.points);

        console.log('Explosion created with particles and color:', explosionColor);
    }

    /**
     * Cleanup the firework
     */
    reset() {
        console.log('Firework reset.');
        this.app.scene.remove(this.points);
        this.dest = [];
        this.vertices = null;
        this.colors = null;
        this.geometry = null;
        this.points = null;
    }

    /**
     * Update firework state
     * @returns
     */
    update() {
        if (this.points && this.geometry) {
            const verticesAtribute = this.geometry.getAttribute('position');
            const vertices = verticesAtribute.array;
            const count = verticesAtribute.count;

            // Update particle positions
            for (let i = 0; i < vertices.length; i += 3) {
                vertices[i] += (this.dest[i] - vertices[i]) / this.speed;
                vertices[i + 1] += (this.dest[i + 1] - vertices[i + 1]) / this.speed;
                vertices[i + 2] += (this.dest[i + 2] - vertices[i + 2]) / this.speed;
            }
            verticesAtribute.needsUpdate = true;

            // Check if a single particle has reached its destination
            if (count === 1) {
                if (Math.abs(vertices[1] - this.dest[1]) < 0.5) {
                    this.explode(vertices, 20, this.height * 0.2, this.height * 0.8); // Larger explosion
                    return;
                }
            }

            // Exploded particles
            if (count > 1) {
                this.material.opacity -= 0.01;
                this.material.needsUpdate = true;
            }

            // Remove particles when opacity reaches zero
            if (this.material.opacity <= 0) {
                this.reset();
                this.done = true;
            }
        }
    }
}

export { MyFirework };
