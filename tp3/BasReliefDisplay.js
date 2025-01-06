import * as THREE from 'three';

class BasReliefDisplay {
    /**
     * Constructs a bas-relief display.
     * @param {THREE.Scene} scene - The scene to which the bas-relief is added.
     * @param {string} rgbImagePath - Path to the RGB image.
     * @param {string} lgrayImagePath - Path to the LGray (depth) image.
     */
    constructor(scene, rgbImagePath, lgrayImagePath, position, rotation) {
        this.scene = scene;
        this.rgbImagePath = rgbImagePath;
        this.lgrayImagePath = lgrayImagePath;
        this.position = position;
        this.rotation = rotation;

        // Create the bas-relief display
        this.createBasRelief();
    }

    /**
     * Creates the bas-relief mesh and adds it to the scene.
     */
    createBasRelief() {
        // Plane geometry with subdivisions
        const planeGeometry = new THREE.PlaneGeometry(32.5, 24.5, 256, 256);

        // Load textures
        const loader = new THREE.TextureLoader();
        const rgbTexture = loader.load(this.rgbImagePath);
        const lgrayTexture = loader.load(this.lgrayImagePath);

        // Shader material for the bas-relief effect
        const material = new THREE.ShaderMaterial({
            uniforms: {
                rgbTexture: { value: rgbTexture },
                lgrayTexture: { value: lgrayTexture },
                reliefStrength: { value: 0.5 }, // Adjust depth of the bas-relief
            },
            vertexShader: `
                varying vec2 vUv;
                uniform sampler2D lgrayTexture;
                uniform float reliefStrength;

                void main() {
                    vUv = uv;
                    float depth = texture2D(lgrayTexture, uv).r; // Sample depth (LGray)
                    vec3 displacedPosition = position + normal * depth * reliefStrength;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
                }
            `,
            fragmentShader: `
                varying vec2 vUv;
                uniform sampler2D rgbTexture;

                void main() {
                    vec4 color = texture2D(rgbTexture, vUv); // Sample RGB texture
                    gl_FragColor = color;
                }
            `,
        });

        // Create the mesh and add it to the scene
        this.basRelief = new THREE.Mesh(planeGeometry, material);
        this.basRelief.position.x = this.position.x;
        this.basRelief.position.y = this.position.y; 
        this.basRelief.position.z = this.position.z;
        this.basRelief.rotation.y = Math.PI / this.rotation;
        this.scene.add(this.basRelief);
    }

    /**
     * Updates the bas-relief effect (if needed for animations).
     */
    update() {
        // Update logic can be added here if needed (e.g., animations)
    }
}

export { BasReliefDisplay };
