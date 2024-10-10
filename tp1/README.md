# SGI 2024/2025 - TP1

## Group: T05G09

| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Inês Almeida         | 202004513 | up202004513@up.pt                |
| Pedro Vidal Marcelino     | 202108754 | up202108754@up.pt                |

----
## Project information

- **Title:** TP1 - ThreeJS Basics 

#### Cameras

The project implements the following cameras:
- Perspective Camera
- Orthographic Camera

Each of these cameras have to be defined and initialized in the `createCamera()` function which is run before rendering the scene. Each requires a different set of parameters to be defined:
- Perspective Camera: `fov`, `aspect`, `near`, `far`
- Orthographic Camera: `left`, `right`, `top`, `bottom`, `near`, `far`

The main difference in between these two cameras is the way they project the scene. The perspective camera projects the scene in a way that objects that are further away appear smaller since we're seeing the scene in a frustrum, whereas the orthographic camera projects the scene in a way that objects that are further away appear the same size as objects that are closer.

#### Geometric Transformations

- Changing the execution order of rotation and translation seems to not produce any noticeable differences. This happens because translation and rotation are independent of each other in the global space. This independence means that:
  - **Rotation** only affects the object's orientation, without altering its position in space.
  - **Translation** only changes the object's position, without affecting its orientation.

- Similarly, changing the execution order of scaling and translation also shows no visible difference. Scaling changes the object's size, while translation adjusts its position. Since these operations don't influence each other, the order in which they are applied doesn’t affect the outcome.

- (items describing main strong points)
- Scene
  - (Brief description of the created scene)
  - (relative link to the scene)
----
## Issues/Problems

- (items describing unimplemented features, bugs, problems, etc.)