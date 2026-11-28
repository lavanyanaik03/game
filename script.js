
import * as THREE from 'three';

// ============================================
// THE LAST NIGHT - HORROR SURVIVAL GAME
// Version 0.2
// ============================================

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030405);
scene.fog = new THREE.FogExp2(0x080a0c, 0.035);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.set(0, 1.7, 15);
camera.rotation.order = 'YXZ';

// RENDERER
const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.getElementById('game').prepend(renderer.domElement);

// ============================================
// LIGHTING
// ============================================

scene.add(new THREE.AmbientLight(0x35404b, 0.5));

const moonLight = new THREE.DirectionalLight(0x667788, 0.5);
moonLight.position.set(-5, 10, 5);
scene.add(moonLight);

// FLASHLIGHT
const flashlight = new THREE.SpotLight(
  0xffe9c4,
  100,
  30,
  Math.PI / 7,
  0.45,
  1.3
);

flashlight.position.set(0, 0, 0);
flashlight.target.position.set(0, 0, -1);

camera.add(flashlight);
camera.add(flashlight.target);
scene.add(camera);

let flashlightOn = true;

// ============================================
// MATERIALS
// ============================================

const wallMaterial = new THREE.MeshStandardMaterial({
  color: 0x34383b,
  roughness: 0.95
});

const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0x222629,
  roughness: 0.9
});

const darkMaterial = new THREE.MeshStandardMaterial({
  color: 0x111416,
  roughness: 1
});

const doorMaterial = new THREE.MeshStandardMaterial({
  color: 0x30251f,
  roughness: 0.9
});

// ============================================
// CREATE 3D OBJECTS
// ============================================

function createBox(x, y, z, w, h, d, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  scene.add(mesh);

  return mesh;
}

// ============================================
// HOSPITAL ENVIRONMENT
// ============================================

// Floor
createBox(0, -0.15, -6, 8, 0.3, 60, floorMaterial);

// Ceiling
createBox(0, 4.1, -6, 8, 0.3, 60, darkMaterial);

// Walls
createBox(-4, 2, -6, 0.3, 4, 60, wallMaterial);
createBox(4, 2, -6, 0.3, 4, 60, wallMaterial);

// Corridor ends
createBox(0, 2, -35, 8, 4, 0.3, wallMaterial);
createBox(0, 2, 23, 8, 4, 0.3, wallMaterial);

// Doors
for (let z = 10; z >= -24; z -= 9) {
  createBox(-3.78, 1.5, z, 0.12, 2.8, 2.5, doorMaterial);
  createBox(3.78, 1.5, z - 3, 0.12, 2.8, 2.5, doorMaterial);
}

// EXIT DOOR
const exitDoor = createBox(
  0, 1.5, -34.65,
  2.8, 3, 0.2,
  doorMaterial
);

// ============================================
// CEILING LIGHTS
// ============================================

const ceilingLights = [];

for (let z = 15; z >= -26; z -= 8) {

  const lamp = new THREE.PointLight(
    0x9baab0,
    3,
    10
  );

  lamp.position.set(0, 3.7, z);
  scene.add(lamp);

  ceilingLights.push(lamp);

  createBox(
    0, 3.91, z,
    1.5, 0.04, 0.45,
    new THREE.MeshBasicMaterial({
      color: 0x9baab0
    })
  );
}

// ============================================
// HOSPITAL KEY
// ============================================

const keyGroup = new THREE.Group();

const keyMaterial = new THREE.MeshStandardMaterial({
  color: 0xffc83d,
  emissive: 0xff9900,
  emissiveIntensity: 2
});

const keyRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.18, 0.045, 8, 20),
  keyMaterial
);

keyGroup.add(keyRing);

const keyStem = new THREE.Mesh(
  new THREE.BoxGeometry(0.06, 0.5, 0.06),
  keyMaterial
);

keyStem.position.y = -0.28;
keyGroup.add(keyStem);

keyGroup.position.set(2, 1.2, -7);
scene.add(keyGroup);

const keyLight = new THREE.PointLight(
  0xffa500,
  2,
  4
);

keyGroup.add(keyLight);

let hasKey = false;

// ============================================
// THE GHOST
// ============================================

const ghost = new THREE.Group();

const ghostMaterial = new THREE.MeshStandardMaterial({
  color: 0xdce7eb,
  transparent: true,
  opacity: 0.65,
  roughness: 0.3,
  emissive: 0x526b7a,
  emissiveIntensity: 0.5,
  depthWrite: false
});

