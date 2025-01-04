import * as THREE from 'three';

class TextDisplay {
    constructor(spritesheetFont) {
        this.spritesheetFont = spritesheetFont;
        this.group = new THREE.Group(); // Group to hold all character quads
    }

    updateText(text) {
        if (this.spritesheetFont == null) {
            return;
        }

        // Clear previous characters
        while (this.group.children.length) {
            this.group.remove(this.group.children[0]);
        }

        const lines = text.split('\n');
        const lineHeight = 1.5; // Adjust as needed
        let offsetY = 0;

        for (const line of lines) {
            let offsetX = 0;
            for (const char of line) {
                const uvCoords = this.spritesheetFont.getUV(char);
                if (!uvCoords) continue; // Skip characters not in the spritesheet

                const { u_min, v_min, u_max, v_max } = uvCoords;

                // Create geometry and adjust its UV mapping
                const geometry = new THREE.PlaneGeometry(1, 1); // Adjust size
                const uv = geometry.attributes.uv.array;

                // Update UVs to map to the specific portion of the spritesheet
                uv[0] = u_min; uv[1] = v_max; // Bottom-left
                uv[2] = u_max; uv[3] = v_max; // Bottom-right
                uv[4] = u_min; uv[5] = v_min; // Top-left
                uv[6] = u_max; uv[7] = v_min; // Top-right
                geometry.attributes.uv.needsUpdate = true;

                // Create material and mesh
                const material = new THREE.MeshBasicMaterial({
                    map: this.spritesheetFont.texture,
                    transparent: true,
                });

                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.set(offsetX, offsetY, 0);
                this.group.add(mesh);

                offsetX += 1.1; // Character spacing
            }
            offsetY -= lineHeight; // Move to the next line
        }
    }

    getObject() {
        return this.group;
    }
}

export { TextDisplay };