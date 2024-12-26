import * as THREE from 'three';

class MyTrackBuilder {
  constructor(app) {
    this.app = app;
  }

  /**
   * Builds a flat track based on the given control points and material
   * @param {THREE.Vector3[]} controlPoints - An array of THREE.Vector3 points that define the path
   * @param {THREE.Material} material - A material for the track mesh
   * @param {object} options - Configuration options for the track
   * @param {number} [options.segments=100] - Number of segments for the TubeGeometry
   * @param {number} [options.width=1] - Width (radius) of the tube
   * @param {boolean} [options.closedCurve=false] - Whether the curve should be closed
   * @param {boolean} [options.showWireframe=true] - Whether to show the wireframe
   * @param {boolean} [options.showMesh=true] - Whether to show the mesh
   * @param {boolean} [options.showLine=true] - Whether to show the line
   * @param {THREE.Material} [options.wireframeMaterial=null] - Material for the wireframe (optional)
   * @param {THREE.Material} [options.lineMaterial=null] - Material for the line (optional)
   */
  build(controlPoints, material, options = {}) {
    const {
      segments = 100,
      width = 1,
      closedCurve = false,
      showWireframe = true,
      showMesh = true,
      showLine = true,
      wireframeMaterial = new THREE.MeshBasicMaterial({
        color: 0x0000ff,
        opacity: 0.3,
        wireframe: true,
        transparent: true,
      }),
      lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 }),
    } = options;

    // Create the curve from the control points
    const path = new THREE.CatmullRomCurve3(controlPoints, closedCurve);

    // Create the geometry for the tube
    const geometry = new THREE.TubeGeometry(path, segments, width, 3, closedCurve);

    // Create the mesh
    const mesh = new THREE.Mesh(geometry, material);
    mesh.visible = showMesh;

    // Flatten the track by scaling it along the Y-axis
    mesh.scale.set(1, 0.2, 1);

    // Create the wireframe
    const wireframe = new THREE.Mesh(geometry, wireframeMaterial);
    wireframe.visible = showWireframe;

    // Flatten the wireframe by scaling it along the Y-axis
    wireframe.scale.set(1, 0.2, 1);

    // Create the line
    const points = path.getPoints(segments);
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(lineGeometry, lineMaterial);
    line.visible = showLine;

    // Flatten the line by scaling it along the Y-axis
    line.scale.set(1, 0.2, 1);

    // Group all the components together
    const track = new THREE.Group();
    track.add(mesh);
    track.add(wireframe);
    track.add(line);

    // Add the track to the scene
    this.app.scene.add(track);

    // Return the created track object
    return track;
  }
}

export { MyTrackBuilder };
