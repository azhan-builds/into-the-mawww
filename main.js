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

function animate(){
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();
window.addEventListener('resize', () =>{
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});