# SGI 2024/2025 - TP1

## Group: T0xG0y

| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| John Doe         | 201901010 | ...                |
| Jane Doe         | 201901011 | ...                |

----
## Project information

- (items describing main strong points)
- Scene
  - (Brief description of the created scene)
  - (relative link to the scene)
----
## Issues/Problems

- (items describing unimplemented features, bugs, problems, etc.)

## Shadow Map Resolution

When we reduced the shadow map resolution to 1024x1024, the shadows became very pixelated and the quality of the shadows decreased significantly.


### Shadows related to the ground

The shadows projected by rectangles on other rectangles are well defined and have a good quality. The shadows projected on the floor are simillar to the ones projected on the rectangles.

The floor front face is not blocking the light even though it is configured to cast shadow.

However the back face is casting shadows preventing any light from reaching the rectangles on the other side.