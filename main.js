import * as THREE from 'three';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(window.innerWidth, window.innerHeight);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#e8a25c');
scene.fog = new THREE.Fog('#e8a25c', 10, 120);
const desertColor = new THREE.Color('#e8a25c');
const throatColor = new THREE.Color('#1a0603');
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

const throatLight = new THREE.PointLight("#ff4a1a", 0, 40);
camera.add(throatLight);
scene.add(camera);

const metal = new THREE.MeshStandardMaterial({color: "#3a3632", metalness: 0.6, roughness: 0.5});
const thumper = new THREE.Group();
thumper.position.set(0, -0.7, -68);
scene.add(thumper);
const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 0.3, 8), metal);
base.position.y = 0.15;
thumper.add(base);
const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 4, 8), metal);
pole.position.y = 2;
thumper.add(pole);
const hammer = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 8), metal);
hammer.position.y = 0.7;
thumper.add(hammer);

const worm = new THREE.Group();
scene.add(worm);
const wormSkin = new THREE.MeshStandardMaterial({
    color:'#5a3a22',
    roughness: 1,
    flatShading: true,
    side: THREE.DoubleSide
});

const wetFlesh = new THREE.MeshStandardMaterial({
    color: '#5e1f16',
    roughness: 0.35,
    metalness: 0.1,
    flatShading: true,
    side: THREE.BackSide
});

const wormRings=[]
for (let i=0; i<40; i++){
    const ringShape = new THREE.CylinderGeometry(8.6, 8, 5.4, 48, 6, true);
    const bumps =[];
    for (let k=0; k<7*48; k++){
        bumps.push(1+(Math.random()-0.5)*0.12);
    }
    const p = ringShape.attributes.position;
    for (let v = 0; v<p.count; v++){
        const x = p.getX(v);
        const y=p.getY(v);
        const z = p.getZ(v);
        const angle = Math.atan2(z, x);
        const col= (Math.round(angle/(Math.PI*2)*48)+48)%48;
        const row = Math.round((y+2.7)/5.4*6);
        const bump = bumps[row*48+col];
        p.setX(v, x*bump);
        p.setZ(v, z*bump);
    }

    const ringSkin = wormSkin.clone();
    ringSkin.side = THREE.FrontSide;
    ringSkin.color.offsetHSL(0, 0, (Math.random() - 0.5) * 0.06);
    const ringFlesh = wetFlesh.clone();
    ringFlesh.color.offsetHSL(0, 0, (Math.random() - 0.5)* 0.08);
    for ( const mat of [ringSkin, ringFlesh]){
        const ring = new THREE.Mesh(ringShape, mat);
        ring.rotation.x = Math.PI / 2;
        ring.position.z = -i * 5;
        worm.add(ring);
        ring.userData.index = i;
        wormRings.push(ring);
    }
}
const petals= [];
const petalSkin = wormSkin.clone();
petalSkin.side = THREE.FrontSide;
const flesh = new THREE.MeshStandardMaterial({color: "#7a2e20", roughness: 0.8, flatShading: true, side: THREE.BackSide});
for (let i=0; i<6; i++){
    const angle = (i/6) * Math.PI*2;
    const length = 10 + Math.random()* 4;
    const spin = new THREE.Group();
    spin.rotation.z = angle;
    worm.add(spin);
    const hinge = new THREE.Group();
    hinge.position.set(8.6, 0, 2.7);
    spin.add(hinge);
    const petalShape = new THREE.CylinderGeometry(0, 8.6, length, 8, 6, true, Math.PI/3, Math.PI/3);
    const p = petalShape.attributes.position;
    for (let v=0; v<p.count; v++){
        const fromBase = (p.getY(v)+ length/2) / length;
        const bump = 1+ (Math.random()-0.5) * 0.3 * fromBase;
        p.setX(v, p.getX(v) * bump);
        p.setZ(v, p.getZ(v) *bump);
    }

    const skinMesh = new THREE.Mesh(petalShape, petalSkin);
    const fleshMesh = new THREE.Mesh(petalShape, flesh);
    for (const m of [skinMesh, fleshMesh]){
        m.rotation.x = Math.PI / 2;
        m.position.set(-8.6, 0, length/2);
        hinge.add(m);
    }
    hinge.userData.delay = Math.random()*0.05;
    hinge.userData.wide = 1.1 + Math.random() * 0.4;
    petals.push(hinge);
}

