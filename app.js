import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MindARThree } from 'mindar-image-three';

const equipment = [
 {id:'bed',name:'Ranjang Pasien',icon:'🛏️',short:'Tempat istirahat dan perawatan pasien',intro:'Ranjang pasien dirancang untuk membantu pasien beristirahat dan memudahkan tenaga kesehatan melakukan perawatan.',fn:'Menopang tubuh pasien selama istirahat, pemeriksaan, dan perawatan.',how:'Ketinggian atau posisi bagian ranjang dapat disesuaikan pada tipe tertentu menggunakan tuas atau motor elektrik.',parts:['Rangka dan alas ranjang','Kasur','Pagar pengaman samping','Roda dan rem','Panel pengatur posisi']},
 {id:'monitor',name:'Monitor Pasien',icon:'📟',short:'Memantau tanda-tanda vital pasien',intro:'Monitor pasien adalah perangkat untuk menampilkan parameter kondisi fisiologis pasien secara berkala.',fn:'Membantu tenaga kesehatan memantau parameter seperti denyut jantung, saturasi oksigen, dan tekanan darah sesuai konfigurasi alat.',how:'Sensor yang terhubung ke pasien mengirimkan sinyal ke unit monitor. Sistem mengolah sinyal dan menampilkan angka serta gelombang.',parts:['Layar tampilan','Tombol pengaturan','Kabel dan sensor','Speaker alarm','Unit pemroses']},
 {id:'ventilator',name:'Ventilator',icon:'🫁',short:'Membantu proses pernapasan pasien',intro:'Ventilator merupakan alat bantu napas yang digunakan dalam pelayanan medis sesuai indikasi dan pengawasan tenaga kesehatan.',fn:'Membantu mengalirkan udara atau campuran gas ke paru-paru ketika pasien membutuhkan dukungan pernapasan.',how:'Alat mengatur aliran dan tekanan gas berdasarkan pengaturan klinis, lalu menyalurkannya melalui sirkuit pernapasan.',parts:['Layar kontrol','Panel pengaturan','Sirkuit pernapasan','Humidifier (pada konfigurasi tertentu)','Sambungan gas']},
 {id:'infusion',name:'Alat Infus',icon:'💧',short:'Mengalirkan cairan melalui pembuluh darah',intro:'Alat infus digunakan untuk membantu pemberian cairan atau obat melalui jalur intravena sesuai instruksi tenaga kesehatan.',fn:'Mengalirkan cairan infus dengan laju yang ditentukan.',how:'Pada infusion pump, mekanisme pompa mendorong cairan melalui selang. Pengaturan laju dan pemantauan dilakukan oleh petugas.',parts:['Pompa infus','Layar dan tombol','Tiang infus','Selang infus','Klem dan pengait']},
 {id:'surgery',name:'Alat Bedah',icon:'🩺',short:'Instrumen untuk tindakan pembedahan',intro:'Instrumen bedah adalah kelompok alat yang digunakan tenaga medis dalam prosedur pembedahan.',fn:'Membantu tindakan seperti memotong, menjepit, memegang, atau memeriksa jaringan sesuai jenis instrumen.',how:'Setiap instrumen memiliki mekanisme berbeda. Penggunaannya dilakukan oleh tenaga terlatih dengan prosedur steril.',parts:['Gagang','Bagian kerja atau ujung instrumen','Engsel (pada instrumen tertentu)','Pengunci (pada instrumen tertentu)']},
 {id:'wheelchair',name:'Kursi Roda',icon:'♿',short:'Membantu mobilitas pengguna',intro:'Kursi roda merupakan alat bantu mobilitas bagi orang yang mengalami keterbatasan berjalan.',fn:'Mendukung perpindahan dan mobilitas pengguna dengan bantuan dorongan sendiri atau pendamping.',how:'Pengguna atau pendamping menggerakkan roda untuk berpindah. Rem digunakan untuk mengunci roda saat berhenti.',parts:['Tempat duduk','Sandaran punggung','Roda utama','Roda depan kecil','Pegangan dan rem','Pijakan kaki']},
 {id:'defib',name:'Defibrilator',icon:'⚡',short:'Memberikan kejutan listrik terkontrol',intro:'Defibrilator adalah perangkat medis yang digunakan tenaga terlatih pada kondisi gangguan irama jantung tertentu.',fn:'Memberikan kejutan listrik terkontrol pada kondisi yang memerlukan defibrilasi.',how:'Perangkat menganalisis atau menerima penilaian irama jantung, kemudian tenaga terlatih mengikuti protokol penggunaan alat.',parts:['Layar','Panel kontrol','Elektroda atau pad','Kabel penghubung','Sumber daya']}
];
let current = equipment[0], mainScene, mainCamera, mainRenderer, mainControls, autoRotate=false;
let camScene, camCamera, camRenderer, camControls, stream=null, mindarInstance=null, trackedAnchor=null;

