import * as THREE from 'three';
import { MyNurbsBuilder } from './MyNurbsBuilder.js';

// RoomBuilder.js
// This class is responsible for building the room scene and its objects
export class RoomBuilder {  

    constructor(app) {
        this.app = app;
        this.walls = null;
        this.table = null;
        this.armchair = null;

        this.builder = new MyNurbsBuilder();
        this.initTextures();
    }

    initTextures() {
        this.woodTexture = new THREE.TextureLoader().load('textures/wood_texture.jpeg');
    }

    /**
     * Wrapper function to build each of the room's objects
     */
    build() {
        this.buildWalls(0,0,0, 10, 6);  // x,y,z, width, height
        this.buildTable(0,0,0, 3, 2, 1);  // x,y,z, width, depth, height);
        this.buildArmchair(-3.5, 0, -3.5); // x,y,z 
        this.buildRug(0, 0.025, 0); // x,y,z
        this.buildChairs(0, 0, 0 ); // x,y,z
        this.buildShelves();
        this.buildPlant(-1.8, 0, -4.2); // x,y,z
        this.buildDoor(2.6, 0, -4.95); // x,y,z
        this.buildPortraits(0, 3.5,-4.9,2.7); // x,y,z, zSpacing
        this.buildWindow(0, 3.3, 4.95); // x,y,z
        this.buildSpiralSpring(-1, 1.15, -0.6); // x,y,z
        this.buildNewspaper(-2.8, 1, -4.1); // x,y,z
        this.buildJar(-4.7, 2.2, -0.90); // x,y,z
        this.buildFlower(-4.70, 2.2, -0.82); // x,y,z 
        this.buildFloor(0,0,0, 10, 10);  // x,y,z, width, depth
        this.buildCurtains(-0.1, 0.2, 4.75); //x,y,z   
        this.buildBeetlePainting(-4.95, 3.3, 3);  // x,y,z
    }
    
    buildFloor(x,y,z, width, depth) {
        const floorTexture = this.woodTexture;
        const floorMaterial = new THREE.MeshPhongMaterial({ color: "#D2B48C", 
            specular: "#777777", shininess: 10, map: floorTexture});

        const floor = new THREE.PlaneGeometry( width, depth );
        const floorMesh = new THREE.Mesh(floor, floorMaterial );
        floorMesh.rotation.x = -Math.PI / 2;
        floorMesh.position.set(x,y,z);
        floorMesh.receiveShadow = true;

        this.app.scene.add( floorMesh );
    }

    /**
     * builds the walls mesh with an assigned material 
     * and adds them to the scene with the correct position and rotation
     */
    buildWalls(x,y,z, width, height) {
        const wallTexture = new THREE.TextureLoader().load('textures/wall_texture.png');
        const wallMaterial = new THREE.MeshPhongMaterial({ color: "#f5f5f5", specular: 0x777777, shininess: 30, map: wallTexture });

        const wallTexture1 = new THREE.TextureLoader().load('textures/wall1.jpg');
        const wallMaterial1 = new THREE.MeshPhongMaterial({ color: "#f5f5f5", specular: 0x777777, shininess: 30, map: wallTexture1 });
    
        this.walls = new THREE.Group();
    
        const wallGeometry = new THREE.PlaneGeometry(width,height);
    
        const wall1 = new THREE.Mesh(wallGeometry, wallMaterial); // Front wall
        const wall2 = new THREE.Mesh(wallGeometry, wallMaterial1); // Back wall
        const wall3 = wall1.clone() // Left wall
        const wall4 = wall1.clone()// Right wall
    
        wall1.position.set(0, height/2, -width/2);  
        wall2.position.set(0, height/2, width/2);
        wall2.rotation.y = Math.PI;
        wall3.position.set(-width/2, height/2, 0);  
        wall3.rotation.y = Math.PI / 2; 
        wall4.position.set(width/2, height/2, 0);   
        wall4.rotation.y = -Math.PI / 2; 
        
        this.walls.add(wall1);
        this.walls.add(wall2);
        this.walls.add(wall3);
        this.walls.add(wall4);

        this.walls.position.set(x,y,z);

        this.setShadowsForGroup(this.walls);
        this.app.scene.add(this.walls);
    }
    

    /**
     * builds the table mesh with an assigned material
     * and adds it to the scene with the correct position and rotation
     */
    buildTable(x,y,z, width, depth, height) {

        this.table = new THREE.Group();
    
        const woodTexture = this.woodTexture;
        const tabconstopMaterial = new THREE.MeshPhongMaterial({ 
            color: "#D2B48C", 
            specular: "#111111", 
            shininess: 2, 
            map: woodTexture 
        });


        const tabconstopGeometry = new THREE.BoxGeometry(width, 0.2, depth);  // Width, Height, Depth
        const tabconstop = new THREE.Mesh(tabconstopGeometry, tabconstopMaterial);
        tabconstop.position.set(0, 1, 0);  
    
        const legMaterial = new THREE.MeshPhongMaterial({ color: "#d2b48c", specular: "#ffffff", shininess: 1, map: woodTexture });
        const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 1);  // RadiusTop, RadiusBottom, Height
    
        const legXSpacing = (width - 0.4) /2 ;
        const legZSpacing = (depth - 0.1) /2;
        const legHeight = height/2;

        // Four legs positioned at the corners of the tabconstop
        const leg1 = new THREE.Mesh(legGeometry, legMaterial); leg1.position.set(1.3, 0.5, 0.8);
        const leg2 = leg1.clone(); leg2.position.set(legXSpacing, legHeight, -legZSpacing);
        const leg3 = leg1.clone(); leg3.position.set(-legXSpacing, legHeight, legZSpacing);
        const leg4 = leg1.clone(); leg4.position.set(-legXSpacing, legHeight, -legZSpacing);

        this.table.add(tabconstop);
        this.table.add(leg1);
        this.table.add(leg2);
        this.table.add(leg3);
        this.table.add(leg4);
    
        this.setShadowsForGroup(this.table);
        this.table.position.set(x,y,z);
        this.app.scene.add(this.table);
    


        // ------ Add a Plate on the Table ------ //
        this.buildPlate(0, 1.12, 0);

        // ------ Add a Cake with a Missing Slice on the Plate ------ //
        this.buildCake(0, 1.35, 0);
    
        // ------ Add a Candle in the Middle of the Cake ------ //
        this.buildCandle(0, 1.55,0);

