import { Pane } from 'tweakpane';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';

const pane = new Pane();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  35,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);

camera.position.z = 100;
camera.position.y = 5;

const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);

// SUN
const sunMaterial = new THREE.MeshBasicMaterial({
  color: 0xfff700,
});
const sun = new THREE.Mesh(sphereGeometry, sunMaterial);
sun.scale.setScalar(5);
scene.add(sun);

// EARTH
const earthMaterial = new THREE.MeshBasicMaterial({
  color: 'blue',
});
const earth = new THREE.Mesh(sphereGeometry, earthMaterial);
earth.position.x = 10;
scene.add(earth);

// MOON
const moonMaterial = new THREE.MeshBasicMaterial({
  color: 'grey',
});
const moon = new THREE.Mesh(sphereGeometry, moonMaterial);
moon.scale.setScalar(0.3);
moon.position.x = 2;
earth.add(moon);

scene.add(camera);

// Add renderer
const canvas = document.querySelector('canvas.threejs');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Add controller
const controller = new OrbitControls(camera, canvas);

// Add renderer to page
document.body.appendChild(renderer.domElement);

// Add timer
const timer = new THREE.Timer();
const renderLoop = () => {
  earth.rotation.y += 0.01;

  const elapsedTime = timer.getElapsed();
  earth.position.x = Math.sin(elapsedTime) * 10
  earth.position.z = Math.cos(elapsedTime) * 10
  
  moon.position.x = Math.sin(elapsedTime) * 2
  moon.position.z = Math.cos(elapsedTime) * 2

  //------------------------------
  controller.update();
  timer.update();
  // const delta = timer.getDelta();

  renderer.render(scene, camera);

  window.requestAnimationFrame(renderLoop);
};

renderLoop();

// Sync with size page
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;

  // Use this for any change of parameters
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});
