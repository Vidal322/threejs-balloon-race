# SGI 2024/2025 - TP1

## Group T05G09

| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Inês Almeida         | 202004513 | up202004513@up.pt                |
| Pedro Vidal Marcelino     | 202108754 | up202108754@up.pt                |

----
## Project information

**Title:** TP1 - ThreeJS Basics 

In this project, we dive into the world of 3D interactive graphics using Three.js, a JavaScript library for rendering scenes directly in the browser. The goal of the project was to develop practical skills in fundamental and advanced computer graphics by creating and transforming 3D objects, adjusting rotation, scaling, and positioning, and exploring the impact of lighting, textures, and interactive interfaces. Working with Three.js provided a hands-on way to apply theoretical knowledge, showing how different elements come together to create a cohesive and visually engaging application.

### Scene

Our scene meets all specified requirements, which are listed below:

- controllable cameras available in the interface
- a floor and four walls
- a centered table with a cake with a missing slice on a plate, a candle in the center of the cake, and a flame on the candle
- diffuse materials applied to the room walls, specular material on the table legs, and a wooden texture on the table top
- two paintings on one wall featuring photographs of the two students
- a spotlight focused on the cake on the table
- a painting on the wall featuring the silhouette of a "beetle" created with curves and circular arcs
- a spiral spring placed on the table
- a newspaper modeled as a curved surface
- a jar composed of two curved surfaces, with a flower whose stem is a curved line
- shadows projected on certain objects and light sources in the scene

To enrich the final scene, we expanded on the initial requirements by adding furniture, decorations, and textures, creating a more immersive and visually engaging environment. The specific enhancements include:

- chairs with wound cylindrical legs
- two textures on the cake to reflect the cut slice
- an armchair
- a plant in a cylindrical pot with a top texture simulating soil and cone-shaped leaves
- a door and shelves featuring wood textures
- shelf decorations, including:
  - a decorative sphere
  - books with distinct textures for covers and pages
  - boxes
- a carpet
- textures applied to all objects for enhanced realism and detail
- transparent curtains modeled with NURBS, creating realistic fabric curls
- a RectAreaLight to mimic natural light coming through the window
- additional lights positioned to highlight paintings and key objects

These carefully crafted features brought our scene to life, making it both realistic and engaging. This project challenged our technical skills and let us tap into our creativity, resulting in a cohesive, immersive space that goes beyond the initial requirements.

![Screenshot](screenshots/screenshot_1.jpg)
![Screenshot](screenshots/screenshot_2.jpg)
![Screenshot](screenshots/screenshot_3.jpg)
![Screenshot](screenshots/screenshot_4.jpg)

----

## Observations

In this section, we present our observations and responses to the questions raised throughout the project.

### Cameras

The project implements the following cameras:
- Perspective Camera
- Orthographic Camera

Each of these cameras must be defined and initialized in the `createCamera()` function, which runs before rendering the scene. Each camera requires a different set of parameters:
- Perspective Camera: `fov`, `aspect`, `near`, `far`
- Orthographic Camera: `left`, `right`, `top`, `bottom`, `near`, `far`

The main difference between these two cameras is how they project the scene. The perspective camera projects the scene so that objects farther away appear smaller, creating a realistic depth effect, as we see the scene through a frustum.  In contrast, the orthographic camera, projects the scene so that objects that are farther away appear the same size as those closer to the camera.

----

### Geometric Transformations

Changing the execution order of rotation and translation does not produce noticeable differences in global space. This is because, in global space, translation and rotation are independent of each other:

- **Rotation** only affects the object's orientation, without altering its position in space.

- **Translation** only changes the object's position, without impacting its orientation.

Similarly, changing the execution order of scaling and translation shows no visible difference in global space. Scaling adjusts the object's size, while translation changes its position. Since these operations remain independent in global space, the order in which they are applied doesn’t affect the outcome.

----

### Illumination

**Lighting materials and model**

This exercise was developed in the `lighting` branch. Observations and details can be found [here](https://gitlab.up.pt/meic-sgi/sgi-2024-2025/t05/sgi-t05-g09/-/tree/lighting/tp1).

----

### Textures

The textures were explored in the `illumination/textures` branch, along with the light sources. For more, visit the branch [here](https://gitlab.up.pt/meic-sgi/sgi-2024-2025/t05/sgi-t05-g09/-/tree/illumination/textures/tp1).

----

### Curved Lines and Surfaces

The exploration of curved lines and surfaces is documented in the `curved_lines` branch. Access the branch for further insights [here](https://gitlab.up.pt/meic-sgi/sgi-2024-2025/t05/sgi-t05-g09/-/tree/curved_lines/tp1).

----

### Shadow projection

The implementation for the shadow projection exercises can be found in the dedicated branch [here](https://gitlab.up.pt/meic-sgi/sgi-2024-2025/t05/sgi-t05-g09/-/tree/shadows/tp1).

----

## Issues/Problems

The development of this project proceeded smoothly, without any significant issues, unimplemented features, or bugs worth noting.

----