const toothSkin = new THREE.MeshStandardMaterial({
    color: '#d8c8a8',
    roughness: 0.6,
    flatShading: true
});
for (let r=0; r<12; r++){
    for (let t=0; t<24; t++){
        const angle=(t/24)* Math.PI*2+r*0.13;
        const length = 1.5 +Math.random() * 1.5;
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.35, length, 5), toothSkin);
        tooth.position.set(Math.cos(angle)*7.6, Math.sin(angle)*7.6, -r*8);
        tooth.lookAt(0,0,-r*8-3);
        tooth.rotateX(Math.PI / 2);
        worm.add(tooth);
    }
}



worm.position.set(0, -20, -75);
worm.rotation.x = -0.25;

const clock =  new THREE.Clock();
const sandCount = 1500;
const sandPos = new Float32Array(sandCount*3);
const sandSpeed = [];

for (let i=0; i < sandCount; i++){
    sandPos[i*3+1]= -100;
    sandSpeed.push(0.05+Math.random() * 0.15);
}
const sandGeo = new THREE.BufferGeometry();
sandGeo.setAttribute('position', new THREE.BufferAttribute(sandPos, 3));
const sandDust = new THREE.Points(sandGeo, new THREE.PointsMaterial({color:'#8a5a30', size:0.4})
);
scene.add(sandDust);
sandDust.frustumCulled = false;
const spice = new THREE.Group();
spice.position.set(0, 8, -75);
spice.rotation.x = -0.25;
scene.add(spice);

const spiceCount = 600;
const spicePos = new Float32Array(spiceCount * 3);
for (let i = 0; i < spiceCount; i++){
    const a = Math.random()*Math.PI * 2;
    const r = Math.random() * 6;
    spicePos[i * 3]= Math.cos(a) * r;
    spicePos[i * 3+1] = Math.sin(a) * r;
    spicePos[i*3+2] = -Math.random() * 90;
}

const spiceGeo = new THREE.BufferGeometry();
spiceGeo.setAttribute('position', new THREE.BufferAttribute(spicePos, 3));
const spiceGlow = new THREE.PointsMaterial({color:"#ffb347", size: 0.12, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false});
spice.add(new THREE.Points(spiceGeo, spiceGlow));

