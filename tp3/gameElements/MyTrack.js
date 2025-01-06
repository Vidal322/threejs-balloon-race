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
    this.closed = options.closed || true;
    this.showLine = options.showLine || false;
    //TODO: radial segments

    // Default material if none is provided
    if (options.material) {
      this.material = options.material;
    } else {
      const textureLoader = new THREE.TextureLoader();
      this.texture = textureLoader.load("assets/textures/wood_track.jpg"); // Load a texture
      this.material = new THREE.MeshStandardMaterial({
        map: this.texture,
        side: THREE.DoubleSide,
      });
    }
    
    this.scale = new THREE.Vector3(9,1,8);
    // multiply each control point by the scale
    this.controlPoints = this.controlPoints.map((point) => {
      return point.multiply(this.scale);
    });

    // Create the CatmullRomCurve3
    this.curve = new THREE.CatmullRomCurve3(this.controlPoints, this.closed);
    // Generate the track geometry and mesh
    this.object = this.createTrack();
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
      this.width,
      20,
      this.closed
    );

    // Create a Mesh using the geometry and material
    const mesh = new THREE.Mesh(geometry, this.material);

    // Flatten the track slightly (optional)
    mesh.position.set(0, 0, 0);
    mesh.scale.set(1, 0.1, 1);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    
    if (this.showLine) {
      const group = new THREE.Group();
      const points = this.curve.getPoints(this.segments);
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
      const line = new THREE.Line(lineGeometry, lineMaterial);
      line.position.set(0, 4, 0);
      group.add(line);
      group.add(mesh);
      return group;
    }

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
   * Finds the closest point on the track path to a given position.
   * @param {THREE.Vector3} position - The position to check.
   * @returns {THREE.Vector3} - The closest point on the track.
   */
  getClosestPoint(position, scene) {
    let closestPoint = null;
    let closestDistance = Infinity;

    // Create a horizontal projection of the input position
    const horizontalPosition = position.clone();
    horizontalPosition.y = 0; // Ignore vertical differences

    // Sample points along the path to approximate the closest point
    const segments = 50; // Increase for better accuracy
    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const point = this.curve.getPointAt(t); // Point on the path at parameter t
      
        // Ignore the Y-component of the path point for horizontal comparison
        const horizontalPoint = point.clone();
        horizontalPoint.y = 0;

        const distance = horizontalPoint.distanceTo(horizontalPosition);
        if (distance < closestDistance) {
            closestDistance = distance;
            closestPoint = horizontalPoint;
        }
      }
      return closestPoint;
    }
  }

export { MyTrack };
