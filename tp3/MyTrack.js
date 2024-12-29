import * as THREE from 'three';

class MyTrack {
  /**
   * Constructs a track based on a CatmullRomCurve3
   * @param {THREE.Vector3[]} controlPoints - Points defining the track's shape
   * @param {object} options - Configuration options for the track
   * @param {number} [options.segments=100] - Number of segments in the track geometry
   * @param {number} [options.width=1] - Width (radius) of the track
   * @param {boolean} [options.closed=false] - Whether the track is a closed loop
   * @param {THREE.Material} [options.material=null] - Material to use for the track
   */
  constructor(controlPoints, options = {}) {
    this.controlPoints = controlPoints; // Array of THREE.Vector3 points
    this.segments = options.segments || 100;
    this.width = options.width || 1;
    this.closed = options.closed || false;

    // Default material if none is provided
    if (options.material) {
      this.material = options.material;
    } else {
      const textureLoader = new THREE.TextureLoader();
      this.texture = textureLoader.load("scene/textures/wood_track.jpg"); // Load a texture
      this.material = new THREE.MeshStandardMaterial({
        map: this.texture,
        side: THREE.DoubleSide,
      });
    }

    // Create the CatmullRomCurve3
    this.curve = new THREE.CatmullRomCurve3(this.controlPoints, this.closed);

    // Generate the track geometry and mesh
    this.mesh = this.createTrack();
  }

  /**
   * Creates the 3D geometry for the track
   * @returns {THREE.Mesh} - The track's mesh
   */
  createTrack() {
    // Generate the TubeGeometry for the track
    const geometry = new THREE.TubeGeometry(
      this.curve,
      this.segments,
      1.5,
      20, // Number of radial segments (smoothness)
      this.closed
    );

    // Create a Mesh using the geometry and material
    const mesh = new THREE.Mesh(geometry, this.material);

    // Flatten the track slightly (optional)
    mesh.position.set(0, 0, 0);
    mesh.scale.set(9, 1, 8);

    return mesh;
  }

  /**
   * Returns the track's CatmullRomCurve3 (useful for routes or animations)
   * @returns {THREE.CatmullRomCurve3} - The curve representing the track
   */
  getCurve() {
    return this.curve;
  }

  /**
   * Adds the track to a THREE.Scene
   * @param {THREE.Scene} scene - The scene to add the track to
   */
  addToScene(scene) {
    scene.add(this.mesh);
  }
}

export { MyTrack };