// Ghost body
const body = new THREE.Mesh(
  new THREE.SphereGeometry(0.65, 24, 24),
  ghostMaterial
);

body.scale.set(0.9, 1.7, 0.65);
body.position.y = 0.3;
ghost.add(body);

// Ghost head
const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.38, 24, 24),
  ghostMaterial
);

head.position.y = 1.45;
ghost.add(head);

// Ghost eyes
const eyeMaterial = new THREE.MeshBasicMaterial({
  color: 0x8b0000
});

for (const x of [-0.14, 0.14]) {

  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 12),
    eyeMaterial
  );

  eye.position.set(x, 1.48, -0.34);
  ghost.add(eye);
}

// Ghost position
ghost.position.set(0, 0, -24);
ghost.visible = false;

scene.add(ghost);

let ghostActive = false;
const ghostSpeed = 1.15;

// ============================================
// GAME VARIABLES
// ============================================

const keys = {};

let yaw = 0;
let pitch = 0;

let isPlaying = false;
let gameStarted = false;
let gameOver = false;
let escaped = false;
let hadPointerLock = false;

const playerSpeed = 4.2;

const clock = new THREE.Clock();

const overlay = document.getElementById('overlay');
const objective = document.getElementById('objective');
const status = document.getElementById('status');
const message = document.getElementById('message');

const startButton = document.getElementById('startButton');
const ending = document.getElementById('ending');

// ============================================
// START GAME - FIXED
// ============================================

function startGame() {

  if (gameOver || escaped) return;

  gameStarted = true;
  isPlaying = true;

  overlay.classList.add('hidden');

  message.textContent = 'Find the hospital key...';

  if (renderer.domElement.requestPointerLock) {

    try {

      const request =
        renderer.domElement.requestPointerLock();

      if (request && request.catch) {
        request.catch(error => {
          console.log('Pointer lock unavailable:', error);
        });
      }

    } catch (error) {
      console.log('Pointer lock error:', error);
    }
  }
}

startButton.addEventListener('click', startGame);

// Allow retrying mouse lock by clicking the game
renderer.domElement.addEventListener('click', () => {

  if (
    gameStarted &&
    isPlaying &&
    document.pointerLockElement !== renderer.domElement
  ) {

    try {
      renderer.domElement.requestPointerLock();
    } catch (error) {
      console.log(error);
    }
  }
});

// Pause when ESC is pressed
document.addEventListener('pointerlockchange', () => {

  if (document.pointerLockElement === renderer.domElement) {

    hadPointerLock = true;
    isPlaying = true;
    overlay.classList.add('hidden');

  } else if (
    hadPointerLock &&
    gameStarted &&
    !gameOver &&
    !escaped
  ) {

    hadPointerLock = false;
    isPlaying = false;

    overlay.classList.remove('hidden');
    startButton.textContent = 'RESUME GAME';
  }
});

// ============================================
// MOUSE LOOK
// ============================================

document.addEventListener('mousemove', event => {

  if (
    !isPlaying ||
    document.pointerLockElement !== renderer.domElement
  ) return;

  yaw -= event.movementX * 0.002;
  pitch -= event.movementY * 0.002;

  pitch = Math.max(-1.45, Math.min(1.45, pitch));

  camera.rotation.set(pitch, yaw, 0);
});

// ============================================
// KEYBOARD CONTROLS
// ============================================

document.addEventListener('keydown', event => {

  keys[event.code] = true;

  if (event.code === 'KeyF' && !event.repeat) {

    flashlightOn = !flashlightOn;
    flashlight.visible = flashlightOn;

    message.textContent = flashlightOn
      ? 'Flashlight ON'
      : 'Flashlight OFF';
  }

  if (event.code === 'KeyE' && !event.repeat) {
    interact();
  }
});

document.addEventListener('keyup', event => {
  keys[event.code] = false;
});

// ============================================
// INTERACTION SYSTEM
// ============================================

