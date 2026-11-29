import * as THREE from 'three';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(window.innerWidth, window.innerHeight);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#e8a25c');
scene.fog = new THREE.Fog('#e8a25c', 10, 80);
const camera = new THREE.PerspectiveCamera(60, window.innerWidth/ window.innerHeight, 0.1, 200);
camera.position.set(0, 3, 10);

const groundShape = new THREE.PlaneGeometry(200, 200, 100, 100);
const points = groundShape.attributes.position;
for (let i=0; i< points.count; i++){
    const x = points.getX(i);
    const y = points.getY(i);
    const height = Math.sin(x*0.1)*1.5+Math.cos(y*0.15)*1;
    points.setZ(i, height);
}
groundShape.computeVertexNormals();

const sand = new THREE.MeshStandardMaterial({color:'#c98a4b'});
const ground = new THREE.Mesh(groundShape, sand);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);
const sun = new THREE.DirectionalLight('#ffd9a0', 2);
sun.position.set(-10, 10, -10);
scene.add(sun);
scene.add(new THREE.AmbientLight('#ffb070', 0.5));

const worm = new THREE.Group();
scene.add(worm);
const wormSkin = new THREE.MeshStandardMaterial({
    color:'#5a3a22',
    roughness: 1,
    side: THREE.DoubleSide
});
for (let i = 0; i<40; i++){
    const ringShape = new THREE.CylinderGeometry(8.6, 8, 5.4, 32,1, true);
    const ring = new THREE.Mesh(ringShape, wormSkin);
    ring.rotation.x = Math.PI/2;
    ring.position.z = -i*5;
    worm.add(ring);
}
worm.position.set(0, -20, -35);

let progress = 0;
window.addEventListener('scroll', () =>{
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    progress=window.scrollY/maxScroll;
});
function animate(){
    const targetZ = 10-progress*60;
    camera.position.z+=(targetZ-camera.position.z)*0.05;
    let shake = 0;
    if (progress>0.3 &&progress<0.5){
        shake=(progress - 0.3)*2;
    }
    let rise = (progress - 0.5)/0.1;
    rise= Math.min(Math.max(rise, 0), 1);
    worm.position.y = -20 + rise * 23;
    camera.position.x = (Math.random()-0.5)*shake;
    camera.position.y = 3+(Math.random() - 0.5)*shake;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();
window.addEventListener('resize', () =>{
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});