// --- Imports ---
import * as THREE from "https://cdn.skypack.dev/three@0.129.0/build/three.module.js";
import { OrbitControls } from "https://cdn.skypack.dev/three@0.129.0/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "https://cdn.skypack.dev/three@0.129.0/examples/jsm/loaders/GLTFLoader.js";

// Global references
let avatar;
let materials = {}; // We need this to store references to the materials
const textureLoader = new THREE.TextureLoader();
let controls;

// --- Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); 

// --- INITIALIZATION FUNCTION ---

function init() {
    // Set size to full window
    renderer.setSize(window.innerWidth, window.innerHeight); 
    
    // Attach renderer to the container
    const container = document.getElementById('viewer-container');
    if (container) {
        container.appendChild(renderer.domElement);
    } else {
        console.error("HTML element 'viewer-container' not found!");
        return;
    }

    camera.position.z = 3; 

    const ambientLight = new THREE.AmbientLight(0x404040, 3);
    scene.add(ambientLight);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; 

    loadAvatar();
    animate();
    
    window.addEventListener("resize", onWindowResize);
}

// --- Loading Logic ---

function loadAvatar() {
    const loader = new GLTFLoader();

    loader.load(
        '/static/assets/roblox_rig.glb', 
        (gltf) => {
            avatar = gltf.scene;
            scene.add(avatar);
            
            avatar.traverse((child) => {
                if (child.isMesh) {
                    const matName = child.material.name;
                    if (matName.startsWith('M_')) {

                        materials[matName] = child.material;
                        child.material.needsUpdate = true;
                    }
                }
            });
            
            applyDefaultAppearance();
            
            console.log('Avatar loaded. Applying textures via code.');
            
        },
        (xhr) => {
            console.log((xhr.loaded / xhr.total * 100).toFixed(1) + '% loaded');
        },
        (error) => {
            console.error('An error occurred loading the rig:', error);
        }
    );
}

// --- Texture Application Logic ---

function applyTexture(materialName, textureUrl) {
    if (materials[materialName]) {
        textureLoader.load(textureUrl, (texture) => {
            
            texture.flipY = false; 
            texture.colorSpace = THREE.SRGBColorSpace; 

            const targetMaterial = materials[materialName];
            
            // Clean up old map if it exists
            if (targetMaterial.map) {
                targetMaterial.map.dispose();
            }

            targetMaterial.map = texture;
            targetMaterial.transparent = true; 
            targetMaterial.blending = THREE.NormalBlending; 
            targetMaterial.needsUpdate = true;
            
        }, undefined, (error) => {
            console.error(`Error loading texture for ${materialName}:`, error);
        });
    } else {
        console.warn(`Material ${materialName} not found.`);
    }
}

function applyDefaultAppearance() {
    if (materials['M_Skin_Color']) {
        materials['M_Skin_Color'].color.set(0xEE8787);
    }

    applyTexture('M_Shirt_Texture', '/static/assets/shirt.png');
    
    applyTexture('M_Pants_Texture', '/static/assets/pants.png');

    applyTexture('M_Face_Decal', '/static/assets/face_default.png');
}


// --- Rendering Loop and Resizing ---

function animate() {
    requestAnimationFrame(animate);
    controls.update(); 
    if (avatar) {
        avatar.rotation.y += 0;
    }
    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Start the application when the page loads
window.onload = init;