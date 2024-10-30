# SGI 2024/2025 - TP1

## Group: T05G09

| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Inês Almeida         | 202004513 | up202004513@up.pt                |
| Pedro Vidal Marcelino     | 202108754 | up202108754@up.pt                |

----
## Project information

- **Title:** TP1 - ThreeJS Basics 

In this project, we dive into the world of 3D interactive graphics using Three.js, a powerful JavaScript library for rendering 3D scenes directly in the browser. The goal of the project was to develop practical skills in both fundamental and advanced computer graphics concepts.

Throughout, we explored creating and manipulating 3D objects, experimenting with transformations like rotation, scaling, and positioning. We also delved into the impact of lighting, textures, and interactive interfaces in bringing our scenes to life. Working with Three.js provided a hands-on framework to apply theoretical knowledge and see how different elements come together to create a cohesive, visually engaging application.

### Scene

Our scene meets all specified requirements, which are listed below:

- controllable cameras available in the interface
- a floor and four walls
- a table centered in the scene with a flat top, cylindrical legs, a plate, a circular cake with a missing slice, a candle in the center of the cake, and a flame on the candle
- diffuse materials applied to the room walls, specular material on the table legs, and a wooden texture on the table top
- two paintings on one wall featuring photographs of the two students
- a spotlight focused on the cake on the table
- a painting on the wall featuring the silhouette of a "beetle" created with curves and circular arcs
- a spiral spring placed on the table
- a newspaper modeled as a curved surface
- a jar composed of two curved surfaces, with a flower whose stem is a curved line
- shadows projected on certain objects and light sources in the scene

Final scene enhancements:

- Additional Furniture: Chairs, an armchair, a plant, a door, and a shelf with books and boxes.
- Fabric Simulation: Used NURBS to model transparent curtains, creating a fabric curl effect.
- Textures: Applied textures to furniture items and added a carpet.
- Lighting: Included a RectAreaLight to simulate light from the window and additional lights to emphasize the paintings and key objects.

## Observations

In this section, we present our observations and responses to the questions raised throughout the project.

### Cameras

The project implements the following cameras:
- Perspective Camera
- Orthographic Camera

Each of these cameras have to be defined and initialized in the `createCamera()` function which is run before rendering the scene. Each requires a different set of parameters to be defined:
- Perspective Camera: `fov`, `aspect`, `near`, `far`
- Orthographic Camera: `left`, `right`, `top`, `bottom`, `near`, `far`

The main difference in between these two cameras is the way they project the scene. The perspective camera projects the scene in a way that objects that are further away appear smaller since we're seeing the scene in a frustrum, whereas the orthographic camera projects the scene in a way that objects that are further away appear the same size as objects that are closer.

### Geometric Transformations

- Changing the execution order of rotation and translation seems to not produce any noticeable differences. This happens because translation and rotation are independent of each other in the global space. This independence means that:
  - **Rotation** only affects the object's orientation, without altering its position in space.
  - **Translation** only changes the object's position, without affecting its orientation.

- Similarly, changing the execution order of scaling and translation also shows no visible difference. Scaling changes the object's size, while translation adjusts its position. Since these operations don't influence each other, the order in which they are applied doesn’t affect the outcome.

## Issues/Problems

- (items describing unimplemented features, bugs, problems, etc.)