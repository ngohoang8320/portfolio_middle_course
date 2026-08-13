import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import { Pane } from 'tweakpane';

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

// Add TextureLoader
const textureLoader = new THREE.TextureLoader();
const cubeTextureLoader = new THREE.CubeTextureLoader();

// Add Background Texture
cubeTextureLoader.setPath('/static/textures/cubeMap/');

// Add Textures
const sunTexture = textureLoader.load('/static/textures/2k_sun.jpg');
const mercuryTexture = textureLoader.load('/static/textures/2k_mercury.jpg');
const venusTexture = textureLoader.load(
  '/static/textures/2k_venus_atmosphere.jpg',
);
const earthTexture = textureLoader.load('/static/textures/2k_earth_daymap.jpg');
const marsTexture = textureLoader.load('/static/textures/2k_mars.jpg');
const moonTexture = textureLoader.load('/static/textures/2k_moon.jpg');
// const backgroundTexture = textureLoader.load(
//   '/static/textures/2k_stars_milky_way.jpg',
// );

const backgroundCubeMap = cubeTextureLoader.load([
  'px.png',
  'nx.png',
  'py.png',
  'ny.png',
  'pz.png',
  'nz.png',
]);

[
  (sunTexture,
  mercuryTexture,
  venusTexture,
  earthTexture,
  marsTexture,
  moonTexture),
].forEach((texture) => {
  texture.colorSpace = THREE.SRGBColorSpace;
});

scene.background = backgroundCubeMap;

const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);

// Add Material
const mercuryMaterial = new THREE.MeshStandardMaterial({
  map: mercuryTexture,
});
const venusMaterial = new THREE.MeshStandardMaterial({
  map: venusTexture,
});
const earthMaterial = new THREE.MeshStandardMaterial({
  map: earthTexture,
});
const marsMaterial = new THREE.MeshStandardMaterial({
  map: marsTexture,
});
const moonMaterial = new THREE.MeshStandardMaterial({
  map: moonTexture,
});

const sunMaterial = new THREE.MeshBasicMaterial({
  map: sunTexture,
});

const sun = new THREE.Mesh(sphereGeometry, sunMaterial);
sun.scale.setScalar(5);
scene.add(sun);

const planets = [
  {
    name: 'Mercury',
    radius: 0.5,
    distance: 10,
    speed: 0.01,
    material: mercuryMaterial,
    moons: [],
  },
  {
    name: 'Venus',
    radius: 0.8,
    distance: 15,
    speed: 0.007,
    material: venusMaterial,
    moons: [],
  },
  {
    name: 'Earth',
    radius: 1,
    distance: 20,
    speed: 0.005,
    material: earthMaterial,
    moons: [
      {
        name: 'Moon',
        radius: 0.3,
        distance: 3,
        speed: 0.015,
      },
    ],
  },
  {
    name: 'Mars',
    radius: 0.7,
    distance: 25,
    speed: 0.003,
    material: marsMaterial,
    moons: [
      {
        name: 'Phobos',
        radius: 0.1,
        distance: 2,
        speed: 0.02,
      },
      {
        name: 'Deimos',
        radius: 0.2,
        distance: 3,
        speed: 0.015,
        color: 0xffffff,
      },
    ],
  },
];

const createPlanet = (planet) => {
  const planetMesh = new THREE.Mesh(sphereGeometry, planet.material);
  planetMesh.scale.setScalar(planet.radius);
  planetMesh.position.x = planet.distance;
  return planetMesh;
};

const createMoon = (moon) => {
  const moonMesh = new THREE.Mesh(sphereGeometry, moonMaterial);
  moonMesh.position.x = moon.distance;
  moonMesh.scale.setScalar(moon.radius);
  return moonMesh;
};

const planetMeshes = planets.map((planet) => {
  // Create the mess
  const planetMesh = createPlanet(planet);

  // Add it our scene
  scene.add(planetMesh);

  // Loop through each moon and create the moon
  planet.moons.forEach((moon) => {
    const moonMesh = createMoon(moon);

    // Add the moon to planet
    planetMesh.add(moonMesh);
  });

  return planetMesh;
});

const ambientLight = new THREE.AmbientLight('white', 0.08);
const pointLight = new THREE.PointLight(0xffffff, 5, 0, 0);

scene.add(camera);
scene.add(ambientLight);
scene.add(pointLight);

// Add renderer
const canvas = document.querySelector('canvas.threejs');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Add controller
const controller = new OrbitControls(camera, canvas);

// Add renderer to page
document.body.appendChild(renderer.domElement);

const renderLoop = () => {
  planetMeshes.forEach((planet, index) => {
    planet.rotation.y += planets[index].speed;
    planet.position.x = Math.sin(planet.rotation.y) * planets[index].distance;
    planet.position.z = Math.cos(planet.rotation.y) * planets[index].distance;

    planet.children.forEach((moon, moonIndex) => {
      moon.rotation.y += planets[index].moons[moonIndex].speed;
      moon.position.x =
        Math.sin(moon.rotation.y) * planets[index].moons[moonIndex].distance;
      moon.position.z =
        Math.cos(moon.rotation.y) * planets[index].moons[moonIndex].distance;
    });
  });

  //------------------------------
  // const delta = timer.getDelta();
  controller.update();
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
