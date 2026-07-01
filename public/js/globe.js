import * as THREE from 'three';

const container = document.getElementById('canvas-container');
if (container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x010514);
  scene.fog = new THREE.FogExp2(0x010514, 0.001);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 1.2, 11);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0x111133);
  scene.add(ambient);
  const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
  mainLight.position.set(2, 3, 5);
  scene.add(mainLight);
  const blueLight = new THREE.PointLight(0x00D9FF, 1.3, 28);
  blueLight.position.set(1.5, 1.8, 3);
  scene.add(blueLight);
  const backLight = new THREE.PointLight(0x3366ff, 0.5);
  backLight.position.set(-1, 1, -4);
  scene.add(backLight);

  const globeGeometry = new THREE.SphereGeometry(2.0, 160, 160);
  const textureLoader = new THREE.TextureLoader();
  const earthTexture = textureLoader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg');
  const globeMaterial = new THREE.MeshStandardMaterial({ map: earthTexture, roughness: 0.25, metalness: 0.15, emissive: 0x003366, emissiveIntensity: 0.25 });
  const earthGlobe = new THREE.Mesh(globeGeometry, globeMaterial);
  scene.add(earthGlobe);

  const wireframeGlobe = new THREE.Mesh(new THREE.SphereGeometry(2.18, 56, 56), new THREE.MeshBasicMaterial({ color: 0x00D9FF, wireframe: true, transparent: true, opacity: 0.32 }));
  scene.add(wireframeGlobe);

  const skillsList = ["⚡ AI/ML Expert", "🤖 Neural Networks", "📡 IoT Architect", "🔌 ESP32/Firmware", "📱 Flutter/React", "⚙️ SolidWorks CAD", "📐 MATLAB Sim", "🐍 TensorFlow", "🌐 Full Stack", "🎨 UI/UX Design", "🔧 Edge Computing", "📊 Data Science"];
  const skillSprites = [];
  skillsList.forEach((skill, idx) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 600; canvas.height = 140;
    ctx.fillStyle = '#010514'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = 'Bold 30px "Space Grotesk", "Inter"'; ctx.fillStyle = '#00D9FF';
    ctx.shadowBlur = 12; ctx.shadowColor = '#00D9FF';
    ctx.fillText(skill.split(' ')[0], 30, 70);
    ctx.font = '22px "Inter"'; ctx.fillStyle = '#aaccff';
    ctx.fillText(skill.split(' ').slice(1).join(' ') || "expert", 30, 110);
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.92 });
    const sprite = new THREE.Sprite(material);
    const angle = (idx / skillsList.length) * Math.PI * 2;
    const radius = 3.6;
    sprite.position.x = Math.cos(angle) * radius;
    sprite.position.z = Math.sin(angle) * radius;
    sprite.position.y = Math.sin(angle * 1.8) * 1.4;
    sprite.scale.set(2.0, 0.55, 1);
    scene.add(sprite);
    skillSprites.push(sprite);
  });

  const orbitCount = 2200;
  const orbitPos = [];
  for (let i = 0; i < orbitCount; i++) {
    const rad = 2.4 + Math.random() * 1.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    orbitPos.push(rad * Math.sin(phi) * Math.cos(theta), rad * Math.sin(phi) * Math.sin(theta), rad * Math.cos(phi));
  }
  const orbitGeo = new THREE.BufferGeometry();
  orbitGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(orbitPos), 3));
  const orbitParticles = new THREE.Points(orbitGeo, new THREE.PointsMaterial({ color: 0x33ccff, size: 0.05, transparent: true, blending: THREE.AdditiveBlending }));
  scene.add(orbitParticles);

  const lineVertices = [];
  for (let i = 0; i < orbitCount; i += 9) {
    for (let j = i + 9; j < orbitCount; j += 14) {
      const ix = i * 3, jx = j * 3;
      const dx = orbitPos[ix] - orbitPos[jx], dy = orbitPos[ix + 1] - orbitPos[jx + 1], dz = orbitPos[ix + 2] - orbitPos[jx + 2];
      if (Math.hypot(dx, dy, dz) < 1.5) lineVertices.push(orbitPos[ix], orbitPos[ix + 1], orbitPos[ix + 2], orbitPos[jx], orbitPos[jx + 1], orbitPos[jx + 2]);
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lineVertices), 3));
  const neuralLines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0x00D9FF, transparent: true, opacity: 0.18 }));
  scene.add(neuralLines);

  const starPositions = [];
  for (let i = 0; i < 4500; i++) { starPositions.push((Math.random() - 0.5) * 500, (Math.random() - 0.5) * 300, (Math.random() - 0.5) * 180 - 100); }
  const starFieldGeo = new THREE.BufferGeometry();
  starFieldGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(starPositions), 3));
  const starField = new THREE.Points(starFieldGeo, new THREE.PointsMaterial({ color: 0x88bbff, size: 0.07, transparent: true, opacity: 0.55 }));
  scene.add(starField);

  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => { mouseX = (e.clientX / window.innerWidth) * 2 - 1; mouseY = (e.clientY / window.innerHeight) * 2 - 1; });

  let time = 0;
  function animateScene() {
    requestAnimationFrame(animateScene); time += 0.006;
    earthGlobe.rotation.y += (mouseX * 0.7 - earthGlobe.rotation.y) * 0.05;
    earthGlobe.rotation.x += (mouseY * 0.4 - earthGlobe.rotation.x) * 0.04;
    wireframeGlobe.rotation.y = earthGlobe.rotation.y;
    wireframeGlobe.rotation.x = earthGlobe.rotation.x;
    orbitParticles.rotation.y += 0.002; orbitParticles.rotation.x = Math.sin(time * 0.2) * 0.05;
    neuralLines.rotation.y = orbitParticles.rotation.y; starField.rotation.y -= 0.0002;
    skillSprites.forEach((s, i) => { s.position.y += Math.sin(time * 1.2 + i) * 0.003; s.material.opacity = 0.92 + Math.sin(time * 1.8 + i) * 0.08; });
    blueLight.intensity = 1.0 + Math.sin(time * 2.2) * 0.35;
    renderer.render(scene, camera);
  }
  animateScene();

  window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
}

// ── Typewriter (also lives here since it's small & related to hero) ──
const roles = ["AI Engineer", "IoT Specialist", "Full Stack Dev", "CAD Engineer"];
let rIdx = 0, cIdx = 0, del = false;
const typeEl = document.getElementById('typewriter');
function typeLoop() {
  if (!typeEl) return;
  const cur = roles[rIdx];
  if (del) { typeEl.textContent = cur.substring(0, cIdx--); if (cIdx < 0) { del = false; rIdx = (rIdx + 1) % roles.length; setTimeout(typeLoop, 280); return; } }
  else { typeEl.textContent = cur.substring(0, cIdx++); if (cIdx > cur.length) { del = true; setTimeout(typeLoop, 1800); return; } }
  setTimeout(typeLoop, del ? 40 : 80);
}
typeLoop();
