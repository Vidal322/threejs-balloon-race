# SGI 2024/2025 - TP2

## Group T05G09

| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Inês Almeida         | 202004513 | up202004513@up.pt                |
| Pedro Vidal Marcelino     | 202108754 | up202108754@up.pt                |

----
## Project information

**Title:** TP2 - Development of a 3D graphics application

This project centered on designing and implementing a 3D graphics application using Three.js, complemented by the creation of a custom-themed 3D scene. The scene, carefully crafted to demonstrate the application’s capabilities, was defined in the YASF JSON format and showcased features such as hierarchical scene graph management, LOD optimization for efficient rendering, advanced texturing techniques, and buffer geometries. Interactive visualization tools further enhanced the experience, allowing real-time control and exploration of the scene.

### Scene

Our scene was inspired by the Subway Surfers game.

![Screenshot](screenshots/screenshot_1.jpg)
![Screenshot](screenshots/screenshot_2.jpg)
![Screenshot](screenshots/screenshot_3.jpg)
![Screenshot](screenshots/screenshot_5.jpg)
![Screenshot](screenshots/screenshot_6.jpg)

-----------------------------------------------------------

These screenshots showcase the vibrant and dynamic world of Subway Surfers, known for its fast-paced gameplay and immersive environments:

![Screenshot](screenshots/screenshot_7.jpg)
![Screenshot](screenshots/screenshot_8.jpg)

-----------------------------------------------------------

## sgi-tp2-base

The starting point of the second assignment of SGI.

## Getting started

Considering a code block (for instance class A.js), to load an JSON file (in the defined structure) call:

    let reader = new MyFileReader(app, this, *this.onSceneLoaded*);
    reader.open("<path to JSON file>");	

The last argument in the MyFileReader object call is the name of the method that is to be called when the JSON file is loaded and parsed.

Hence, In the same code block (for instance class A.js) add a function method with the following signature: 

    onSceneLoaded(data) {
        // do something with the data object
    }

This method is called once the JSON file is loaded and parsed successfully. This method single input argument, *data*, is an object containing the entire scene data object.

## Version

20241105v1