const $ = id => document.getElementById(id);
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');window.scrollTo(0,0)}
function buildCatalog(){
 $('categoryGrid').innerHTML=equipment.map(e=>`<button class="category-card" data-id="${e.id}"><span class="category-icon">${e.icon}</span><span><strong>${e.name}</strong><small>${e.short}</small></span></button>`).join('');
 document.querySelectorAll('.category-card').forEach(b=>b.onclick=()=>openDetail(b.dataset.id));
}
function material(color,rough=.7){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:.12})}
function addBox(g,x,y,z,w,h,d,c,r=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(c));m.position.set(x,y,z);m.rotation.z=r;g.add(m);return m}
function addCylinder(g,x,y,z,rt,rb,h,c,rotX=0){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),material(c));m.position.set(x,y,z);m.rotation.x=rotX;g.add(m);return m}
function addWheel(g,x,y,z,r=.28){const m=new THREE.Mesh(new THREE.TorusGeometry(r,.055,12,32),material('#263b4d'));m.position.set(x,y,z);m.rotation.y=Math.PI/2;g.add(m);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.12,20),material('#a9bac8'));hub.position.copy(m.position);hub.rotation.z=Math.PI/2;g.add(hub)}
function makeModel(id){
 const g=new THREE.Group(), blue='#2388c9', dark='#34556c', white='#e9f1f5', grey='#aebfca', green='#36b58c';
 if(id==='bed'){
  addBox(g,0,.55,0,2.25,.18,1.05,white);addBox(g,0,.68,0,2.05,.08,.9,'#8fc9e8');addBox(g,-.95,.88,0,.13,.55,1.1,blue);addBox(g,.95,.88,0,.13,.55,1.1,blue);
  for(const x of [-.85,.85])for(const z of [-.38,.38]){addBox(g,x,.25,z,.09,.55,.09,dark);addWheel(g,x,.05,z,.11)}
  addBox(g,0,.25,-.49,2.2,.08,.08,grey);addBox(g,0,.25,.49,2.2,.08,.08,grey);
 }else if(id==='monitor'){
  addBox(g,0,1.15,0,1.25,.85,.18,dark);addBox(g,0,1.17,.105,1.1,.67,.025,'#152d40');addBox(g,-.22,1.2,.125,.52,.025,.01,green);addBox(g,.3,1.2,.125,.28,.025,.01,blue);
  for(let i=0;i<3;i++){const pts=[];for(let j=0;j<50;j++){let x=-.5+j/50;let y=1.05+i*.12+Math.sin(j*.45)*.025+(j%15===7?.12:0);pts.push(new THREE.Vector3(x,y,.14))}const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:i===0?0x45e0aa:0x58baff}));g.add(line)}
  addBox(g,0,.58,0,.18,.25,.18,grey);addBox(g,0,.43,0,.75,.08,.5,dark);addBox(g,0,.3,0,.95,.08,.65,grey);
 }else if(id==='ventilator'){
  addBox(g,0,1.15,0,1.05,1.1,.55,white);addBox(g,0,1.28,.29,.78,.52,.025,'#173b54');addBox(g,0,1.3,.31,.55,.025,.01,green);
  addBox(g,-.2,.65,.31,.18,.13,.03,blue);addBox(g,.15,.65,.31,.18,.13,.03,grey);addBox(g,0,.42,0,.15,.4,.15,dark);addBox(g,0,.2,0,.8,.08,.55,grey);
  for(const x of [-.32,.32])addWheel(g,x,.08,.2,.12);addCylinder(g,.3,.95,.5,.045,.045,.65,blue,Math.PI/2);
 }else if(id==='infusion'){
  addCylinder(g,0,.85,0,.035,.035,1.65,grey);addBox(g,0,1.72,0,.8,.07,.08,dark);addBox(g,0,1.4,0,.4,.5,.18,'#bdeaff');addBox(g,0,1.4,.1,.34,.42,.02,'#e8faff');
  addBox(g,0,1.18,.12,.23,.08,.02,blue);addCylinder(g,0,.12,0,.38,.38,.08,dark);
  for(let a=0;a<4;a++){let ang=a*Math.PI/2;addBox(g,Math.cos(ang)*.27,.1,Math.sin(ang)*.27,.3,.06,.08,grey,ang)}
 }else if(id==='surgery'){
  addBox(g,0,.95,0,.18,.18,.95,grey);addBox(g,0,.95,-.32,.12,.12,.45,grey);addBox(g,0,.95,.32,.12,.12,.45,grey);
  addCylinder(g,0,.95,-.62,.09,.09,.5,blue,Math.PI/2);addCylinder(g,0,.95,.62,.09,.09,.5,blue,Math.PI/2);
  addBox(g,0,.8,0,.1,.35,.1,dark);
 }else if(id==='wheelchair'){
  addBox(g,0,.8,0,.75,.12,.7,blue);addBox(g,0,1.35,-.3,.75,.85,.12,blue);addBox(g,0,.45,.28,.7,.08,.45,grey);
  addWheel(g,-.53,.62,0,.55);addWheel(g,.53,.62,0,.55);addWheel(g,-.38,.3,.55,.16);addWheel(g,.38,.3,.55,.16);
  addBox(g,-.48,1.05,.15,.08,.65,.08,dark);addBox(g,.48,1.05,.15,.08,.65,.08,dark);
 }else if(id==='defib'){
  addBox(g,0,1,0,1.1,.85,.35,white);addBox(g,0,1.05,.19,.82,.5,.025,'#17394f');addBox(g,0,1.1,.21,.48,.025,.01,green);
  addCylinder(g,-.28,.65,0,.07,.07,.28,blue);addCylinder(g,.28,.65,0,.07,.07,.28,blue);
  addBox(g,0,.48,0,.15,.25,.15,dark);addBox(g,0,.32,0,.8,.08,.55,grey);
  for(let x of [-.28,.28])addWheel(g,x,.12,.18,.12);
 }
 // neutral platform
 const platform=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,.08,64),material('#c4e3f5'));platform.position.y=-.02;g.add(platform);
 return g;
}
function disposeRenderer(renderer){if(renderer){renderer.dispose();renderer.domElement.remove()}}
function setupViewer(container, cameraMode=false){
 const w=container.clientWidth||600,h=container.clientHeight||380;
 const scene=new THREE.Scene();scene.background=cameraMode?null:new THREE.Color('#e4f3fc');
 const camera=new THREE.PerspectiveCamera(38,w/h,.1,100);camera.position.set(3.3,2.7,4.3);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:cameraMode});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h);renderer.shadowMap.enabled=true;
 container.innerHTML='';container.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x91a9ba,2));
 const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(4,7,5);scene.add(light);
 const model=makeModel(current.id);model.position.y=0;scene.add(model);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,.8,0);controls.minDistance=2.4;controls.maxDistance=8;
 const animate=()=>{if(!renderer.domElement.isConnected)return;requestAnimationFrame(animate);if(autoRotate&&!cameraMode)model.rotation.y+=.006;controls.update();renderer.render(scene,camera)};
 animate();
 const resize=()=>{if(!renderer.domElement.isConnected)return;camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();renderer.setSize(container.clientWidth,container.clientHeight)};
 const ro=new ResizeObserver(resize);ro.observe(container);
 return {scene,camera,renderer,controls,model,ro};
}
function openDetail(id){
 current=equipment.find(e=>e.id===id)||equipment[0];
 $('itemName').textContent=current.name;$('itemIntro').textContent=current.intro;$('itemFunction').textContent=current.fn;$('itemHow').textContent=current.how;
 $('itemParts').innerHTML=current.parts.map(p=>`<li>${p}</li>`).join('');
 if(mainRenderer){mainControls?.dispose();mainRenderer.dispose();mainRenderer.domElement.remove();mainRenderer=null}
 show('detailScreen');mainScene=setupViewer($('viewer'));mainRenderer=mainScene.renderer;mainControls=mainScene.controls;
}
function goCamera(){
 show('cameraScreen');
 $('cameraPlaceholder').style.display='flex';
 $('trackingStatus').textContent='STATUS: MENUNGGU KAMERA';
 $('trackingStatus').classList.remove('found');
}
$('startBtn').onclick=()=>{show('catalogScreen')};
$('homeBtn').onclick=()=>show('homeScreen');
$('backCatalog').onclick=()=>show('catalogScreen');
$('cameraBtn').onclick=goCamera;$('cameraTopBtn').onclick=goCamera;
$('closeCamera').onclick=()=>{stopCamera();show('detailScreen')};
$('rotateBtn').onclick=()=>{autoRotate=!autoRotate;$('rotateBtn').textContent=autoRotate?'Ⅱ Hentikan putar':'↻ Putar otomatis'};
$('resetBtn').onclick=()=>{if(mainControls){mainControls.reset();mainScene.model.rotation.set(0,0,0)}};
$('enableCamera').onclick=async()=>{
 if(mindarInstance)return;
 const targetPath='./targets/AR_Hospital_Marker.mind';
 try{
  const check=await fetch(targetPath,{method:'HEAD'});
  if(!check.ok)throw new Error('File target belum tersedia');
  $('cameraPlaceholder').style.display='none';
  $('trackingStatus').textContent='STATUS: MEMULAI KAMERA…';
  mindarInstance=new MindARThree({
   container:$('mindarContainer'),imageTargetSrc:targetPath,maxTrack:1,
   uiLoading:'no',uiScanning:'no',uiError:'no'
  });
  const {renderer,scene,camera}=mindarInstance;
  trackedAnchor=mindarInstance.addAnchor(0);
  const model=makeModel(current.id);
  model.rotation.x=Math.PI/2;
  model.scale.setScalar(.22);
  model.position.set(0,0,.06);
  trackedAnchor.group.add(model);
  trackedAnchor.onTargetFound=()=>{
   $('trackingStatus').textContent='MARKER TERDETEKSI: '+current.name.toUpperCase();
   $('trackingStatus').classList.add('found');
  };
  trackedAnchor.onTargetLost=()=>{
   $('trackingStatus').textContent='MARKER TIDAK TERLIHAT — ARAHKAN KAMERA KE MARKER';
   $('trackingStatus').classList.remove('found');
  };
  await mindarInstance.start();
  $('trackingStatus').textContent='STATUS: MENCARI MARKER…';
  renderer.setAnimationLoop(()=>renderer.render(scene,camera));
 }catch(e){
  if(mindarInstance){try{mindarInstance.stop()}catch(_){}mindarInstance=null}
  $('cameraPlaceholder').style.display='flex';
  $('cameraPlaceholder').innerHTML='<div class="camera-symbol">⚠</div><strong>Pelacakan belum dapat dimulai</strong><p>'+(e.message==='File target belum tersedia'?'File AR_Hospital_Marker.mind belum ada. Ikuti langkah kompilasi marker di README.':'Periksa izin kamera, koneksi internet, dan jalankan aplikasi melalui HTTPS atau localhost.')+'</p>';
  $('trackingStatus').textContent='STATUS: PERLU PENGATURAN';
 }
};
async function stopCamera(){
 if(mindarInstance){
  try{mindarInstance.renderer.setAnimationLoop(null);mindarInstance.stop()}catch(e){}
  mindarInstance=null;trackedAnchor=null;
 }
 $('mindarContainer').querySelectorAll('video,canvas').forEach(el=>el.remove());
 $('cameraPlaceholder').style.display='flex';
 $('cameraPlaceholder').innerHTML='<div class="camera-symbol">▣</div><strong>Kamera dan pelacakan belum aktif</strong><p>Tekan Mulai Pelacakan, lalu arahkan kamera ke marker AR Hospital.</p>';
 $('trackingStatus').textContent='STATUS: KAMERA DIMATIKAN';
 $('trackingStatus').classList.remove('found');
}
$('stopCamera').onclick=stopCamera;

buildCatalog();
