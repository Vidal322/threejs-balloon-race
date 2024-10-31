# SGI 2024/2025 - TP1

## Group T05G09

| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Inês Almeida         | 202004513 | up202004513@up.pt                |
| Pedro Vidal Marcelino     | 202108754 | up202108754@up.pt                |

----
## Illumination

### Light Sources
----
**Directional Light Source**

The second parameter of the `THREE.DirectionalLight` constructor represents the intensity of the light, measured in candelas (cd).   Increasing this parameter results in stronger illumination, making lit areas appear brighter.

----

With the light source positioned at `(0, 10, 0)`, the light comes directly from above, illuminating the top face of the object while leaving the side faces in shadow. As a result, only the upper surface is well-lit, and the lateral faces remain unilluminated. When the light source is moved to `(5, 10, 2)`, the light now comes from a different angle, not only illuminating the top face but also partially lighting the side faces that are facing the light's direction. However, the opposite faces remain in shadow, as they are still not directly exposed to the light.

By changing the light source's position to `(-5, 10, -2)`, the light now comes from the opposite side, illuminating the lateral faces that were previously in shadow, while the lateral faces that were illuminated in the previous position are now in shadow.

----

**Spot Light Source**

When we move the `SpotLight` to different positions, the area illuminated on the plane will change. For example:

- Directly above the plane: The light will shine directly down, and the plane will be evenly lit in the center.
- From an angle: The light will illuminate the plane from the side, creating shadows and highlighting certain areas based on the `SpotLight`’s direction and target.

----

Comparison of the 3 illuminated sides:

- Top face: Strongest and most direct illumination
- Side facing the `SpotLight`: Bright but less intense than the top face
- Third illuminated side: Weakest illumination, as it only receives indirect light

----

If we change the angle to 35º, we get similar results; however, the light no longer fully covers the top face.

----

When the penumbra value is changed to 0.2 (meaning 20%), the edges of the `SpotLight`'s cone become softer, resulting in a more gradual transition between light and shadow on the plane. We can see that the illuminated area on the top face of the cube begins to shrink, but this effect becomes even more pronounced with a penumbra of 0.7, along with a stronger softening effect. Finally, with a penumbra value of 1.0, the light has the softest edges possible, and the transition between light and shadow is very gradual, leading to the most diffused lighting on both the plane and cube, with no sharp shadows.

----

**Light Source "Rectangular Area"**

The `RectAreaLight` class in Three.js is used to create a rectangular area light that emits light across a rectangular surface. Unlike point lights or spotlights, which emit light from a single point, a `RectAreaLight` emits light from an entire area, making it useful for soft, evenly distributed lighting, especially for simulating large light sources like windows.

----

## Textures