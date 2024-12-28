import * as THREE from 'three';

class MyRoute {
  /**
   * Constructs a route using key points
   * @param {THREE.Vector3[]} keyPoints - An array of 3D points defining the route
   * @param {boolean} [closed=false] - Whether the route is a closed loop
   */
  constructor(keyPoints, closed = false) {
    if (!Array.isArray(keyPoints) || keyPoints.length < 2) {
      throw new Error('MyRoute requires at least two key points.');
    }

    this.keyPoints = keyPoints; // Store the route's key points
    this.closed = closed; // Define if the route loops back on itself

    // Create a CatmullRomCurve3 for smooth interpolation
    this.curve = new THREE.CatmullRomCurve3(keyPoints, closed);

    // Generate a visual representation for debugging (optional)
    this.line = this.createRouteLine();
  }

  /**
   * Creates a visual representation of the route as a line
   * @returns {THREE.Line} - The line representing the route
   */
  createRouteLine() {
    const points = this.curve.getPoints(100); // Interpolated points along the curve
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color: 0x00ffff });

    return new THREE.Line(geometry, material);
  }

  /**
   * Adds the route line to a THREE.Scene (for debugging purposes)
   * @param {THREE.Scene} scene - The scene to add the route line to
   */
  addToScene(scene) {
    scene.add(this.line);
  }

  /**
   * Gets the position on the route at a specific parameter `t`
   * @param {number} t - A parameter in the range [0, 1] indicating the progress along the route
   * @returns {THREE.Vector3} - The position on the route
   */
  getPositionAt(t) {
    return this.curve.getPointAt(t); // Returns the interpolated position
  }

  /**
   * Gets the tangent (direction) on the route at a specific parameter `t`
   * @param {number} t - A parameter in the range [0, 1] indicating the progress along the route
   * @returns {THREE.Vector3} - The tangent vector at the specified point
   */
  getTangentAt(t) {
    return this.curve.getTangentAt(t); // Returns the tangent vector
  }

  /**
   * Gets evenly spaced key points along the route
   * @param {number} divisions - Number of divisions along the route
   * @returns {THREE.Vector3[]} - Array of evenly spaced points
   */
  getEvenlySpacedPoints(divisions) {
    return this.curve.getSpacedPoints(divisions);
  }
}

export { MyRoute };