function interact() {

  if (!isPlaying || gameOver || escaped) return;

  const playerPosition = camera.position;

  const keyDistance = playerPosition.distanceTo(
    keyGroup.position
  );

  const exitDistance = playerPosition.distanceTo(
    new THREE.Vector3(0, 1.7, -34)
  );

  // Collect key
  if (!hasKey && keyDistance < 2.2) {

    hasKey = true;

    scene.remove(keyGroup);

    status.textContent = 'KEY: FOUND';

    objective.textContent =
      'OBJECTIVE: Escape the hospital';

    message.textContent =
      'You found the key... Something heard you.';

    ghostActive = true;
    ghost.visible = true;

    return;
  }

  // Escape
  if (exitDistance < 3) {

    if (hasKey) {
      winGame();
    } else {
      message.textContent =
        'The exit is locked. Find the key!';
    }

    return;
  }

  message.textContent =
    'Nothing to interact with here.';
}

// ============================================
// PLAYER MOVEMENT
// ============================================

function updatePlayer(delta) {

  if (!isPlaying) return;

  const forward = new THREE.Vector3(
    -Math.sin(yaw),
    0,
    -Math.cos(yaw)
  );

  const right = new THREE.Vector3(
    Math.cos(yaw),
    0,
    -Math.sin(yaw)
  );

  const movement = new THREE.Vector3();

  if (keys['KeyW']) movement.add(forward);
  if (keys['KeyS']) movement.sub(forward);
  if (keys['KeyD']) movement.add(right);
  if (keys['KeyA']) movement.sub(right);

  if (movement.lengthSq() > 0) {

    movement.normalize();
    movement.multiplyScalar(playerSpeed * delta);

  }

  camera.position.x += movement.x;
  camera.position.z += movement.z;

  // Corridor boundaries
  camera.position.x = THREE.MathUtils.clamp(
    camera.position.x,
    -3.35,
    3.35
  );

  camera.position.z = THREE.MathUtils.clamp(
    camera.position.z,
    -33,
    21
  );

  camera.position.y = 1.7;
}

// ============================================
// GHOST AI
// ============================================

function updateGhost(delta, time) {

  if (!ghostActive || gameOver || escaped) return;

  // Floating animation
  ghost.position.y = Math.sin(time * 2) * 0.15;

  const direction = new THREE.Vector3(
    camera.position.x - ghost.position.x,
    0,
    camera.position.z - ghost.position.z
  );

  const distance = direction.length();

  // Chase player
  if (distance > 1.8) {

    direction.normalize();

    ghost.position.x +=
      direction.x * ghostSpeed * delta;

    ghost.position.z +=
      direction.z * ghostSpeed * delta;
  }

  ghost.lookAt(
    camera.position.x,
    ghost.position.y + 1.4,
    camera.position.z
  );

  // Catch player
  if (distance < 1.8) {
    loseGame();
  }
}

// ============================================
// LIGHT FLICKERING
// ============================================

function updateLights(time) {

  ceilingLights.forEach((light, index) => {

    const flicker = Math.sin(
      time * 8 + index * 4
    );

    light.intensity = flicker > 0.92 ? 0.2 : 3;

  });
}

// ============================================
// WINNING
// ============================================

function winGame() {

  escaped = true;
  isPlaying = false;

  if (document.pointerLockElement) {
    document.exitPointerLock();
  }

  document.getElementById('endingTitle').textContent =
    'YOU SURVIVED';

  document.getElementById('endingText').textContent =
    'You escaped the hospital. But something followed you.';

  ending.classList.remove('hidden');
}

// ============================================
// GAME OVER
// ============================================

function loseGame() {

  gameOver = true;
  isPlaying = false;

  if (document.pointerLockElement) {
    document.exitPointerLock();
  }

  document.getElementById('endingTitle').textContent =
    'YOU WERE FOUND';

  document.getElementById('endingText').textContent =
    'The ghost caught you. The hospital has claimed another soul.';

  ending.classList.remove('hidden');
}

// ============================================
// RESTART
// ============================================

document.getElementById('restartButton')
  .addEventListener('click', () => {

    window.location.reload();

  });

// ============================================
// MAIN GAME LOOP
// ============================================

function animate() {

  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  // Floating key
  if (!hasKey) {

    keyGroup.rotation.y += delta;

    keyGroup.position.y =
      1.2 + Math.sin(time * 2) * 0.12;
  }

  updatePlayer(delta);
  updateGhost(delta, time);
  updateLights(time);

  renderer.render(scene, camera);
}

animate();

// ============================================
// WINDOW RESIZE
// ============================================

window.addEventListener('resize', () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );

});

// ============================================
// END OF GAME ENGINE
// ============================================