const space = new THREE.Group();
space.visible = false;
camera.add(space);
const starCount = 2000;
const starPos = new Float32Array(starCount * 3);
for (let i=0; i<starCount; i++){
    const a = Math.random() * Math.PI * 2;
    const h = Math.random() * 2-1;
    const r = Math.sqrt(1 - h*h);
    starPos[i *3]= Math.cos(a)* r * 150;
    starPos[i * 3 + 1]= h * 150;
    starPos[i * 3+2] = Math.sin(a) * r * 150;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
space.add(new THREE.Points(starGeo, new THREE.PointsMaterial({color: "#fff4e0", size: 2, sizeAttenuation: false, fog:false})));

const planet = new THREE.Mesh(
    new THREE.IcosahedronGeometry(60, 3),
    new THREE.MeshStandardMaterial({color: "#d9a066", roughness: 1, flatShading:true, fog: false})
);
planet.position.set(0, -75, -110);
space.add(planet);
const starLight = new THREE.PointLight("#fff4e0", 3, 0, 0);
starLight.position.set(80, 40, -60);
space.add(starLight);
const spaceColor = new THREE.Color("#05030a");
const flash = document.querySelector("#flash");
const endScreen = document.querySelector("#end");
let ended= false;

history.scrollRestoration = "manual";
let volume = null;
let filter= null;
let audio = null;
let windVolume = null;
let windFilter = null;
let nextThump = 0;
let thumpCount = 0;
let lastThump = -10;
let roared = false;
let nextBeat = 0;
let beatCount = 0;
let lastBeat = -10;

function startSound(){
    audio = new AudioContext();
    const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = buffer.getChannelData(0);
    let value = 0;
    for (let i=0; i<data.length; i++){
        value += (Math.random() - 0.5)* 0.1;
        value *= 0.99;
        data[i] = value;
    }

    const noise = audio.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    volume = audio.createGain();
    volume.gain.value = 0;
    noise.connect(filter);
    filter.connect(volume);
    volume.connect(audio.destination);
    noise.start();

    const windBuffer = audio.createBuffer(1, audio.sampleRate*2, audio.sampleRate);
    const windData = windBuffer.getChannelData(0);
    for (let i=0; i<windData.length; i++){
        windData[i]= Math.random() * 2-1;
    }
    const wind = audio.createBufferSource();
    wind.buffer = windBuffer;
    wind.loop = true;
    windFilter = audio.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.Q.value = 1.5;
    windVolume = audio.createGain();
    windVolume.gain.value =0;
    wind.connect(windFilter);
    windFilter.connect(windVolume);
    windVolume.connect(audio.destination);
    wind.start();
}

function thump(){
    const now = audio.currentTime;
    const body = audio.createOscillator();
    const bodyAmp = audio.createGain();
    body.frequency.setValueAtTime(90, now);
    body.frequency.exponentialRampToValueAtTime(50, now+0.15);
    bodyAmp.gain.setValueAtTime(0.7, now);
    bodyAmp.gain.exponentialRampToValueAtTime(0.001, now+0.25);
    body.connect(bodyAmp);
    bodyAmp.connect(audio.destination);
    body.start(now);
    body.stop(now+0.25);
    const knock = audio.createOscillator();
    const knockAmp = audio.createGain();
    knock.type = 'square';
    knock.frequency.value = 900;
    knockAmp.gain.setValueAtTime(0.12, now);
    knockAmp.gain.exponentialRampToValueAtTime(0.001, now+0.05);
    knock.connect(knockAmp);
    knockAmp.connect(audio.destination);
    knock.start(now);
    knock.stop(now+0.05);
}

function roar(){
    const now = audio.currentTime;
    const growlFilter = audio.createBiquadFilter();
    growlFilter.type = "lowpass";
    growlFilter.frequency.setValueAtTime(200, now);
    growlFilter.frequency.linearRampToValueAtTime(900, now+1);
    growlFilter.frequency.linearRampToValueAtTime(150, now+4);
    const growlAmp = audio.createGain();
    growlAmp.gain.setValueAtTime(0.001, now);
    growlAmp.gain.exponentialRampToValueAtTime(0.6, now + 0.8);
    growlAmp.gain.exponentialRampToValueAtTime(0.001, now+4.5);
    growlFilter.connect(growlAmp);
    growlAmp.connect(audio.destination);

    for (const pitch of [55, 58, 82]){
        const osc=audio.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(pitch, now);
        osc.frequency.linearRampToValueAtTime(pitch * 0.7, now+4.5);
        osc.connect(growlFilter);
        osc.start(now);
        osc.stop(now + 4.5);
    }
}

function beat(strength){
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.frequency.setValueAtTime(70, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.2);
    amp.gain.setValueAtTime(strength, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(now);
    osc.stop(now+0.35);
}

function hum(){
    const now = audio.currentTime;
    const amp = audio.createGain();
    amp.gain.setValueAtTime(0.001, now);
    amp.gain.exponentialRampToValueAtTime(0.25, now+3);
    amp.gain.exponentialRampToValueAtTime(0.001, now + 14);
    amp.connect(audio.destination);
    for ( const pitch of [55, 82.5, 110]){
        const osc = audio.createOscillator();
        osc.frequency.value = pitch;
        osc.connect(amp);
        osc.start(now);
        osc.stop(now + 14);
    }
}

const startScreen = document.querySelector("#start");
startScreen.addEventListener("click", ()=> {
    startSound();
    startScreen.classList.add('hidden');
    introStart = clock.getElapsedTime();
});

const title= document.querySelector("#start h1");
const letters = title.textContent.split('');
title.textContent = '';
letters.forEach((letter,i)=>{
    const span = document.createElement("span");
    span.textContent = letter=== ' '? '\u00a0' : letter;
    span.style.animationDelay = i* 0.1 + 's';
    title.appendChild(span);
});

const dust = document.querySelector("#dust");
const ctx = dust.getContext("2d");
dust.width = window.innerWidth;
dust.height = window.innerHeight;
const grains =[];
for (let i=0; i<300; i++){
    grains.push({
        x: Math.random() * dust.width,
        y: Math.random()*dust.height,
        speed: 0.5 + Math.random()*2,
        size: Math.random()*2
    });
}

function drawDust(){
    ctx.clearRect(0,0, dust.width, dust.height);
    ctx.fillStyle = "rgba(232, 162, 92, 0.5)";
    for (const g of grains){
        g.x += g.speed;
        g.y += Math.sin(g.x*0.01)*0.3;
        if (g.x > dust.width){
            g.x = 0;
            g.y = Math.random()*dust.height;
        }
        ctx.fillRect( g.x, g.y, g.size, g.size);
    }
    if(!startScreen.classList.contains('hidden')){
        requestAnimationFrame(drawDust);
    }
}
drawDust();

let emergedAt = null;
let introStart = null;
const hint = document.querySelector('#hint');
let hasScrolled = false;
let progress = 0;
window.addEventListener('scroll', () =>{
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    progress=window.scrollY/maxScroll;
    if (window.scrollY > 50){
        hasScrolled =true;
    }
});
function animate(){
    let targetZ = 10-progress*100;
    if (progress>0.8){targetZ=targetZ - (progress - 0.8) * 300;}
    camera.position.z+=(targetZ-camera.position.z)*0.05;
    
    let shake = 0;
    if (progress>0.3 &&progress<0.45){
        shake=(progress - 0.3)*2;
    }
    let rise = (progress - 0.5)/0.1;
    rise= Math.min(Math.max(rise, 0), 1);
    worm.position.y = -20 + rise * 28;
    const since = clock.getElapsedTime() - lastThump;
    hammer.position.y = 0.7 + Math.min(since/ 1.5, 1)*2.6;
    thumper.position.y = -0.7 - rise * 10;

    let climb = (progress - 0.6)/0.2;
    climb = Math.min(Math.max(climb, 0), 1);
    let baseY = 3+climb*5;
    const depth = Math.max(-75 - camera.position.z, 0);
    baseY = baseY - depth * 0.25;
    camera.rotation.x = -0.25 * climb;
    ground.visible = depth<1;
    const inside = Math.min(depth/10,1);
    scene.fog.color.lerpColors(desertColor, throatColor, inside);
    scene.fog.far = 120 - inside * 40;
    scene.background = scene.fog.color;

    throatLight.intensity = inside * 100;
    sun.intensity = 2*(1-inside);

    const time = clock.getElapsedTime();
    let intro = 0;
    if (introStart !== null){
        intro=Math.min((time-introStart)/ 4, 1);
    }
    const ease = 1-Math.pow(1-intro, 3);
    camera.rotation.x = -0.25 * climb - (1-ease)*0.9;
    if (intro >= 1){
        document.body.style.overflow = "auto";
        hint.classList.toggle('show', !hasScrolled);
    }

    const outside = 1-inside;
    worm.position.x = Math.sin(time * 0.4) * 1.5 * outside;
    worm.rotation.y = Math.sin(time * 0.5) * 0.08 * outside;
    worm.rotation.x = -0.6 + climb * 0.35 + Math.sin(time * 0.8) * 0.03 * outside;

    camera.position.x =(Math.random()-0.5)*shake;
    camera.position.y= baseY + (Math.random()-0.5)*shake + (1-ease) * 60;
    

    if (rise < 1){
        emergedAt = null;
    } else if (emergedAt === null){
        emergedAt = time;
    }
    let pour = 1;
    if (emergedAt !== null){
        pour = 1-(time-emergedAt)/3;
    }

    for (let i = 0; i<sandCount; i++){
        sandPos[i*3+1] -= sandSpeed[i];
        if (sandPos[i*3+1] < 0 && rise>0 && Math.random() < pour){
            const a = Math.random()* Math.PI * 2;
            sandPos[i * 3] = worm.position.x + Math.cos(a) * 10;
            sandPos[i * 3 + 1] = worm.position.y + Math.sin(a) * 10;
            sandPos[i *3 + 2] = -75 - Math.random() * 12;       
        }
    }
    sandGeo.attributes.position.needsUpdate = true;
    sandDust.visible = depth < 1;
    spice.visible = inside > 0;
    spice.rotation.z = time * 0.05;

    const ending = progress > 0.97;
    if (ending !== ended){
        ended = ending;
        space.visible = ending;
        worm.visible = !ending;
        flash.classList.toggle('go', ending);
        endScreen.classList.toggle('show', ending);
        if (ending && audio){
            hum();
        }
    }
    if (ended){
        scene.background = spaceColor;
        spice.visible = false;
        planet.rotation.y = time*0.02;
    }

    if (volume){
        let hush=1;
        if (progress > 0.45 && progress<0.5){hush = 0.03;}
        if (ended){hush=0;}
        volume.gain.value = (0.1 + shake*2 + rise * (1-inside)* 0.8 + inside *0.4) * hush;
        filter.frequency.value = 80 +rise * 250 * (1-inside);
        windFilter.frequency.value = 500+Math.sin(time*0.7)*300;
        windVolume.gain.value = 0.15 * (1-inside) * hush;
        if (progress < 0.3 && intro >= 1 && audio.currentTime>nextThump){
            thump();
            lastThump = time;
            thumpCount++;
            nextThump = audio.currentTime + 2;
        }

        if (rise > 0 && !roared){
            roar();
            roared = true;
        }
        if (rise === 0){
            roared = false;
        }

        if (!ended && inside>0.5 && audio.currentTime > nextBeat){
            beatCount++;
            if (beatCount % 2 === 1){
                beat(0.9);
                lastBeat = time;
                nextBeat = audio.currentTime +0.3;
            } else{
                beat(0.6);
                const rest = 1.4 - Math.min(depth/75, 1)* 0.8;
                nextBeat = audio.currentTime + rest;
            }
        }
        const glow = Math.max(0, 1-(time - lastBeat)/ 0.4);
        throatLight.intensity = inside * (80 + glow * 80);
        spiceGlow.opacity = 0.6 + glow * 0.4;
        for (const ring of wormRings){
            const t = time - lastBeat - ring.userData.index * 0.03;
            let squeeze = 0;
            if (t>0){
                squeeze = Math.max(0, 1-t/0.4);
            }
            const s = 1 - squeeze * 0.03 * inside;
            ring.scale.x =  s;
            ring.scale.z = s;
        }

        

    }
    
    for (const hinge of petals){
        let o = (progress - 0.6 - hinge.userData.delay) / 0.15;
        o = Math.min(Math.max(o, 0), 1);
        hinge.rotation.y = o * hinge.userData.wide;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();
window.addEventListener('resize', () =>{
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});