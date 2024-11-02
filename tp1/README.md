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

Comment on the change in colors of the image on the plane... the "mixing" of the material color with the texture colors seems to be evident!

When the color of the material is changed to red we observe that the colors of the texture blend with the red tone, 
this is because the the diffuse color influences how the the mesh reflects appearance of the material.

Switching to Alternative 2, the color defined in this.diffusePlaneColor is no longer applied,
 meaning the material color doesn't mix with the texture. Instead, the texture's colors display with their original
hues, unaffected by any overlay of a diffuse color. This is because MeshLambertMaterial is specifically designed to
display the texture as it is.




Initial Observations:

1. Does the texture image appear entirely on the plane?

With the initiaç settings, the texture image appears on the entire plane, repetaing itself
as long as it fits inside the plane. This is because of the RepeatWrapping mode.

2. Does the original length/width ratio of the texture in the image appear to be maintained?

Yes, the texture mainting its original length-to-width ratio according to the line of code:
```js
    let planeTextureRepeatV = planeTextureRepeatU * planeUVRate * planeTextureUVRate;
```
Effect of Changing planeSizeV to 3:
When we reduce planeSizeV from 7 to 3, the plane itself becomes shorter along the vertical (V) direction,
reducing its height. However, since planeTextureRepeatV is dynamically calculated to maintain the texture's
aspect ratio, the texture still appears with its original proportions across the shorter plane,
though it occupies less physical area in the V direction due to the reduced plane size.

Setting planeSizeV back to 7 and Changing planeTextureRepeatU to 2.5:
Texture Repeat in Both Directions:
By setting planeTextureRepeatU to 2.5, the texture repeats 2.5 times horizontally across the plane. 
The calculation for planeTextureRepeatV still ensures that the texture's aspect ratio remains intact, 
so the texture now repeats multiple times both horizontally and vertically, but without distortion. 

Changing wrapS and wrapT to ClampToEdgeWrapping:
With ClampToEdgeWrapping, the texture stretches to the edges of the UV coordinates and stops,
with the outer edges of the texture clamped to the edges of the plane.

Changing wrapS and wrapT to MirroredRepeatWrapping:
Using MirroredRepeatWrapping, the texture repeats itself, however each reapeat is mirrored from the previous one.


Effect of Texture Rotation (rotation = 30 * Math.PI / 180):

Setting the texture rotation to 30 * Math.PI / 180 (which is 30 degrees) rotates the texture around the UV origin. 
This rotation results in the texture appearing tilted on the plane, with all its texels rotated by 30 degrees. 

Changing the rotation angle further, tilts the texture by that amount. 
At 90 degrees, the texture is prependicular to its original position and at 180 it is inverted.
Each rotation changes how the texture pattern aligns with the plane's geometry.

Rotation About a Different Point:

Setting the center of rotation of the texture to the center of the texture image, can create a more balanced 
rotation effect, where the texture spins around its center instead of the bottom left corner.