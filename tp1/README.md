# SGI 2024/2025 - TP1

## Group: T0xG0y

| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| John Doe         | 201901010 | ...                |
| Jane Doe         | 201901011 | ...                |

----
## Project information

## Curved Lines

### QuadraticBezierCurve

The white polyline, composed of two straight segments and three vertices, corresponds to the hull of the quadratic Bézier curve. What is being drawn is simply the polygonal line connecting the three control points: the starting point, the control point, and the ending point of the curve.

The last lines of the initQuadraticBezierCurve function, when uncommented, define the process of rendering a quadratic Bézier curve. First, a convex hull is drawn by connecting the control points (starting point, control point, and ending point) with straight lines, visually representing the structure that influences the curve's shape. Then, the curve sampling process uses the QuadraticBezierCurve3 class to calculate intermediate points along the curve, ensuring a smooth representation by determining a set number of points to sample. These sampled points are then converted to geometry using BufferGeometry, and a green material is applied to this geometry, creating a visual representation of the curve. Finally, the curve is drawn at the origin of the coordinate system with the convex hull and curve centered. This results in the display of the Bézier curve with its associated control structure.

### CatmullRomCurve

When the number of samples is reduced to 4, the Catmull-Rom curve resembles a polygonal line, directly connecting the control points with straight segments, lacking smoothness. As the number of samples increases to 5, 7, and 10, the curve begins to smooth out, with the transitions between the points becoming more fluid and interpolated. With 20 samples, the curve appears completely smooth and continuous, with no visible straight lines.

In conclusion, while the number of control points influences the overall shape of the curve, the number of samples directly affects the curve's smoothness — more samples result in a more fluid interpolation.

- (items describing main strong points)
- Scene
  - (Brief description of the created scene)
  - (relative link to the scene)
----
## Issues/Problems

- (items describing unimplemented features, bugs, problems, etc.)