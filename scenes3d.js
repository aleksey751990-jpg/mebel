
const container = document.getElementById('canvas3d');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe5e7eb);

const camera = new THREE.PerspectiveCamera(40, container.clientWidth / 300, 0.1, 100);
camera.position.set(1.3, 1.0, 1.8);
camera.lookAt(0, 0.45, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, 300);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

// Студийный свет с тенями
scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 0.9));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
dirLight.position.set(2, 4, 3);
dirLight.castShadow = true;
scene.add(dirLight);

// Пол для тени под креслом
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.ShadowMaterial({ opacity: 0.25 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

let model = null;
const loader = new THREE.GLTFLoader();
const modelUrl = "https://raw.githubusercontent." + "com/KhronosGroup/glTF-Sample-Assets/main/Models/SheenChair/glTF-Binary/SheenChair.glb";

loader.load(modelUrl, (gltf) => {
  model = gltf.scene;
  model.rotation.y = -0.5;
  model.traverse((c) => { if (c.isMesh) c.castShadow = true; });
  scene.add(model);
});

// Вращение мышкой, пальцем + плавный автоповорот
let isDown = false, prevX = 0;
const getX = (e) => e.touches ? e.touches[0].clientX : e.clientX;

container.onmousedown = container.ontouchstart = (e) => {
  isDown = true;
  prevX = getX(e);
};
window.onmouseup = window.ontouchend = () => { isDown = false; };
window.onmousemove = window.ontouchmove = (e) => {
  if (!isDown || !model) return;
  const x = getX(e);
  model.rotation.y += (x - prevX) * 0.015;
  prevX = x;
};

// Смена цвета ткани кресла
function setTableColor(hex) {
  if (!model) return;
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material.color.setHex(hex);
    }
  });
}

function animate() {
  requestAnimationFrame(animate);
  if (model && !isDown) model.rotation.y += 0.004;
  renderer.render(scene, camera);
}
animate();
