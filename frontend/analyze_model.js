import * as fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

// Setup Mock DOM since Three loaders expect it
const { JSDOM } = await import('jsdom');
const dom = new JSDOM(`<!DOCTYPE html>`);
global.window = dom.window;
global.document = window.document;
global.self = window;
global.Blob = window.Blob;
global.URL = window.URL;

// Read File
const fileData = fs.readFileSync('/Users/ayush/Syrus2026_Psuedocodes/frontend/public/models/city.glb');
const arrayBuffer = fileData.buffer.slice(fileData.byteOffset, fileData.byteOffset + fileData.byteLength);

const loader = new GLTFLoader();

// Node.js doesn't natively support Draco web workers easily, 
// so we'll just parse the structure. If it throws draco errors, we know it's draco.
loader.parse(
    arrayBuffer,
    '',
    (gltf) => {
        let meshCount = 0;
        let vCount = 0;
        
        gltf.scene.traverse(node => {
            if (node.isMesh) {
                meshCount++;
                node.geometry.computeBoundingBox();
                const b = node.geometry.boundingBox;
                console.log(`Mesh: ${node.name} position:`, node.position);
                console.log(`  BBox min: (${b.min.x}, ${b.min.y}, ${b.min.z})`);
                console.log(`  BBox max: (${b.max.x}, ${b.max.y}, ${b.max.z})`);
            }
        });
        
        console.log(`\nSuccess. Found ${meshCount} meshes.`);
    },
    (err) => {
        console.error('Parse error:', err);
    }
);
