# SGI 2024/2025 - TP1

## Group: T05G09

| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Inês Almeida         | 202004513 | up202004513@up.pt                |
| Pedro Vidal Marcelino     | 202108754 | up202108754@up.pt                |

----
## Illumination

### Lighting materials and model

Changing the position of the light source from (0, 20, 0) Changing the position of the light source from (0, 20, 0) to (0, -20, 0) caused the plane, the top face, and the side faces of the cube to no longer be illuminated.

With the light source at (0, 2, 0) and an intensity of 5, the plane becomes very brightly illuminated, but the top and side faces of the cube remain unlit.

----

By setting this.diffusePlaneColor = "rgb(0,0,0)", the diffuse component of the plane's material is effectively removed, causing the plane to appear dark in areas where it would typically reflect diffuse light.

With this change, the only lighting components affecting the plane are:

- Ambient light (if present), which provides a uniform level of illumination across the surface.
- Specular highlights, which create bright spots on areas that directly reflect the light source.

----

By setting this.planeShininess = 400, the shininess of the plane's material is significantly increased, affecting the appearance of specular highlights. With this high shininess value, the specular reflections become more concentrated and sharper, resulting in smaller, more intense bright spots on the plane where the light source is directly reflected. This gives the plane a polished or glossy look, as the specular highlights are now less diffused.

Experimenting with different values shows a range of effects. Lower values (e.g., 30) cause the specular highlights to spread out more, appearing softer and more diffused, which gives the plane a more matte appearance. Higher values (e.g., 600) produce even smaller, more focused highlights, creating an even glossier, mirror-like effect.

----

Upon changing the distance parameter from 0 to 15 in the PointLight, the scene becomes noticeably darker. With distance = 0, the light illuminates all objects in the scene regardless of distance. However, setting distance = 15 limits the light's reach, so only objects within 15 units of the light source receive direct illumination, causing distant areas and objects to appear darker or unlit.

By resetting distance to 0 and increasing decay from 0 to 2, the scene gradually becomes darker with distance: decay = 0 provides uniform lighting, while decay = 2 creates a strong falloff, making distant objects appear increasingly dim.