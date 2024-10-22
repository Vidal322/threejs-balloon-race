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

## Curved surfaces

### First Surface 

The set of control points is defining a flat surface. The resulting geometry is a simple flat rectangle, which will not show noticeable changes regardless of the number of samples. When you increase the number of samples, the flat surface continues to look the same because there is no curvature to interpolate.

When varying the weight of the point U,V=(0,0) to 5, 3, and 0.2, we observed that as the weight increased, the control point gained more influence over the shape of the surface, causing it to be "pulled" toward that point, resulting in greater deformation. With a weight of 5, the surface was visibly attracted to the point, creating a more pronounced curvature; with a weight of 3, the influence was less intense but still noticeable. However, with weights below 1, such as 0.2, the surface appeared to be "pushed away" from the point, as the "pull" exerted by the point was weaker. Repeating the test with other points yielded similar results: higher weights pulled the surface closer to the point, while lower weights, especially between 0 and 1, resulted in a surface that was farther away and smoother around the point.

The degree of a NURBS curve is the number of control points it interpolates minus 1. The order of a curve is the degree of the curve plus 1. Therefore, if the order of a curve is 1 (as it is currently in this.orderU and this.orderV), the degree of the curve will be 0, which means the curve will be linear.

### Second Surface

The second surface has an order of U=2 and V=1, meaning it has a quadratic curve in the U direction. With this setup, we can now observe noticeable differences when changing the number of samples. Increasing the number of samples allows for a smoother surface, especially in the
U direction, where the quadratic curve becomes more refined with higher sampling.

If the weight of the last control point [1.5, 1.5, 0.0] is increased to 10, the corresponding vertex on the surface will be the one located near these coordinates. This vertex will be strongly pulled toward the point [1.5, 1.5, 0.0], deforming the surface around that area and creating a more pronounced curvature around this point.

- (items describing main strong points)
- Scene
  - (Brief description of the created scene)
  - (relative link to the scene)
----
## Issues/Problems

- (items describing unimplemented features, bugs, problems, etc.)