        // ------ Add a Flame on Top of the Candle ------ //
        this.buildFlame(0,1.67, 0);
    }
    
    buildPlate(x, y, z) {
        const plateGroup = new THREE.Group();

        const plateMaterial = new THREE.MeshPhongMaterial({ color: "#FFFFFF", specular: "#222222", shininess: 100 });

        // Main part of the plate
        const plateGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.05, 32);  
        const plate = new THREE.Mesh(plateGeometry, plateMaterial);
        plate.position.set(0, 0, 0); 
        plate.castShadow = true;
        plate.receiveShadow = true;
        plateGroup.add(plate);
    
        // Raised border of the plate
        const borderGeometry = new THREE.CylinderGeometry(0.55, 0.55, 0.02, 32);  
        const border = new THREE.Mesh(borderGeometry, plateMaterial);
        border.position.set(0, 0.035, 0);  // Slightly higher than the main part
        border.castShadow = true;
        border.receiveShadow = true;
        plateGroup.add(border);

        plateGroup.position.set(x, y, z);
        this.app.scene.add(plateGroup);
    }
    
    buildCake(x, y, z) {
        const cakeRadius = 0.5;
        const cakeHeight = 0.35;
        const cakeAngle = Math.PI * 7 / 4;
        const sliceAngle = 2 * Math.PI - cakeAngle;

        const cakeGroup = new THREE.Group();

        const cakeTexture = new THREE.TextureLoader().load('textures/cake_texture.jpg');
        cakeTexture.wrapS = THREE.RepeatWrapping;
        cakeTexture.wrapT = THREE.RepeatWrapping;
        cakeTexture.repeat.set(1, 1);
        const cakeMaterial = new THREE.MeshPhongMaterial({ color: "#672f0a", shininess: 1, map: cakeTexture });

        const cakeGeometry = new THREE.CylinderGeometry(cakeRadius, cakeRadius, cakeHeight, 32, 1, false, 0, cakeAngle);
        const cake = new THREE.Mesh(cakeGeometry, cakeMaterial);
        cake.position.set(0, 0, 0); 

        cakeGroup.add(cake);

        const sideCakeTexture = new THREE.TextureLoader().load('textures/side_cake_texture.jpeg');
        const sideCakeSliceMaterial = new THREE.MeshPhongMaterial({ color: "#a97b4c", shininess: 1, map: sideCakeTexture, side: THREE.DoubleSide });
        const sideCakeSliceGeometry = new THREE.PlaneGeometry(cakeRadius, cakeHeight, 1, 1);

        const sideCakeSlice1 = new THREE.Mesh(sideCakeSliceGeometry, sideCakeSliceMaterial);
        sideCakeSlice1.position.set(0, 0, cakeRadius / 2);
        sideCakeSlice1.rotation.y = -Math.PI / 2;

        const sideCakeSlice2 = sideCakeSlice1.clone();
        sideCakeSlice2.position.set(-Math.sin(sliceAngle) * cakeRadius / 2, 0, Math.cos(sliceAngle) * cakeRadius / 2);
        sideCakeSlice2.rotation.y = sliceAngle;


        // Add side cake slices to the group
        cakeGroup.add(sideCakeSlice1);
        cakeGroup.add(sideCakeSlice2);

        // Create the spotlight
        const spotlight = new THREE.SpotLight(0xffffff, 10);
        spotlight.position.set(0, 3, 0);
        spotlight.angle = Math.PI / 8;
        spotlight.penumbra = 0.2;
        spotlight.decay = 2;
        spotlight.distance = 5;

        spotlight.castShadow = true;
        spotlight.shadow.mapSize.width = 1024;
        spotlight.shadow.mapSize.height = 1024;
        spotlight.shadow.camera.near = 1;
        spotlight.shadow.camera.far = 5;
        spotlight.shadow.camera.fov = 30;

        spotlight.target.position.set(0, 1.15, 0); // Target the cake on the table
        cakeGroup.add(spotlight.target); // Add the spotlight target to the group
        cakeGroup.add(spotlight); // Add the spotlight to the group


        this.setShadowsForGroup(cakeGroup);
        cakeGroup.position.set(x, y, z);
        this.app.scene.add(cakeGroup);
}

    
    buildCandle(x, y, z) {
        const candleMaterial = new THREE.MeshPhongMaterial({ color: "#FFD700" });  
        const candleGeometry = new THREE.CylinderGeometry(0.02, 0.01, 0.1, 32);  
        const candle = new THREE.Mesh(candleGeometry, candleMaterial);
        candle.position.set(x, y, z);  
        candle.castShadow = true;
        candle.receiveShadow = true;
        this.app.scene.add(candle);
    }
    

    buildFlame(x, y, z) {
        const flameMaterial = new THREE.MeshPhongMaterial({ color: "#FFA500" });
        const flameGeometry = new THREE.ConeGeometry(0.02, 0.15, 32);
        const flame = new THREE.Mesh(flameGeometry, flameMaterial);
        flame.position.set(x, y, z);
        flame.castShadow = false; 
        this.app.scene.add(flame);
    
        // Add a light to represent the flame glow
        const flameLight = new THREE.PointLight(0xFFA500, 1.5, 0.5);  // Orange color, intensity, and small distance
        flameLight.position.set(x, y + 0.1, z);  
        flameLight.castShadow = true; 
    
        // Configure the shadow for the flame light
        flameLight.shadow.mapSize.width = 512; 
        flameLight.shadow.mapSize.height = 512;
        flameLight.shadow.camera.near = 0.1;   
        flameLight.shadow.camera.far = 0.5;
        flameLight.distance = 0.5; 
    
        this.app.scene.add(flameLight);
    }
    
    /**
     * builds the armchair mesh with an assigned material
     * and adds it to the scene with the correct position and rotation
     */
    buildArmchair(x,y,z) {
        const armchair = new THREE.Group();
        
        const armchairTexture = new THREE.TextureLoader().load('textures/rug.jpeg');
    
        // ------ Seat ------ //
        const seatMaterial = new THREE.MeshPhongMaterial({ color: "#9A867D", specular: "#555555", shininess: 50, map: armchairTexture });  
        const seatGeometry = new THREE.BoxGeometry(1.5, 0.5, 1.5); 
        const seat = new THREE.Mesh(seatGeometry, seatMaterial);
        seat.position.set(0, 0.25, 0);  
        armchair.add(seat);
    
        // ------ Backrest ------ //
        const backrestMaterial = new THREE.MeshPhongMaterial({ color: "#9A867D", specular: "#555555", shininess: 50, map: armchairTexture });  
        const backrestGeometry = new THREE.BoxGeometry(1.5, 1.5, 0.2);  
        const backrest = new THREE.Mesh(backrestGeometry, backrestMaterial);
        backrest.position.set(0, 0.75, -0.65);  
        armchair.add(backrest);
    
        // ------ Left Armrest ------ //
        const armrestMaterial = new THREE.MeshPhongMaterial({ color: "#9A867D", specular: "#555555", shininess: 50, map: armchairTexture });  
        const armrestGeometry = new THREE.BoxGeometry(0.2, 0.6, 1.5); 
        const leftArmrest = new THREE.Mesh(armrestGeometry, armrestMaterial);
        leftArmrest.position.set(-0.85, 0.5, 0);  
        armchair.add(leftArmrest);
    
        // ------ Right Armrest ------ //
        const rightArmrest = new THREE.Mesh(armrestGeometry, armrestMaterial);  
        rightArmrest.position.set(0.85, 0.5, 0);  
        armchair.add(rightArmrest);
    
        armchair.position.set(x,y,z);  
        armchair.rotation.y = Math.PI / 5;  
    
        // Set shadows for all parts in the armchair group
        this.setShadowsForGroup(armchair);
        this.app.scene.add(armchair);
    }
    

    

    /**
     * builds the rug mesh with an assigned material
     * and adds it to the scene with the correct position
     */
    buildRug(x,y,z) {

        const rugTexture = new THREE.TextureLoader().load("textures/carpet.jpg");
        const rugMaterial = new THREE.MeshPhongMaterial({ 
            color: "#f5f5f5",  
            specular: "#AAAAAA", 
            shininess: 10,
            map: rugTexture
        });
    
        const rugGeometry = new THREE.BoxGeometry(5.5, 0.05, 4.5);  
        const rug = new THREE.Mesh(rugGeometry, rugMaterial);
        
        rug.receiveShadow = true;
        rug.position.set(x,y,z);  
        
        this.app.scene.add(rug);
    }

    /**
     * builds the chairs mesh with an assigned material
     * and adds them to the scene with the correct position and rotation
     */
    buildChairs(x,y,z) {
        const chairs = new THREE.Group();
        
        const legsTexture = this.woodTexture;
        const legsMaterial = new THREE.MeshPhongMaterial({ color: "#d2b48c", specular: "#555555", shininess: 50, map: legsTexture });     
        const chairTexture = new THREE.TextureLoader().load('textures/fabric.jpeg');
        const chairMaterial = new THREE.MeshPhongMaterial({ color: "#B5A191", specular: "#555555", shininess: 50, map: chairTexture });  
        const seatGeometry = new THREE.BoxGeometry(1, 0.2, 1);  
        const backrestGeometry = new THREE.BoxGeometry(1, 1, 0.1);  
        const legGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.6);  
    
        const createChair = (x, z, rotation) => {
            const chair = new THREE.Group();
    
            // Seat
            const seat = new THREE.Mesh(seatGeometry, chairMaterial);
            seat.position.set(0, 0.4, 0);  
            chair.add(seat);
    
            // Backrest
            const backrest = new THREE.Mesh(backrestGeometry, chairMaterial);
            backrest.position.set(0, 0.8, -0.45); 
            chair.add(backrest);
    
            // Four legs
            const leg1 = new THREE.Mesh(legGeometry, legsMaterial); 
            leg1.position.set(0.4, 0.15, 0.4);

            const leg2 = leg1.clone(); 
            leg2.position.set(0.4, 0.15, -0.4);

            const leg3 = leg1.clone(); 
            leg3.position.set(-0.4, 0.15, 0.4);

            const leg4 = leg1.clone(); 
            leg4.position.set(-0.4, 0.15, -0.4);

    
            chair.add(leg1);
            chair.add(leg2);
            chair.add(leg3);
            chair.add(leg4);
            this.setShadowsForGroup(chair);

            chair.position.set(x, 0.2, z); 
            chair.rotation.y = rotation; 
    
            return chair;
        }
    
        const chair1 = createChair(0.6, 1, Math.PI);  
        const chair2 = createChair(-0.6, 1, Math.PI);  
        const chair3 = createChair(0.6, -1, 0);  
        const chair4 = createChair(-0.6, -1, 0);  
    
        chairs.add(chair1);
        chairs.add(chair2);
        chairs.add(chair3);
        chairs.add(chair4);
        chairs.position.set(x,y,z);

        this.app.scene.add(chairs);
    }
    

    /**
     * builds the shelves mesh with an assigned material
     * and adds them to the scene with the correct position and rotation
     */
    buildShelves() {

        const shelves = new THREE.Group();
        const shelfTexture = this.woodTexture;
        const shelfMaterial = new THREE.MeshPhongMaterial({ color: "#d2b48c", specular: "#555555", shininess: 50, map: shelfTexture }); 
        const shelfGeometry = new THREE.BoxGeometry(0.6, 0.1, 2.5);  
    
        const createShelf = (yPosition) => {
            const shelf = new THREE.Mesh(shelfGeometry, shelfMaterial);
            shelf.position.set(-4.7, yPosition, 0);
            shelf.receiveShadow = true;  // Allow shelves to receive shadows
            return shelf;
        };
    
        const shelf1 = createShelf(4.2);    // Top shelf
        const shelf2 = createShelf(3.2);   // Middle shelf
        const shelf3 = createShelf(2.2);  // Bottom shelf
    
        shelves.add(shelf1);
        shelves.add(shelf2);
        shelves.add(shelf3);
    
        this.app.scene.add(shelves);
    
        // ------ Decorations ------ //
    
        // Function to create multiple spheres
        const createSpheres = (count, positions) => {
            const sphereTexture = new THREE.TextureLoader().load('textures/sphere.png');
            const sphereMaterial = new THREE.MeshPhongMaterial({ color: "#FFD700", specular: "#AAAAAA", shininess: 50, map: sphereTexture });  // Gold color
            const sphereGeometry = new THREE.SphereGeometry(0.2, 32, 32); 
            const spheres = new THREE.Group();
    
            for (let i = 0; i < count; i++) {
                const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
                const pos = positions[i];
                sphere.position.set(pos.x, pos.y, pos.z);
                sphere.castShadow = true; 
                spheres.add(sphere);
            }
            this.app.scene.add(spheres);
        };
    
        const createBooks = (count, positions) => {
    
            const pageTexture = new THREE.TextureLoader().load('textures/page.jpg');
            const coverTexture = new THREE.TextureLoader().load('textures/cover.jpg'); 
        
            const bookMaterials = [
                new THREE.MeshPhongMaterial({ map: coverTexture }),
                new THREE.MeshPhongMaterial({ color: 0xf2f2f2, specular: 0x000000, map: pageTexture }), 
                new THREE.MeshPhongMaterial({ color: 0xf2f2f2, map: pageTexture }),  
                new THREE.MeshPhongMaterial({ color: 0xf2f2f2, map: pageTexture }),
                new THREE.MeshPhongMaterial({ map: coverTexture }), 
                new THREE.MeshPhongMaterial({ map: coverTexture })   
            ];
    
            const bookGeometry = new THREE.BoxGeometry(0.5, 0.75, 0.13);  
            const books = new THREE.Group();
        
            for (let i = 0; i < count; i++) {
                const book = new THREE.Mesh(bookGeometry, bookMaterials);
                const pos = positions[i];
    
                book.position.set(pos.x, pos.y, pos.z);
                book.castShadow = true;
                books.receiveShadow = true;
    
                if (pos.rotation) {
                    book.rotation.set(pos.rotation.x, pos.rotation.y, pos.rotation.z);
                }
                books.add(book);
            }
            this.app.scene.add(books);
        };
    
        // Function to create multiple boxes
        const createBoxes = (count, positions) => {
            const boxTexture = new THREE.TextureLoader().load('textures/box.png');
            const boxMaterial = new THREE.MeshPhongMaterial({ color: "#d2b48c", specular: "#555555", shininess: 50, map: boxTexture });  // Dark brown boxes
            const boxGeometry = new THREE.BoxGeometry(0.4, 0.3, 0.8);  
            const boxes = new THREE.Group();
    
            for (let i = 0; i < count; i++) {
                const box = new THREE.Mesh(boxGeometry, boxMaterial);
                const pos = positions[i];
                box.position.set(pos.x, pos.y, pos.z);
                box.castShadow = true;  // Allow boxes to cast shadows
                boxes.add(box);
            }
            this.app.scene.add(boxes);
        };
    
        // ------ Create decorations on the shelves ------ //
    
        // ---- Top Shelf ----
        createBoxes(2, [
            { x: -4.7, y: 4.4, z: 0.65 },     // First box
            { x: -4.7, y: 4.4, z: -0.65 }     // Second box
        ]);
    
        // ---- Middle Shelf ----
        createSpheres(1, [
            { x: -4.7, y: 3.45, z: 0.5},   
        ]);
    
        createBooks(3, [
            { x: -4.7, y: 3.6, z: -0.9 },   
            { x: -4.7, y: 3.6, z: -0.72},
            { x: -4.7, y: 3.6, z: -0.51, rotation: { x: 160, y: 0, z: 0 } },   
        ]);
    
        // ---- Bottom Shelf ----
        createBooks(6, [
            { x: -4.7, y: 2.6, z: 0 },   
            { x: -4.7, y: 2.6, z: 0.19 },
            { x: -4.7, y: 2.6, z: 0.40 },
            { x: -4.7, y: 2.6, z: 0.61 },
            { x: -4.7, y: 2.6, z: 0.82 },
            { x: -4.7, y: 2.6, z: -0.21, rotation: { x: -160, y: 0, z: 0 } },
        ]);
    }
    
    

    /**
     * builds the plant mesh with an assigned material
     * and adds it to the scene with the correct position and rotation
     */
    buildPlant(x,y,z) {

        const plant = new THREE.Group();
    
        // ------ Pot ------ //

        const potTexture = new THREE.TextureLoader().load('textures/jar.jpeg');
        const topTexture = new THREE.TextureLoader().load('textures/soil.jpg');

        const potMaterial = new THREE.MeshPhongMaterial({
        color: "#F5F5DC",
        specular: "#555555",
        shininess: 50,
        map: potTexture
        });

        const topMaterial = new THREE.MeshPhongMaterial({
        color: "#5C3317",
        specular: "#000000",
        shininess: 50,
        map: topTexture
        });

        const potGeometry = new THREE.CylinderGeometry(0.3, 0.3, 1, 32, 1, true);
        const potBody = new THREE.Mesh(potGeometry, potMaterial);
        potBody.position.set(0, 0.5, 0);

        const topGeometry = new THREE.CircleGeometry(0.3, 32);
        const potTop = new THREE.Mesh(topGeometry, topMaterial);
        potTop.rotation.x = -Math.PI / 2; 
        potTop.position.set(0, 1, 0);

        const pot = new THREE.Group();
        pot.add(potBody);
        pot.add(potTop);

        plant.add(pot);

        // ------ Leaves ------ //

        const leafTexture = new THREE.TextureLoader().load('textures/leaf.jpg');
        const leafMaterial = new THREE.MeshPhongMaterial({ color: "#228B22", specular: "#555555", shininess: 30, map: leafTexture});  
        const leafGeometry = new THREE.ConeGeometry(0.1, 1.5, 32);  
    
        // Function to create multiple leaves
        function createLeaves(count, positions) {
            const leaves = new THREE.Group();
            for (let i = 0; i < count; i++) {
                const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
                const pos = positions[i];
                leaf.position.set(pos.x, pos.y, pos.z); 
                leaf.rotation.set(pos.rotation.x, pos.rotation.y, pos.rotation.z); 
                leaves.add(leaf);
            }
            return leaves;
        }
    
        const leaves = createLeaves(7, [
            { x: -0.2, y: 1.3, z: 0.15, rotation: { x: 0, y: 0, z: Math.PI / 9 } },
            { x: 0.2, y: 1.3, z: 0.1, rotation: { x: 0, y: 0, z: -Math.PI / 8 } },
            { x: 0, y: 1.3, z: 0, rotation: { x: 0, y: 0, z: 0 } },
            { x: -0.2, y: 1.3, z: -0.15, rotation: { x: 0, y: 0, z: Math.PI / 9 } },
            { x: 0.2, y: 1.3, z: -0.1, rotation: { x: 0, y: 0, z: -Math.PI / 8 } },
            { x: 0, y: 1.3, z: -0.2, rotation: { x: -Math.PI / 8, y: 0, z: 0 } },
            { x: -0.2, y: 1.3, z: -0.02, rotation: { x: 0, y: 0, z: Math.PI / 8 } }
        ]);
    
        plant.add(leaves);

        plant.position.set(x,y,z);
        this.setShadowsForGroup(plant);

        this.app.scene.add(plant);
    }    
    
    //TODO: Trim around the room

    /**
     * builds the door mesh with an assigned material
     * and adds it to the scene with the correct position and rotation
     */
    buildDoor(x,y,z) {

        const door = new THREE.Group();
    
        // ------ Door Panel ------ //
        const doorTexture = this.woodTexture;
        const doorMaterial = new THREE.MeshPhongMaterial({ color: "#d2b48c", specular: "#555555", shininess: 50, map:doorTexture}); 
        const doorGeometry = new THREE.BoxGeometry(0.1, 3.75, 1.56);  // Adjusted dimensions to avoid scaling
        const doorPanel = new THREE.Mesh(doorGeometry, doorMaterial);
        doorPanel.position.set(0, 1.875, 0);  // Adjusted position to match new dimensions
    
        // ------ Doorknob  ------ //
        const knobMaterial = new THREE.MeshStandardMaterial({ color: "#FFD700", metalness: 1, roughness: 0.2 });
        const knobGeometry = new THREE.SphereGeometry(0.08, 32, 32);
        const knob = new THREE.Mesh(knobGeometry, knobMaterial);
        knob.position.set(0, 1.5, 0.65);  // Adjusted position to match new door dimensions
    
        door.add(doorPanel);
        door.add(knob);

        door.position.set(x,y,z);  
        door.rotation.y = Math.PI/2;
        
        this.app.scene.add(door);
    }



    /**
     * builds the paintings mesh with an assigned material
     * and adds them to the scene with the correct position and rotation
     */
    buildPortraits(x,y,z, zSpacing) {
        const paintings = new THREE.Group();
    
        const pedroTexture = new THREE.TextureLoader().load('textures/pedro_vidal.jpg');
        const inesTexture = new THREE.TextureLoader().load('textures/ines_almeida.jpg');

        const painting1 = this.createPortrait(-zSpacing,y,z, pedroTexture);  
        const painting2 = this.createPortrait(x, y, z, inesTexture);  
    
        paintings.add(painting1);
        paintings.add(painting2);
    
        this.app.scene.add(paintings);
    }
    
    createPortrait(x, y, z, texture) {
        const paintingGroup = new THREE.Group();
    
        const frameThickness = 0.1;
        const frameHeight = 1.2;
        const frameWidth = 1.2;
        const paintingThickness = 0.05;
        const paintingHeight = 1.1;
        const paintingWidth = 1.1;

        // Frame mesh
        const frameTexture = this.woodTexture;
        const frameMaterial = new THREE.MeshPhongMaterial({ color: "#D2B48C", specular: "#555555", shininess: 50, map: frameTexture }); 
        const frameGeometry = new THREE.BoxGeometry(frameThickness, frameHeight, frameWidth);  
        const frame = new THREE.Mesh(frameGeometry, frameMaterial);

        frame.position.set(0, 0, 0);
        frame.castShadow = true;
        frame.receiveShadow = true;
    
        // Painting mesh
            
        const paintingMaterial = new THREE.MeshPhongMaterial({ color: "#FFFFFF", specular: "#AAAAAA", shininess: 100, map: texture });
        const paintingGeometry = new THREE.BoxGeometry(paintingThickness, paintingHeight, paintingWidth);  
        const painting = new THREE.Mesh(paintingGeometry, paintingMaterial);

        painting.position.set(frameThickness / 2, 0, 0);
        painting.castShadow = true;
        painting.receiveShadow = true;
    
        paintingGroup.add(frame);
        paintingGroup.add(painting);
        paintingGroup.position.set(x, y, z);
        paintingGroup.rotation.y = 3 * Math.PI / 2;
    
        // Spotlight for the painting
        const spotlight = new THREE.SpotLight(0xffffff, 20);
        spotlight.position.set(x, y + 2.8, z + 1);
        spotlight.angle = Math.PI / 6;
        spotlight.penumbra = 0.2;
        spotlight.decay = 2;
        spotlight.distance = 5;
    
        // Set spotlight shadow properties
        spotlight.castShadow = true;
        spotlight.shadow.mapSize.width = 1024;
        spotlight.shadow.mapSize.height = 1024;
        spotlight.shadow.camera.near = 1;
        spotlight.shadow.camera.far = 5;
        spotlight.shadow.camera.fov = 30;
    
        // Set the spotlight target
        spotlight.target.position.set(x, y, z);
        this.app.scene.add(spotlight.target);
        this.app.scene.add(spotlight);
    
        return paintingGroup;
    }
    

    /**
     * builds a landscape in a "window" on another wall
     * and adds it to the scene with the correct position and rotation
     */
    buildWindow(x,y,z) {
        const windowGroup = new THREE.Group();

        // Initialize size variables
        const frameThickness = 0.1;
        const frameHeight = 3.5;
        const frameWidth = 4.5;
        const landscapeThickness = 0.05;
        const landscapeHeight = 3.4;
        const landscapeWidth = 4.4;

        const landscapeTexture = new THREE.TextureLoader().load('textures/landscape.jpeg');

        const frameTexture = this.woodTexture;
        const frameMaterial = new THREE.MeshStandardMaterial({ color: "#D2B48C", roughness: 0.7, metalness: 0.2, map: frameTexture });
        const landscapeMaterial = new THREE.MeshStandardMaterial({ map: landscapeTexture });

        const frameGeometry = new THREE.BoxGeometry(frameThickness, frameHeight, frameWidth);  
        const landscapeGeometry = new THREE.BoxGeometry(landscapeThickness, landscapeHeight, landscapeWidth);  

        const frame = new THREE.Mesh(frameGeometry, frameMaterial);
        frame.position.set(0, 0, 0);

        const landscape = new THREE.Mesh(landscapeGeometry, landscapeMaterial);
        landscape.position.set(frameThickness / 2, 0, 0);

        windowGroup.add(frame);
        windowGroup.add(landscape);
        
        windowGroup.position.set(x,y,z); 
        windowGroup.rotation.y = -3 * Math.PI / 2;
        
        this.app.scene.add(windowGroup);
    
        const rectLight = new THREE.RectAreaLight(0xffffff, 5, landscapeWidth, landscapeHeight);
        
        rectLight.position.set(0, 0, -0.3);
        rectLight.lookAt(0, 0, 0); 
    
        this.app.scene.add(rectLight);
    }

    buildBeetlePainting(x, y, z) {
        const paintingGroup = new THREE.Group();
    
        // Initialize size variables
        const frameThickness = 0.1;
        const frameHeight = 2.5;
        const frameWidth = 2;
        const paintingThickness = 0.05;
        const paintingHeight = 2.4;
        const paintingWidth = 1.9;
    
        const paintingTexture = new THREE.TextureLoader().load('textures/beetle_painting.jpg');
    
        const frameTexture = this.woodTexture;
        const frameMaterial = new THREE.MeshStandardMaterial({ color: "#D2B48C", roughness: 0.7, metalness: 0.2, map: frameTexture });
        const paintingMaterial = new THREE.MeshStandardMaterial({ map: paintingTexture });
    
        const frameGeometry = new THREE.BoxGeometry(frameThickness, frameHeight, frameWidth);  
        const paintingGeometry = new THREE.BoxGeometry(paintingThickness, paintingHeight, paintingWidth);  
    
        const frame = new THREE.Mesh(frameGeometry, frameMaterial);
        frame.position.set(0, 0, 0);
    
        const painting = new THREE.Mesh(paintingGeometry, paintingMaterial);
        painting.position.set(frameThickness / 2, 0, 0);
    
        paintingGroup.add(frame);
        paintingGroup.add(painting);
        
    
        // Spotlight setup
        const spotlight = new THREE.SpotLight(0xffffff, 20);
        spotlight.position.set(-3.95, 6.25, 3);
        spotlight.angle = Math.PI / 6;
        spotlight.penumbra = 0.2;
        spotlight.decay = 2;
        spotlight.distance = 5;
    
        spotlight.castShadow = true;
        spotlight.shadow.mapSize.width = 1024;
        spotlight.shadow.mapSize.height = 1024;
        spotlight.shadow.camera.near = 1;
        spotlight.shadow.camera.far = 5;
        spotlight.shadow.camera.fov = 30;
    
        // Targeting the spotlight at the painting
        spotlight.target.position.set(x, y, z);
        this.app.scene.add(spotlight.target);
        this.app.scene.add(spotlight);
    
        this.setShadowsForGroup(paintingGroup);
    
        // function to create arcs
        const createArc = (radius, startAngle, endAngle, positionX, positionY, positionZ) => {
            const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
            
            const curve = new THREE.ArcCurve(0, 0, radius, startAngle, endAngle, false);
            const points = curve.getPoints(50);
            
            const wheel3DCurve = new THREE.CatmullRomCurve3(
                points.map(p => new THREE.Vector3(p.x, p.y, 0))
            );
            
            const tubeGeometry = new THREE.TubeGeometry(wheel3DCurve, 64, 0.05, 8, false);
            
            const mesh = new THREE.Mesh(tubeGeometry, material);
            
            mesh.position.set(positionX, positionY, positionZ);
            mesh.rotation.set(0, Math.PI / 2, 0);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
    
            return mesh; 
        };

        paintingGroup.add(createArc(0.3, 0, Math.PI, 0.05, -0.3, -0.5)); 
        paintingGroup.add(createArc(0.3, 0, Math.PI, 0.05, -0.3, 0.5));  
        paintingGroup.add(createArc(0.8, 0, Math.PI / 2, 0.05, -0.3, 0));
        paintingGroup.add(createArc(0.4, Math.PI / 2, Math.PI, 0.05, 0.1, 0)); 
        paintingGroup.add(createArc(0.4, Math.PI / 2, Math.PI, 0.05, -0.3, 0.4)); 


        paintingGroup.position.set(x, y, z);
        this.app.scene.add(paintingGroup);
    
    }
    
    buildSpiralSpring(x,y,z) {
    
        const radius = 0.05; 
        const tubeRadius = 0.01;  
        const material = new THREE.MeshStandardMaterial({ 
            color: 0x888888, 
            metalness: 0.8, 
            roughness: 0.2 
        }); 
        const height = 0.2;  
        const turns = 6;  
        const segments = 200;  
    
        this.springCurve = new THREE.CatmullRomCurve3(
            Array.from({ length: segments + 1 }, (_, i) => {
                const angle = i / segments * turns * 2 * Math.PI;  
                const x = Math.cos(angle) * radius;
                const y = (i / segments) * height;
                const z = Math.sin(angle) * radius;
                return new THREE.Vector3(x, y, z);
            })
        );
    
        const springGeometry = new THREE.TubeGeometry(this.springCurve, segments, tubeRadius, 8, false);

        const springMesh = new THREE.Mesh(springGeometry, material);
    
        springMesh.position.set(x,y,z);  
        springMesh.rotation.z = Math.PI / 2;
        springMesh.castShadow = true;
        springMesh.receiveShadow = true;
        this.app.scene.add(springMesh);
    }
    
    
    buildNewspaper(x,y,z) {  

        const controlPoints = [];
        const orderU = 3; 
        const orderV = 1;
    
        const initialRadius = 0.5;  
        const height = 0.1;   
        const turns = 6.8;    
        const segments = 50; 
        const width = 2.0;   
        const expansion = 0.05; 
    
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * turns * Math.PI * 5;  
            const radius = initialRadius + i * expansion;  
    
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const z = i * height; 
    
            controlPoints.push([
                [x, y, z, 1],          
                [x, y, z + width, 1]    
            ]);
        }

        const surfaceData = this.builder.build(
            controlPoints, orderU, orderV, this.samplesU, this.samplesV, this.newspaperMaterial
        );


        const newspaperTexture = new THREE.TextureLoader().load('textures/newspaper.jpeg');  
        newspaperTexture.wrapS = newspaperTexture.wrapT = THREE.RepeatWrapping;
        newspaperTexture.anisotropy = 16;
        newspaperTexture.colorSpace = THREE.SRGBColorSpace;
        
        const newspaperMaterial = new THREE.MeshLambertMaterial({
            map: newspaperTexture,
            side: THREE.DoubleSide
        });

    
        const newspaperMesh = new THREE.Mesh(surfaceData, newspaperMaterial);
        newspaperMesh.scale.set(0.5, 0.5, 0.5);  
        newspaperMesh.position.set(x,y,z); 
        newspaperMesh.rotation.set(Math.PI / 6, -Math.PI / 6, 0);  
        newspaperMesh.castShadow = true;
        newspaperMesh.receiveShadow = true;
        this.app.scene.add(newspaperMesh);

    }


    buildJar(x,y,z) {
        const jarTexture = new THREE.TextureLoader().load('textures/jar.jpeg'); 
        jarTexture.wrapS = jarTexture.wrapT = THREE.RepeatWrapping;
        jarTexture.anisotropy = 16;
        jarTexture.colorSpace = THREE.SRGBColorSpace;
        
        const jarMaterial = new THREE.MeshLambertMaterial({
            map: jarTexture,
            side: THREE.DoubleSide
        });

        const jarGroup = new THREE.Group();

        const controlPoints = [
            // U = 0 (base do jarro)
            [
                [0, 0, 0, 1],    
                [0, 1, 0, 1],    
                [0, 2, 0, 1],    
                [0, 3, 0, 1]     
            ],
            // U = 1 (parte média)
            [
                [-0.5, 0, 0.5, 1],  
                [-0.5, 1, 0.5, 1],  
                [-1, 2, 0.5, 1],  
                [-1, 3, 0.5, 1]   
            ],

            [
                [0, 0, 1, 1],  
                [0, 1, 1, 1],  
                [0, 2, 1, 1],  
                [0, 3, 1, 1]   
            ]
        ];

        const orderU = 2;  
        const orderV = 3;  
        const samplesU = this.samplesU; 
        const samplesV = this.samplesV; 

        const surfaceData = this.builder.build(
            controlPoints, orderU, orderV, samplesU, samplesV, jarMaterial
        );
    
        const mesh1 = new THREE.Mesh(surfaceData, jarMaterial);
        mesh1.position.set(0, 0, 0);  
        mesh1.scale.set(0.2, 0.2, 0.2);    
        jarGroup.add(mesh1);

        const mesh2 = mesh1.clone();
        mesh2.rotation.y = Math.PI;
        mesh2.position.set(0, 0, 0.2);
        jarGroup.add(mesh2);

        jarGroup.position.set(x,y,z);
        this.app.scene.add(jarGroup);
    }

    // Estas 2 funções estão comentadas porque no enunciado pede para construir um jarro
    // com 2 metades, não percebemos se era suposto criar 2 estruturas separadas, mas como 
    // são identicas e simplificava o código optámos por clonar a primeira metade e rodá-la
    // para usar o código abaixo seria apenas necessário chamar os 2 buildHalfJar no buildJar 

    // buildHalfJar_1(jarMaterial) {

        
    //     const controlPoints = [
    //         // U = 0 (base do jarro)
    //         [
    //             [0, 0, 0, 1],    
    //             [0, 1, 0, 1],    
    //             [0, 2, 0, 1],    
    //             [0, 3, 0, 1]     
    //         ],
    //         // U = 1 (parte média)
    //         [
    //             [-0.5, 0, 0.5, 1],  
    //             [-0.5, 1, 0.5, 1],  
    //             [-1, 2, 0.5, 1],  
    //             [-1, 3, 0.5, 1]   
    //         ],

    //         [
    //             [0, 0, 1, 1],  
    //             [0, 1, 1, 1],  
    //             [0, 2, 1, 1],  
    //             [0, 3, 1, 1]   
    //         ]
    //     ];

    //     const orderU = 2;  
    //     const orderV = 3;  
    //     const samplesU = this.samplesU; 
    //     const samplesV = this.samplesV; 

    //     const surfaceData = this.builder.build(
    //         controlPoints, orderU, orderV, samplesU, samplesV, jarMaterial
    //     );
    
    //     const mesh = new THREE.Mesh(surfaceData, jarMaterial);
    //     mesh.position.set(-4.7, 2.2, -0.90);  
    //     mesh.scale.set(0.2, 0.2, 0.2);    
    //     this.app.scene.add(mesh);
    //     const mesh2 = mesh.clone();
    //     mesh2.rotation.y = Math.PI;
    //     mesh2.position.set(-4.7, 2.2, -0.70);
    //     this.app.scene.add(mesh2);
    // }

    // buildHalfJar_2(jarMaterial) { // TODO: obsoconsto?
    
    //     const controlPoints = [
    //         // U = 0 (base do jarro)
    //         [
    //             [0, 0, 0, 1],    
    //             [0, 1, 0, 1],    
    //             [0, 2, 0, 1],    
    //             [0, 3, 0, 1]     
    //         ],
    //         // U = 1 (parte média)
    //         [
    //             [0.5, 0, 0.5, 1], 
    //             [0.5, 1, 0.5, 1],  
    //             [1, 2, 0.5, 1],  
    //             [1, 3, 0.5, 1]   
    //         ],

    //         [
    //             [0, 0, 1, 1],  
    //             [0, 1, 1, 1],  
    //             [0, 2, 1, 1],  
    //             [0, 3, 1, 1]   
    //         ]
    //     ];

    //     const orderU = 2;  
    //     const orderV = 3;  
    //     const samplesU = this.samplesU; 
    //     const samplesV = this.samplesV; 

    //     const surfaceData = this.builder.build(
    //         controlPoints, orderU, orderV, samplesU, samplesV, jarMaterial
    //     );
    
    //     const mesh = new THREE.Mesh(surfaceData, jarMaterial);
    //     mesh.position.set(-4.7, 2.2, -0.85);  
    //     mesh.scale.set(0.2, 0.2, 0.2);    
    //     this.app.scene.add(mesh);
    // }

    // Auxiliar function to buildFlower, creates and returns the mesh for the center at a given position
    buildFlowerCenter(x,y,z) {
        const geometry = new THREE.CircleGeometry(0.03, 32);  
        const material = new THREE.MeshBasicMaterial({ color: 0xffff00 , side: THREE.DoubleSide});  
        const circle = new THREE.Mesh(geometry, material);
        circle.position.set(x,y,z);
        // circle.castShadow = true;
        // circle.receiveShadow = true;
        //this.app.scene.add(circle);

        return circle;
    }
 
    // Auxiliar function to buildFlower, creates and returns the mesh for the petals at a given position
    createPetals(x,y,z) {

        const petals = new THREE.Group();

        const material = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide });  // Cor vermelha para as pétalas
        const petalShape = new THREE.Shape();
        
        petalShape.moveTo(0, 0);  
        petalShape.quadraticCurveTo(0.5, 1, 0, 1);  
        petalShape.quadraticCurveTo(-0.5, 1, 0, 0);  
                
        const geometry = new THREE.ShapeGeometry(petalShape);
        
        const numPetals = 6;
        const radius = 0.13; 

        for (let i = 0; i < numPetals; i++) {
            const petal = new THREE.Mesh(geometry, material);

            petal.scale.set(0.1, 0.1, 0.1);  
            
            const angle = (i / numPetals) * 2 * Math.PI; 
            const xOffset = Math.cos(angle) * radius;  
            const yOffset = Math.sin(angle) * radius; 
            
            petal.position.set(x + xOffset, y + yOffset, z);  
            petal.rotation.z = angle + Math.PI / 2;  
            
            petals.add(petal);
        }

        return petals
    }
    
    // Auxiliar function to buildFlower, creates and returns the mesh for the stem at a given position
    createStem(x,y,z) {
        const material = new THREE.MeshBasicMaterial({ color: 0x008000 });  
    
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),   
            new THREE.Vector3(0.05, 0.8, 0), 
            new THREE.Vector3(0.15, 0.7, 0)
        ]);
    
        const tubeGeometry = new THREE.TubeGeometry(curve, 64, 0.01, 8, false); 
    
        const stem = new THREE.Mesh(tubeGeometry, material);  
    
        stem.position.set(x,y,z);  

        //this.app.scene.add(stem);

        return stem;

    }
    
    // builds and adds a flower with its stem centered at x,y,z
    buildFlower(x,y,z) {
        const flower = new THREE.Group();
        const center = this.buildFlowerCenter(0.15,0.7,0);  
        const petals = this.createPetals(0.15,0.7,0);        
        const stem =  this.createStem(0, 0, 0);         

        flower.add(center);
        flower.add(petals);
        flower.add(stem);
        this.setShadowsForGroup(flower);
        flower.position.set(x,y,z);
        flower.rotation.y = Math.PI / 2;

        this.app.scene.add(flower);
    }

    // builds and adds to the scene a rod to support the curtains and 2 sets of curtains spaced out spacing units
    // centered at position x,y,z
    buildCurtains(x,y,z, spacing = 3.8, rotation = 0) {
        const curtains = new THREE.Group();
        // Definir a textura e o material fora do createCurtain
        const curtainsTexture = new THREE.TextureLoader().load('textures/curtains.jpg'); 
        curtainsTexture.wrapS = curtainsTexture.wrapT = THREE.RepeatWrapping;
        curtainsTexture.anisotropy = 16;
        curtainsTexture.colorSpace = THREE.SRGBColorSpace;
    
        const curtainsMaterial = new THREE.MeshLambertMaterial({
            map: curtainsTexture,
            opacity: 0.7, 
            transparent: true, 
            side: THREE.DoubleSide, 
            depthWrite: false,
            blending: THREE.NormalBlending 
        });
        
        const curtain1 = new THREE.Group();
        const curtain2 = new THREE.Group();

        for (let i = x - spacing / 2; i >= x - spacing/2 - 1.6; i -= 0.4) {
            const curtainPiece = this.createCurtain(i, 0, 0, 1, curtainsMaterial);
            curtain1.add(curtainPiece);
        }

        for (let i = x + spacing / 2; i <= x + spacing/ 2 + 1.6; i += 0.4)  {
            const curtainPiece = this.createCurtain(i, 0, 0, 1, curtainsMaterial);
            curtain2.add(curtainPiece);
        }

        this.setShadowsForGroup(curtain1);
        this.setShadowsForGroup(curtain2);

        const rod = this.createCurtainRod(0, 5.1, 0, 7.5,0.05); // x,y,z, width, depth

        curtains.add(rod);
        curtains.add(curtain1);
        curtains.add(curtain2);

        curtains.position.set(x,y,z);
        curtains.rotation.y = rotation;
        this.setShadowsForGroup(curtains);

        this.app.scene.add(curtains);



    }
    
    createCurtain(x, y, z, scale = 1, material) {
        const controlPoints = [
            // U = 0 (base do jarro)
            [
                [0, 0, 0, 1],
                [0, 1.7, 0, 1],
                [0, 3.4, 0, 1],
                [0, 5.1, 0, 1]
            ],
            // U = 1 (parte média)
            [
                [0.1, 0, 0.3, 1],
                [0.1, 1.7, 0.3, 1],
                [0.1, 3.5, 0.3, 1],
                [0.1, 5.1, 0.3, 1]
            ],
            [
                [0.2, 0, 0, 1],
                [0.2, 1.7, 0, 1],
                [0.2, 3.5, 0, 1],
                [0.2, 5.1, 0, 1]
            ],
            [
                [0.3, 0, -0.3, 1],
                [0.3, 1.7, -0.3, 1],
                [0.3, 3.4, -0.3, 1],
                [0.3, 5.1, -0.3, 1]
            ],
            [
                [0.4, 0, 0, 1],
                [0.4, 1.7, 0, 1],
                [0.4, 3.4, 0, 1],
                [0.4, 5.2, 0, 1]
            ]
        ];
        const orderU = 4;
        const orderV = 3;
        const samplesU = this.samplesU;
        const samplesV = this.samplesV;
        
        const surfaceData = this.builder.build(
            controlPoints, orderU, orderV, samplesU, samplesV, material
        );
        
        const curtainMesh = new THREE.Mesh(surfaceData, material);
        curtainMesh.position.set(x, y, z);
        curtainMesh.scale.set(scale, scale, scale);

        return curtainMesh
    }

    createCurtainRod(x, y, z, length = 5, radius = 0.05) {

        const woodTexture = this.woodTexture;
        const material = new THREE.MeshPhongMaterial({ 
            color: "#D2B48C", 
            specular: "#111111", 
            shininess: 2, 
            map: woodTexture 
        });

        const geometry = new THREE.CylinderGeometry(radius, radius, length, 32);
        const rod = new THREE.Mesh(geometry, material);

        rod.rotation.z = Math.PI / 2;
        rod.position.set(x, y, z);

        return rod;
    }


    // Utility function to apply shadows to all meshes in a group
    setShadowsForGroup(group) {
        group.traverse((node) => {
            if (node.isMesh) {
                node.castShadow = true;
                node.receiveShadow = true;
            }
        });
    }
}
