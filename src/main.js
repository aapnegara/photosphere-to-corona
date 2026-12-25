import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,Points,SphereGeometry,PlaneGeometry,BufferGeometry,InstancedBufferGeometry,InstancedBufferAttribute,BufferAttribute,ConeGeometry,ShaderMaterial,Vector3,Vector2,AdditiveBlending,NormalBlending,BackSide,DoubleSide,FrontSide} from 'three';
import SL from './streamer.json';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
const $=i=>document.getElementById(i),RS=26,S1=[-2.3,0],S2=[2.4,.3];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const M=(x,h,z)=>{const p=Math.hypot(x,z)||1e-6,a=p/RS,s=Math.sin(a)*(RS+h)/p;return new Vector3(x*s,Math.cos(a)*(RS+h)-RS,z*s);};
const pil=z=>.42*Math.sin(z*.95);

/* ---------- isi cerita ---------- */
const CH=[
{n:'Granulasi',lay:'Photosphere',T:[6000,'6000 K'],g:[100,5900],f:'Cahaya tampak',c:'#ffc65c',
 t:'Lantai yang mendidih',p:'Ini lapisan pertama yang bisa kita lihat, tebalnya cuma sekitar 500 km. Tiap sel terang adalah plasma panas yang baru naik dari convective zone. Garis gelap di antaranya adalah plasma yang sudah dingin dan turun lagi.',
 w:'Granulasi terlihat di sini, tapi mesinnya ada di bawah: konveksi.',q:'Lapisan apa ini, dan dari mana asal granulasi?',s:'Materi kuliah: photosphere',
 cam:[0,0,6.5,.35,.62,3.1],u:{},lb:[['granula: panas, naik',.05,.02,6.35],['celah gelap: dingin, turun',.35,.02,7.0]]},
{n:'Sunspot',lay:'Photosphere',T:[4500,'4500 K di umbra'],g:[100,5900],f:'Cahaya tampak',c:'#ffc65c',
 t:'Medan magnet menembus permukaan',p:'Medan yang sangat kuat muncul dari dalam dan menghambat konveksi, jadi panas dari bawah sulit sampai. Bagian ini lebih dingin, sehingga terlihat gelap. Umbra sekitar 4500 K, penumbra sekitar 5000 K, sekitarnya 5800 K.',
 w:'Sunspot tidak hitam. Ia hanya lebih redup dari sekitarnya.',q:'Kenapa sunspot terlihat gelap? Apa bedanya umbra dan penumbra?',s:'Materi kuliah: photosphere',
 cam:[-2.1,0,.1,-.3,.85,4.3],u:{},lb:[['umbra',-2.3,.02,0],['penumbra',-1.62,.02,.42],['granulasi',-3.6,.02,1.4]]},
{n:'Limb darkening',lay:'Photosphere',T:[6100,'6100 → 4850 K'],g:[300,5300],f:'Cahaya tampak, seluruh piringan',c:'#ffc65c',
 t:'Kenapa tepinya lebih gelap?',p:'Di pusat piringan, pandanganmu menembus tegak lurus sampai bagian yang dalam dan panas. Di tepi (limb), ia masuk miring, jadi sudah terhenti di bagian atas yang lebih dingin.',
 w:'Jadi limb darkening adalah bukti bahwa di photosphere suhu turun ke arah luar.',q:'Kenapa tepi piringan lebih gelap, dan apa yang ia buktikan tentang suhu photosphere?',s:'Angka dari model grey Eddington (tambahan).',
 cam:[0,0,0,.35,1.4,88],u:{lim:1,ldn:1},lb:[['titik yang kamu lihat',0,0,0]],clock:'ld',steps:[],
 b:[['Limb darkening nyala',v=>{tg.ldn=v?1:0},1,1]]},
{n:'Plage',lay:'Chromosphere',T:[8000,'3800 → 35.000 K'],g:[1500,6800],f:'H-alpha',c:'#ff5a4d',
 t:'Naik satu lapis ke atas',p:'Kita masih di atas daerah yang sama, tapi ini lapisan lain yang letaknya lebih tinggi. Filter H-alpha membuat lapisan ini terlihat. Bercak terang adalah plage. Yang berdiri sendiri tanpa sunspot adalah active region yang sedang tumbuh atau meluruh. Garis gelap panjang di tengah adalah filament. Serat halusnya mengikuti arah medan magnet.',
 w:'Suhu mulai naik karena energi non-termal, misalnya gelombang dari bawah, berubah jadi panas. Naiknya pelan karena plasma masih cukup rapat untuk membuang energi lewat radiasi.',q:'Apa itu plage? Kenapa suhu mulai naik di sini, dan kenapa masih pelan?',s:'Materi kuliah: chromosphere',
 cam:[0,0,1.15,.1,1.02,9.9],u:{chrom:1,spic:.5,fil:1},lb:[['plage: terang, tanpa sunspot',1.35,.25,3.0],['filament',.0,.9,-.9],['sunspot',2.4,.25,.3]]},
{n:'Filament',lay:'Chromosphere → corona',T:[8000,'sekitar 8000 K'],g:[9000,8000],f:'H-alpha',c:'#ff5a4d',
 t:'Satu benda, dua nama',p:'Filament adalah plasma dingin dan rapat yang digantung oleh medan magnet di dalam corona yang panas. Tekan dua tombol di bawah dan perhatikan warnanya berubah, padahal bendanya sama.',
 w:'Di depan piringan ia menyerap cahaya dari belakangnya, jadi gelap: filament. Di tepi, latarnya langit gelap, jadi ia tampak terang: prominence.',q:'Apa bedanya filament dan prominence? Kenapa yang satu gelap dan yang satu terang?',s:'Materi kuliah: prominence dan filament. Angka 8000 K adalah tambahan.',
 cam:[0,.5,0,1.2,.95,6.6],u:{chrom:1,spic:1,fil:1},lb:[['tergantung oleh medan magnet',.1,1.15,.6],['kaki (barb)',.35,.3,-1.6]],
 b:[['Dari atas: filament',v=>go2([0,.4,0,1.2,.95,6.6]),1],['Dari samping: prominence',v=>go2([0,.62,0,1.5,-.02,6])]]},
{n:'Transition region',lay:'Transition region',T:[300000,'35.000 → 1 juta K'],g:[2180,2e5],f:'Ultraviolet',c:'#c77dff',
 t:'Lompatan suhu',p:'Tiap titik adalah sekelompok partikel. Di bawah lembaran ungu mereka rapat dan bergerak pelan. Di atasnya mereka jarang dan sangat cepat. Lapisan ungu itu sangat tipis, tapi suhunya melonjak sekitar 30 kali lipat.',
 w:'Pembuangan energi lewat radiasi sebanding dengan n². Begitu plasmanya renggang, energi terus masuk tapi sulit keluar, jadi suhunya melonjak.',q:'Berapa lompatan suhunya, dan kenapa terjadi justru di tempat yang renggang?',s:'Materi kuliah: transition region. Alasan n² adalah tambahan.',
 cam:[0,.95,6,0,.1,4.7],u:{chrom:.85,spic:.35,tr:1,part:1},lb:[['chromosphere: rapat, dingin',-1.7,.18,6.6],['transition region',1.75,.55,6.4],['corona: renggang, panas',-1.5,1.75,6]]},
{n:'Corona',lay:'Corona',T:[2000000,'1–3 juta K'],g:[4e4,1.8e6],f:'Ultraviolet ekstrem (seperti AIA 193 Å)',c:'#ffc24d',
 t:'Matahari yang sama, mata yang lain',p:'Ini daerah yang sama dengan tadi: dua sunspot (gelap) dan filament di tengahnya. Di ultraviolet ekstrem kita melihat plasma jutaan kelvin. Lengkungan terang adalah coronal loop: plasma panas yang terperangkap di garis medan tertutup.',
 w:'Coronal loop adalah bentuk (struktur). Reconnection adalah kejadian. Dua-duanya ada di corona. Pemanasnya, gelombang atau nanoflare, porsinya belum diketahui: coronal heating problem.',q:'Apa itu coronal loop, dan apa itu coronal heating problem?',s:'Materi kuliah: corona dan pemanasannya',
 cam:[0,1.4,0,.42,.42,12.5],u:{cor:1,euv:1,fil:1,wave:1,nano:1,wind:1},lb:[['coronal loop',.1,3.3,-.4],['kaki loop di sunspot',-2.3,.1,0],['filament',.3,.9,1.6]],
 b:[['Gelombang',v=>{tg.wave=v?1:0},1,1],['Nanoflare',v=>{tg.nano=v?1:0},1,1]]},
{n:'Active region',lay:'Corona',T:[2000000,'sekitar 2 juta K'],g:[2e4,1.6e6],f:'Ultraviolet ekstrem',c:'#ffe08a',
 t:'Yang terang dan kusut: active region',p:'Seluruh kompleks ini satu active region: kelompok sunspot dengan medan magnet kuat, loop tertutup yang padat, plage di bawahnya, dan filament di garis batas antara kedua polaritas. Ia paling terang karena plasma panasnya terperangkap.',
 w:'Sebagian besar flare dan CME berasal dari sini.',q:'Apa saja isi sebuah active region, dan kenapa ia terang di EUV?',s:'Materi kuliah: active region',
 cam:[0,.6,0,-.05,.98,12],u:{cor:1,euv:1,fil:1,nano:1},lb:[['polaritas +',-2.3,.1,0],['polaritas −',2.4,.1,.3],['filament di garis batas',.2,.7,-1.9]]},
{n:'Coronal hole',lay:'Corona',T:[1200000,'sekitar 1 juta K, renggang'],g:[5e4,1.1e6],f:'Ultraviolet ekstrem',c:'#6fd6ff',
 t:'Yang gelap: coronal hole',p:'Bercak gelap di sebelah kiri. Garis medannya tidak kembali ke permukaan (terbuka), jadi plasma tidak terperangkap dan terus mengalir keluar. Karena renggang, pancaran EUV-nya lemah. Bandingkan dengan active region di kanan.',
 w:'Sumber fast solar wind: 500–800 km/s. Ini bukan lubang di permukaan: photosphere di bawahnya tetap punya granulasi.',q:'Kenapa coronal hole gelap, dan apa yang keluar dari sana?',s:'Materi kuliah: solar wind. Suhu 1 juta K adalah tambahan.',
 cam:[-5,1,-1.2,.12,.82,15],u:{cor:1,euv:1,fil:1,wind:1},lb:[['coronal hole: medan terbuka',-8.2,.1,-1.6],['active region: loop tertutup',0,3.2,0],['fast solar wind',-7.6,4.6,-1.6]]},
{n:'Reconnection',lay:'Corona',T:[1e7,'sampai sekitar 10 juta K'],g:[2e4,3.4e6],f:'Model medan magnet',c:'#ffd76a',
 t:'Dari satu loop, jadi titik X',p:'Ini loop active region yang tadi: satu kaki di polaritas + (biru), satu di − (jingga). Tali magnet di bawahnya naik dan meregangkan loop itu, jadi kedua kakinya terjepit mendekat. Medannya berlawanan: naik di biru, turun di jingga.',
 w:'Di titik X kedua kaki putus dan berganti pasangan: di bawah jadi loop baru, di atas jadi lilitan baru di tali magnet. Energi medan jadi panas, jet, dan partikel cepat.',q:'Dari mana dua garis yang berlawanan arah itu berasal, dan jadi apa setelah reconnection?',s:'Garisnya dihitung dari model medan 2D (tambahan), lalu disusun jadi 3D.',
 cam:[0,2.9,0,.1,.1,14.5],u:{cor:1,euv:1,rec:1,fil:.22,prs:1},lb:[['titik X: B = 0',0,1,0],['tali magnet',0,1.3,0],['kaki di +',-2,0,0],['kaki di −',2,0,0],['medan naik ↑',-2,1,0],['medan turun ↓',2,1,0],['tekanan tinggi',-3,1,0],['tekanan tinggi',3,1,0]],clock:'rt',
 steps:['1. Tali naik, loop teregang','2. Didorong dari dua sisi: pinggang','3. Bertemu di X, ganti pasangan'],
 b:[['Dari depan',v=>go2([0,2.9,0,.1,.1,14.5]),1],['Serong 3D',v=>go2([0,2.6,0,.95,.32,15]),0],['Gaya yang menjepit',v=>{tg.prs=v?1:0},1,1]]},
{n:'Flare',lay:'Active region',T:[1e7,'sekitar 10 juta K'],g:[2e4,3.4e6],f:'Ultraviolet ekstrem dan X-ray',c:'#ff8a5c',
 t:'Flare: energi dilepas tiba-tiba',p:'Filament mulai terangkat. Di bawahnya terjadi reconnection. Partikel cepat meluncur turun dan memanaskan permukaan, muncul dua pita terang (ribbon). Di atasnya tumbuh deretan loop panas. Geser waktunya pelan-pelan.',
 w:'Flare adalah pelepasan besar dan tiba-tiba dari energi magnetik di atas kelompok sunspot. Kelasnya A, B, C, M, X menurut kecerahan X-ray.',q:'Definisikan flare. Apa yang memicu reconnection dalam model standar?',s:'Materi kuliah: solar flare',
 cam:[0,1.7,0,.42,.42,13.5],u:{cor:1,euv:1,fil:1,flr:1,rec:.6},lb:[['ribbon',-1.6,.1,0],['ribbon',1.6,.1,0],['loop pasca-flare',0,1.4,0],['titik X',0,1,0]],clock:'ev',
 steps:['1. Filament mulai naik','2. Reconnection: kilatan dan ribbon','3. Loop pasca-flare tumbuh']},
{n:'CME',lay:'Corona → heliosphere',T:[2000000,'jutaan K, plus inti dingin'],g:[9e4,2e6],f:'Skema (coronagraph dan EUV)',c:'#ff6fa8',
 t:'CME: materinya ikut terlempar',p:'Kejadian yang sama, dilihat dari jauh. Tali magnet terpilin yang membawa filament melesat keluar, mengembang, dan mendorong gelembung plasma. Di depannya bisa terbentuk shock yang mempercepat proton.',
 w:'Flare adalah kilatan energi. CME adalah materi dan medan magnet yang terlempar. Sering bersamaan, tidak selalu.',q:'Apa bedanya CME dan flare?',s:'Materi kuliah: CME',
 cam:[0,6,0,.3,.16,25],u:{cor:1,euv:1,fil:1,flr:1,cme:1},lb:[['leading edge',0,3,0],['cavity',0,2,0],['core: tali magnet + filament',0,1,0],['shock',0,4,0]],clock:'ev',
 steps:['1. Tali magnet dan filament naik','2. Mengembang, flare di bawahnya','3. Lepas ke ruang antarplanet'],th:[.3,.65]},
{n:'Confined vs dynamical',lay:'Corona',T:[1e7,'flare: sekitar 10 juta K'],g:[2e4,3.4e6],f:'Skema',c:'#8fe388',
 t:'Confined atau dynamical flare?',p:'Bukan soal seberapa terang. Selama tali magnet jingga tertahan sangkar biru, ini baru flare. Begitu ia menembus batas hijau dan lepas, ada CME.',
 w:'Kelas C, M, X diukur dari puncak terang X-ray. Itu soal lain: kelas X pun bisa confined.',q:'Apa yang membedakan confined flare dari flare yang disertai CME?',s:'Materi kuliah: jenis flare. Batas kritis dan persentase: tambahan.',
 cam:[0,3.3,0,.42,.16,17.5],u:{cor:1,euv:1,fil:1,flr:1,cme:1,vsx:1,fk:.8,conf:1},lb:[['batas lepas',.6,6.2,0],['sangkar medan',3.2,2.4,0]],clock:'ev',th:[.19,.5],
 steps:['1. Tali magnet naik','2. Reconnection: flare menyala','3. Struktur utuh, atau jebol?'],
 b:[['Confined flare',v=>{tg.conf=1;ev=.03},1,0,'a'],['Dynamical flare',v=>{tg.conf=0;ev=.03},0,0,'a'],['Kelas C',v=>{tg.fk=.3;kls=0;ev=.03},0,0,'k'],['Kelas M',v=>{tg.fk=.8;kls=1;ev=.03},1,0,'k'],['Kelas X',v=>{tg.fk=1.5;kls=2;ev=.03},0,0,'k']]}];
CH.push(
{n:'Helmet streamer',lay:'Corona',T:[1500000,'1–2 juta K'],g:[6e4,1.6e6],f:'Model medan magnet',c:'#ffe39a',
 t:'Helmet streamer dan awal HCS',w:'Loop kecil active region kita ada di dasarnya. Helmet streamer juga sumber utama slow solar wind: 250–400 km/s, padat, dan sangat berubah-ubah.',q:'Gambarkan helmet streamer. Bagian mana yang tertutup, mana yang terbuka, dan di mana HCS mulai?',
 s:'Bentuk garis dihitung dari model medan 2D (tambahan).',
 cam:[0,6.6,0,.16,.1,26],u:{cor:1,euv:1,fil:1,wind:.6,strm:1},lb:[['loop tertutup (helm)',2.3,3.6,0],['cusp: ujung helm',0,6.4,0],['current sheet: awal HCS',0,12.5,0],['medan keluar (+)',-4.4,8.6,0],['medan masuk (−)',2.6,8.6,0],['coronal hole di sebelahnya',-8.2,.1,-1.6]],
 b:[['Dari depan',v=>go2([0,6.6,0,.16,.1,26]),1],['Serong 3D',v=>go2([0,6.2,0,.85,.24,27])]]},
{n:'Model CSHKP',lay:'Active region',T:[1.5e7,'15–20 juta K'],g:[2e4,3.6e6],f:'Animasi berhenti di sini',c:'#ffb35c',match:1,
 t:'',p:'',w:'',q:'',s:'Diagram kanan digambar ulang mengikuti skema Tsuneta (1997). Letak shock di animasi adalah skema.',
 cam:[0,2.85,0,.02,.06,10.2],u:{cor:1,euv:1,fil:.1,flr:.5,rec:.6},lb:[],clock:'mt',
 b:[['Bagian sebelumnya',v=>sel(mi-1),0,1],['Bagian berikutnya',v=>sel(mi+1),0,1]]},
{n:'3 bagian CME',lay:'Heliosphere',T:[2000000,'leading edge: corona'],g:[1e5,2.3e6],f:'Seperti coronagraph, cahaya putih',c:'#ff9a7a',
 t:'Struktur 3 bagian CME',w:'Kecepatannya 300–2500 km/s. Hanya sekitar 3% yang lebar (halo). CME adalah pendorong utama badai geomagnetik.',q:'Sebutkan 3 bagian CME dari luar ke dalam, dan apa isi tiap bagian.',
 s:'Gambar ini buatan, bukan data LASCO. Isi cavity: tambahan.',
 cam:[0,6,0,.3,.16,26],u:{cgr:1},lb:[['leading edge'],['cavity'],['core']],clock:'ev',th:[.3,.65],
 steps:['1. Muncul dari balik piringan','2. Tiga bagiannya terlihat','3. Mengembang ke heliosphere'],
 b:[['Dekat (merah)',v=>{tg.cg3=0},1,0,'k'],['Jauh (biru)',v=>{tg.cg3=1},0,0,'k'],['Leading edge',v=>{hlp(1,v)},0,1,'p'],['Cavity',v=>{hlp(2,v)},0,1,'p'],['Core',v=>{hlp(3,v)},0,1,'p']]});
/* sorot satu bagian CME; menekan lagi mematikan */
const hlp=(i,v)=>{[...$('extra').children].filter(b=>b.dataset.g==='p').forEach((b,k)=>b.setAttribute('aria-pressed',v&&k===i-1));U.cgp.value=v?i:0;};
/* bagian model CSHKP: nama, arti, letaknya di animasi */
const MI=[
['Prominence / filament eruption','Tali magnet yang membawa filament naik. Di model CSHKP inilah penggerak reconnection.','Gumpalan merah di puncak: filament yang sama sejak chromosphere.'],
['Reconnected U-loops','Garis yang baru tersambung di atas X. Bentuknya seperti huruf U dan melenting ke atas.','Bagian bawah lilitan yang membungkus tali magnet.'],
['Upward reconnection outflow','Plasma terlempar ke atas dari X. Di skema aslinya 100 km/s.','Percikan yang naik dari titik X.'],
['X-point','Tempat medan yang berlawanan arah bertemu. B = 0, dan garis medan berganti pasangan.','Titik tempat pinggangnya paling sempit.'],
['Separatrix lines','Batas antara garis yang sudah tersambung ulang dan yang belum. Garis persis di batas ini sedang mendapat giliran.','Garis yang membentuk huruf X.'],
['Slow magnetosonic standing shocks','Dua pasang shock yang menempel di X dan diam di tempat. Di sini energi medan berubah jadi panas dan gerak plasma.','Garis di dalam separatrix. Tidak disimulasikan, hanya digambar.'],
['Downward reconnection outflow','Plasma terlempar ke bawah dari X. Di skema aslinya 1000 km/s.','Percikan yang turun ke arah loop.'],
['Hot ridges','Plasma yang baru dipanaskan, 15–20 juta K, di antara shock dan separatrix. Panasnya mengalir turun ke kaki loop.','Daerah jingga di kedua sisi. Kakinya jatuh di dua ribbon.'],
['Fast magnetosonic shock','Outflow yang sangat cepat menabrak sesuatu yang diam: loop di bawah, dan tali magnet di atas. Ia berhenti mendadak dan memanas.','Dua batang merah muda.'],
['Cool channel','Celah yang lebih dingin tepat di atas puncak loop, di bawah ujung outflow.','Arsiran biru di atas loop.'],
['Reconnected cooling loops','Loop yang tersambung lebih dulu. Sekarang padat dan mulai mendingin, terang di soft X-ray.','Loop pasca-flare di dasar.']];
let kls=1,mi=0;
const ORD=['Limb darkening','Granulasi','Sunspot','Plage','Filament','Transition region','Corona','Coronal hole','Helmet streamer','Active region','Reconnection','Flare','Model CSHKP','Confined vs dynamical','CME','3 bagian CME'];
CH.sort((a,b)=>ORD.indexOf(a.n)-ORD.indexOf(b.n));
const tap=t=>[...$('extra').children].find(b=>b.textContent===t).click();
/* sc: [bagian waktu, kalimat, aksi]; d: lama dalam detik */
const TX={
'Limb darkening':{d:13,p:'Kita mulai dari seluruh Matahari. Di pusat piringan, pandanganmu menembus tegak lurus sampai bagian yang dalam dan panas. Di tepi (limb), ia masuk miring, jadi sudah terhenti di bagian atas yang lebih dingin. Dua titik gelap di tengah itu tujuan kita.',
 sc:[[0,'Tepi Matahari lebih gelap: di sana kita hanya melihat bagian atas photosphere yang lebih dingin.'],[.6,'Dua titik gelap di tengah itu tujuan kita. Ayo turun.']]},
'Granulasi':{d:10,p:'Kita turun ke photosphere, di sebelah dua titik gelap tadi. Permukaannya mendidih: tiap sel terang adalah plasma panas yang naik dari convective zone, dan garis gelapnya plasma dingin yang turun.',
 sc:[[0,'Dari dekat, permukaannya mendidih: plasma panas naik, yang dingin turun.']]},
'Sunspot':{d:11,p:'Ini salah satu titik gelap tadi. Medan magnet yang kuat muncul dari dalam dan menghambat pendidihan itu, jadi panas dari bawah sulit sampai. Umbra sekitar 4500 K, penumbra 5000 K, sekitarnya 5800 K.',
 sc:[[0,'Di sini medan magnet menembus ke luar dan menahan konveksi. Lebih dingin, jadi lebih gelap: sunspot.'],[.6,'Ikuti medan magnetnya ke atas.']]},
'Plage':{d:11,p:'Kita ikuti medan itu naik ke chromosphere, terlihat di H-alpha. Kedua sunspot masih tampak. Bercak terang di dekatnya adalah plage, dan pita gelap di antara kedua sunspot adalah filament.',
 sc:[[0,'Satu lapis di atasnya, chromosphere. Medan yang sama menerangi plage di sekitar kedua sunspot.'],[.6,'Pita gelap di antara keduanya adalah tokoh utama cerita ini.']]},
'Filament':{d:15,p:'Pita gelap tadi dari dekat: plasma dingin dan rapat yang digantung medan magnet. Ia terbaring tepat di garis batas antara kedua polaritas, dan medan yang menyangganya terpilin seperti tali. Ingat tali ini, nanti ia yang meletus.',
 sc:[[0,'Filament: plasma dingin yang digantung oleh tali magnet yang terpilin.'],[.5,'Dari samping ia tampak terang, dan namanya jadi prominence. Bendanya sama.',()=>tap('Dari samping: prominence')]]},
'Transition region':{d:11,p:'Di sekitar filament, plasma makin renggang ke atas. Lalu dalam lapisan yang sangat tipis, suhunya melonjak sekitar 30 kali lipat. Di bawah lembaran ungu partikel rapat dan pelan, di atasnya jarang dan sangat cepat.',
 sc:[[0,'Naik sedikit lagi, dan suhu melonjak dari 35.000 K ke sekitar 1 juta K.']]},
'Corona':{d:13,p:'Kita sampai di corona. Garis medan yang keluar dari sunspot kiri melengkung dan masuk ke sunspot kanan. Plasma jutaan kelvin terperangkap di sepanjangnya: coronal loop. Filament tadi masih terbaring di bawahnya.',
 sc:[[0,'Corona. Medan dari sunspot kiri melengkung ke sunspot kanan dan memerangkap plasma jutaan kelvin.'],[.6,'Apa yang memanaskannya? Gelombang atau nanoflare. Porsinya belum diketahui.']]},
'Coronal hole':{d:12,p:'Sebelum lanjut, tengok tetangganya. Bercak gelap ini hampir satu polaritas saja, jadi garis medannya tidak punya pasangan di dekat situ dan terbuka ke luar. Plasma lolos, tinggal sedikit yang bersinar.',
 sc:[[0,'Tidak semua medan menutup. Di coronal hole ia terbuka, dan plasma lolos sebagai fast solar wind.']]},
'Active region':{d:11,p:'Kembali ke daerah kita. Dua sunspot, plage, loop, dan filament yang sudah kita lewati ternyata satu kesatuan: active region. Kedua polaritasnya berdekatan, jadi medannya tertutup dan plasmanya terperangkap.',
 sc:[[0,'Sunspot, plage, loop, dan filament tadi adalah satu kesatuan: active region.'],[.6,'Medannya terus terpilin dan menyimpan energi. Sampai suatu saat...']]},
'Reconnection':{d:21,t:'Kenapa loop punya pinggang',p:'Tali magnet naik dan meregangkan loop. Di bawahnya medan kiri dan kanan saling meniadakan, jadi tekanan magnet (B²/2μ₀) hampir nol. Medan kuat di kedua sisi mendorong kaki loop masuk: jadilah pinggang.',
 w:'Titik X tidak menarik. Di sana kedua kaki berganti pasangan: loop baru di bawah, lilitan baru di atas.',q:'Kenapa loop menyempit di bawah tali magnet, dan apa yang terjadi di titik X?',
 sc:[[0,'Tali magnet yang membawa filament mulai naik. Loop di atasnya teregang.'],[.33,'Di bawahnya tekanan magnet rendah. Medan di kedua sisi mendorong masuk: terbentuk pinggang.'],[.56,'Kedua kaki bertemu di titik X dan berganti pasangan.']]},
'Flare':{d:16,p:'Kejadian yang sama, sekarang lihat permukaannya. Energi dari titik X mengalir turun di sepanjang garis yang baru tersambung, dan kaki-kakinya menyala: dua pita terang (ribbon). Makin luar loop yang tersambung, makin jauh kedua pita itu berpisah.',
 sc:[[0,'Kejadian yang sama, sekarang lihat permukaannya.'],[.2,'Energi dari titik X turun dan menyalakan dua pita terang. Inilah flare.'],[.6,'Loop baru yang panas tertinggal di bawah.']]},
'Helmet streamer':{d:16,p:'Sekarang mundur. Di atas active region kita ada struktur yang jauh lebih besar. Bagian bawahnya loop tertutup, berbentuk seperti helm. Di atas cusp, solar wind menarik garisnya sampai terbuka. Di kiri medan mengarah keluar, di kanan masuk, dan lapisan tipis di antaranya adalah awal HCS.',
 sc:[[0,'Di atas daerah kita berdiri helmet streamer: tertutup di bawah, terbuka di atas.'],[.4,'Di kiri medan keluar, di kanan medan masuk. Batas di antaranya memanjang jadi heliospheric current sheet.'],[.72,'Dari sekitar sini berasal slow solar wind.',()=>tap('Serong 3D')]]},
'Model CSHKP':{d:50,sc:MI.map((m,i)=>[i/11,m[0]+': '+m[1].split('. ')[0].replace(/\.$/,'').replace(/^./,x=>x.toLowerCase())+'.',()=>sel(i)])},
'Confined vs dynamical':{d:27,p:'Flare sudah menyala, tali magnetnya masih naik. Confined: struktur magnet di atasnya (sangkar biru) tetap utuh dan plasmanya jatuh lagi. Dynamical: strukturnya jebol, garis medannya tersusun ulang, dan tali lolos sebagai CME.',
 sc:[[0,'Confined flare: struktur magnetnya tetap utuh. Tali tertahan, plasmanya jatuh lagi.'],[.5,'Dynamical flare: strukturnya jebol, dan tali magnet lepas.',()=>tap('Dynamical flare')]]},
'3 bagian CME':{d:20,p:'CME yang sama dari jauh. Sebuah piringan menutup Matahari (lingkaran putih) supaya corona yang redup terlihat. Leading edge: plasma corona yang tersapu di depan. Cavity: rongga yang lebih renggang. Core: tali magnet dan filament yang kita ikuti sejak chromosphere.',
 sc:[[0,'Dari jauh, dengan Matahari ditutup piringan, CME kita terlihat punya tiga bagian.'],[.28,'Leading edge: plasma corona yang tersapu di depan.',()=>tap('Leading edge')],[.45,'Cavity: rongga yang lebih renggang.',()=>tap('Cavity')],[.6,'Core: tali magnet dan filament yang kita ikuti sejak awal.',()=>tap('Core')],[.8,'Semuanya berawal dari medan magnet yang muncul di dua titik gelap tadi.',()=>{tap('Core');tap('Jauh (biru)');}]]},
'CME':{d:16,p:'Di cerita kita, sangkarnya jebol. Tali magnet dan filament yang kita lihat sejak chromosphere terlempar keluar, mengembang, dan mendorong gelembung plasma. Di depannya bisa terbentuk shock yang mempercepat proton.',
 sc:[[0,'Tali magnet dan filament kita terlempar ke ruang antarplanet: CME.'],[.6,'Di depannya leading edge, di dalamnya cavity, dan di intinya tali magnet kita.']]}};
CH.forEach(c=>Object.assign(c,TX[c.n]));

/* ---------- shader ---------- */
const N=`float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .5*ns(p)+.25*ns(p*2.03+7.)+.125*ns(p*4.1+3.)+.0625*ns(p*8.2);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
vec3 vor(vec2 x,float t){vec2 n=floor(x),f=fract(x);float a=9.,b=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=h2(n+g);float k=o.x;o=.5+.42*sin(t+6.283*o);float d=length(g+o-f);if(d<a){b=a;a=d;id=k;}else b=min(b,d);}return vec3(a,b,id);}
const vec2 A=vec2(${S1[0].toFixed(2)},${S1[1].toFixed(2)}),B=vec2(${S2[0].toFixed(2)},${S2[1].toFixed(2)});
float pilx(float z){return .42*sin(z*.95);}`;
const VS=`varying vec2 q;varying vec3 vn,vw;void main(){vec3 d=normalize(position);float a=acos(clamp(d.y,-1.,1.));q=length(d.xz)>1e-5?normalize(d.xz)*a*${RS}.:vec2(0);vn=d;vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const U={t:{value:0},chrom:{value:0},spic:{value:0},fil:{value:0},tr:{value:0},cor:{value:0},wave:{value:0},nano:{value:0},part:{value:0},wind:{value:0},px:{value:1},euv:{value:0},rec:{value:0},flr:{value:0},cme:{value:0},lim:{value:0},ldn:{value:0},vsx:{value:0},fk:{value:0},conf:{value:0},yx:{value:1},hx:{value:1.3},rr:{value:0},cI:{value:.2},wx:{value:.8},sp:{value:.3},sh:{value:.4},prs:{value:0},strm:{value:0},cgr:{value:0},cg3:{value:0},cgp:{value:0},cgv:{value:new Vector3(1,1,1)},rt:{value:.12},ev:{value:.05}};
const tg={chrom:0,spic:0,fil:0,tr:0,cor:0,wave:0,nano:0,part:0,wind:0,euv:0,rec:0,flr:0,cme:0,lim:0,ldn:0,vsx:0,fk:0,conf:0,prs:0,strm:0,cgr:0,cg3:0};
const mat=(v,f,o={})=>new ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:'uniform float t,chrom,spic,fil,tr,cor,wave,nano,part,wind,euv,rec,flr,cme,rt,ev,lim,ldn,vsx,fk,conf,prs,yx,hx,cI,wx,sp,sh,strm;\n'+N+f.replace('void main()','void m0()')+'\nvoid main(){m0();gl_FragColor.rgb=pow(max(gl_FragColor.rgb,vec3(0)),vec3(1.9));}',transparent:true,depthWrite:false,...o});
const photo=mat(VS,`varying vec2 q;varying vec3 vn,vw;
void main(){float mu=max(0.,dot(vn,normalize(cameraPosition-vw)));float fw=max(fwidth(q.x),fwidth(q.y));
 vec2 w=q+.12*vec2(ns(vec3(q*3.,t*.05)),ns(vec3(q*3.+9.,t*.05)));vec3 v=vor(w*3.4,t*.35);float e=v.y-v.x;float g=smoothstep(-.04,.3,e)*(.68+.42*v.z)+.18*(1.-v.x)+.12*fb(vec3(q*14.,t*.2));g=mix(g,.72,smoothstep(.05,.22,fw));
 float s=1.;for(int i=0;i<2;i++){vec2 d=q-(i==0?A:B);float R=i==0?1.02:.86,an=atan(d.y,d.x),r=length(d)/R*(1.+.13*(ns(vec3(cos(an)*2.4+float(i)*7.,sin(an)*2.4,1.))-.5));
  float fibr=ns(vec3(cos(an)*17.,sin(an)*17.,r*2.6-t*.13))*.6+ns(vec3(cos(an)*38.,sin(an)*38.,r*4.-t*.2))*.4;
  float pen=.24+.5*smoothstep(.25,.8,fibr)+.1*r;float um=.035+.05*fb(vec3(d*9.,t*.1));
  float in1=smoothstep(.40,.52,r+.1*(fibr-.5)),out1=smoothstep(.9,1.06,r+.16*(fibr-.5));g=mix(mix(um,pen,in1),g,out1);s=min(s,out1);}
 vec3 c=mix(vec3(.16,.03,.004),vec3(.95,.38,.07),smoothstep(0.,.62,g));c=mix(c,vec3(1.25,.9,.5),smoothstep(.55,1.25,g));
 vec3 ed=pow(vec3(.42+.58*mu,.3+.7*mu,.18+.82*mu),vec3(.95));c*=mix(vec3(.28+.78*mu),mix(vec3(1.),ed,ldn),lim);c*=1.-.86*max(cor*.95,tr*.8);gl_FragColor=vec4(c,1.);}`,{transparent:false,depthWrite:true});
const chro=mat(VS,`varying vec2 q;varying vec3 vn,vw;
void main(){float mu=max(0.,dot(vn,normalize(cameraPosition-vw)));vec2 a=q-A,b=q-B;float ra=length(a),rb=length(b);
 vec2 z=vec2(dot(a,b),a.y*b.x-a.x*b.y)/max(1e-4,ra*rb);float ph=log(max(.02,ra)/max(.02,rb));
 float near=exp(-min(ra,rb)*.33);float fi=ns(vec3(z*15.,ph*2.4+t*.05))*.55+ns(vec3(z*34.,ph*5.-t*.08))*.45;
 float mo=fb(vec3(q*2.4,t*.04))*1.05;float n=mix(mo,fi,clamp(near*1.5,0.,.85));
 vec3 v=vor(q*.55+3.,0.);float net=1.-smoothstep(.0,.16,v.y-v.x);n+=.22*net*ns(vec3(q*6.,t*.1))*(1.-near);
 float pl=max(exp(-pow((ra-1.55)/.62,2.)),exp(-pow((rb-1.5)/.66,2.)));pl=max(pl,1.25*exp(-pow(length((q-vec2(1.5,3.05))*vec2(.8,1.15))/.85,2.)));pl*=smoothstep(.34,.6,fb(vec3(q*1.5+4.,t*.02))+.12);
 pl*=.65+.6*ns(vec3(q*9.,t*.25));float sp=smoothstep(.36,.75,min(ra,rb*1.15));
 vec3 c=mix(vec3(.10,.004,.004),vec3(.85,.09,.035),smoothstep(.12,.85,n));c*=.8;c+=vec3(.95,.42,.2)*pl*.8;c*=mix(.16,1.,sp);
 c*=.35+.7*mu;c+=vec3(.9,.1,.06)*pow(1.-mu,5.)*.7;c*=1.-.72*max(cor*.9,tr*.55);gl_FragColor=vec4(c,chrom);}`);
const trm=mat(VS,`varying vec2 q;varying vec3 vn,vw;
void main(){float mu=max(0.,dot(vn,normalize(cameraPosition-vw)));vec3 v=vor(q*.9+fb(vec3(q*2.,t*.05)),t*.08);float net=1.-smoothstep(0.,.3,v.y-v.x);
 float m=min(length(q-A),length(q-B));float moss=exp(-pow((m-1.1)/.8,2.))*smoothstep(.3,.7,fb(vec3(q*5.,t*.15))+.1);
 float i=.12+.55*net*(.5+ns(vec3(q*7.,t*.3)))+1.2*moss;vec3 c=mix(vec3(.45,.12,.95),vec3(1.,.55,1.),net)*i;
 float a=(.18+.5*i)*tr;c+=vec3(.7,.3,1.)*pow(1.-mu,3.)*.55;a=max(a,pow(1.-mu,3.)*.55*tr);gl_FragColor=vec4(c*a*(1.-.55*cor),1.);}`,{blending:AdditiveBlending});
const halo=mat(`varying vec3 vw;void main(){vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,`varying vec3 vw;
void main(){vec3 C=vec3(0,-${RS}.,0),d=normalize(vw-cameraPosition),o=cameraPosition-C;float b=dot(o,d);vec3 p=o-d*b;float h=length(p)-${RS}.;if(b>0.)h=length(o)-${RS}.;h=max(0.,h);
 vec3 n=normalize(p);float st=fb(vec3(n.x*9.,n.z*9.,2.+t*.02));
 vec3 c=vec3(1.,.13,.07)*exp(-h*5.)*.8*chrom*(1.-cor)+vec3(.12,.34,.75)*exp(-h*.33)*(.25+1.2*st)*cor*.5+vec3(.5,.2,.9)*exp(-h*3.)*tr*.35*(1.-cor*.6)+vec3(1.,.55,.2)*exp(-h*9.)*.5*(1.-chrom)*(1.-lim);
 vec3 sg=d*150.,sd=floor(sg);float s=step(.985,h1(sd*1.7))*smoothstep(.32,.05,length(fract(sg)-.5));c+=vec3(.75,.85,1.)*s*(.15+.5*h1(sd))*smoothstep(.4,2.2,h);
 gl_FragColor=vec4(c,1.);}`,{side:BackSide,transparent:false});
const spm=mat(`attribute vec3 ip;attribute vec4 is;varying float y;varying float al;uniform float t,spic;
void main(){float ph=fract(t*.12*is.y+is.x),g=sin(3.14159*ph);vec3 up=normalize(ip+vec3(0,${RS}.,0)),r=normalize(cross(up,vec3(.3,.1,1.))),f=cross(r,up);y=position.y+.5;
 vec3 lean=(r*is.z+f*is.w)*y*y;vec3 p=ip+(r*position.x+f*position.z)*.021+up*y*(.12+.5*is.x)*g+lean*.16;al=g*spic;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 `varying float y;varying float al;void main(){gl_FragColor=vec4(vec3(1.,.2,.1)*(1.-y)*al*.55,1.);}`,{blending:AdditiveBlending});
const film=mat(`attribute vec2 k;attribute float top;varying vec2 u2;varying vec3 vw;varying float tp;uniform float ev,flr,cme,conf,rec,hx;float RH(float e,float b,float cf){float r=smoothstep(.04,1.,e);return mix(.9+mix(3.6,11.5,b)*r*r,.9+2.3*smoothstep(.04,.42,e)*(1.-.8*smoothstep(.52,.95,e)),cf);}void main(){u2=k;tp=top;float rise=smoothstep(.04,1.,ev);rise=mix(flr*rise*rise,flr*(RH(ev,1.,1.)-.9)/11.,conf);vec3 up=normalize(position+vec3(0,${RS}.,0));float arch=sin(3.14159*clamp(k.x,0.,1.));vec4 w=modelMatrix*vec4(position+up*mix(arch*rise*mix(3.5,11.,cme),sqrt(arch)*(hx-1.25),smoothstep(.2,.5,rec)),1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 `varying vec2 u2;varying vec3 vw;varying float tp;
void main(){float u=u2.x,v=u2.y,id=floor(tp*10.+.5);vec3 C=vec3(0,-${RS}.,0),d=normalize(vw-cameraPosition),o=vw-C;float b=dot(o,d),r=${RS}.25,ds=b*b-dot(o,o)+r*r;float disk=b<0.?smoothstep(-.4,.5,ds):0.;
 float en=smoothstep(0.,.07,u)*smoothstep(1.,.93,u);float a;
 if(tp<5.){float ft=pow(abs(sin(u*3.14159*4.5+.4)),7.);float low=mix(.42,.0,ft),hi=.72+.24*ns(vec3(u*7.,id,t*.05));
  float th=ns(vec3(u*110.+sin(v*4.+t*.3)*.5,v*2.2+t*.16,id))*.65+ns(vec3(u*230.,v*4.+t*.25,id+4.))*.35;
  a=smoothstep(low,low+.12,v)*smoothstep(hi,hi-.2,v)*smoothstep(.22,.72,th);}
 else{float e=1.-abs(v*2.-1.);float th=ns(vec3(u*60.+v*7.,v*5.,id+t*.1));a=smoothstep(0.,.55,e)*smoothstep(.12,.55,th)*disk;}
 a*=en*fil*mix((1.-.8*flr*smoothstep(.55,1.,ev))*(1.-.7*cme*smoothstep(.15,.55,ev)),1.,conf);vec3 dark=vec3(.035,.004,.004),br=vec3(1.25,.30,.13)*(.75+.7*ns(vec3(u*50.,v*6.-t*.2,id)));
 gl_FragColor=vec4(mix(br,dark,disk),min(.97,a*mix(.5,1.5,disk)));}`,{side:DoubleSide});
const lpm=mat(`attribute vec4 a;attribute vec3 dir;uniform float t,wave;varying float u,s,hh,rim;varying vec3 n2,vv;void main(){u=a.x;s=a.y;hh=a.z;
 vec3 p=position+dir*wave*.11*hh*sin(u*3.14159)*sin(u*16.-t*3.2+s*40.);vec4 m=modelViewMatrix*vec4(p,1.);n2=normalize(normalMatrix*normal);vv=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
 `varying float u,s,hh;varying vec3 n2,vv;void main(){float f=abs(dot(n2,vv));float fl=ns(vec3(u*13.*hh-t*(.5+s),s*90.,1.))*.7+ns(vec3(u*40.*hh-t*1.4,s*50.,3.))*.5;
 vec3 c=mix(vec3(.16,.5,1.),vec3(1.,.72,.32),smoothstep(.35,.8,s));c=mix(c,mix(vec3(1.,.55,.12),vec3(1.,.9,.6),smoothstep(.35,.8,s)),euv);float heat=(.34+.36*wave+.22*nano)*(1.-.8*max(rec,max(flr,cme)))*(1.-.35*strm);float i=(.12+fl*fl*1.1)*heat*(.55+.45*smoothstep(0.,.25,min(u,1.-u))+.9*exp(-min(u,1.-u)*22.));
 float T=t*(.2+.22*s)+s*97.,k=floor(T),fr=fract(T),on=step(.45,h1(vec3(k,s*53.,2.))),u0=.15+.7*h1(vec3(k,s*31.,5.));float w=.015+.09*fr;float fsh=on*nano*exp(-pow((u-u0)/w,2.))*exp(-fr*5.)*2.3;
 gl_FragColor=vec4((c*i+vec3(1.,.93,.8)*fsh)*cor*pow(f,.8),1.);}`,{blending:AdditiveBlending});
const ptm=mat(`attribute vec4 s;uniform float t,part,px;varying vec3 c;varying float al;void main(){float hot=smoothstep(.5,.72,s.y);float sp=mix(.35,3.2,hot),am=mix(.018,.16,hot);
 vec3 o=vec3(sin(t*sp*(1.+s.w)+s.x*60.),cos(t*sp*(1.3-s.w*.5)+s.z*50.),sin(t*sp*.8+s.w*70.))*am;vec4 m=modelViewMatrix*vec4(position+o,1.);c=mix(vec3(1.,.28,.12),vec3(.45,.75,1.),smoothstep(.46,.62,s.y));c=mix(c,vec3(.85,.45,1.),exp(-pow((s.y-.55)/.07,2.)));al=part*mix(1.7,1.2,hot);gl_PointSize=mix(3.6,5.,hot)*px*5./-m.z;gl_Position=projectionMatrix*m;}`,
 `varying vec3 c;varying float al;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*al*exp(-d*d*3.)*smoothstep(1.,.7,d),1.);}`,{blending:AdditiveBlending});
const wdm=mat(`attribute vec4 s;uniform float t,wind,px;varying float al;void main(){float f=fract(s.x+t*(.06+.05*s.y));vec3 up=normalize(position+vec3(0,${RS}.,0));vec3 p=position+up*f*13.+vec3(s.z-.5,0.,s.w-.5)*f*f*7.;vec4 m=modelViewMatrix*vec4(p,1.);al=wind*sin(3.1416*f);gl_PointSize=3.2*px*9./-m.z;gl_Position=projectionMatrix*m;}`,
 `varying float al;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.45,.75,1.)*al*exp(-d*d*3.)*smoothstep(1.,.7,d),1.);}`,{blending:AdditiveBlending});

/* ---------- geometri ---------- */
function tube(pts,rad,meta,out){const n=pts.length,K=6;const base=out.p.length/3;const T=new Vector3(),X=new Vector3(),Y=new Vector3(),side=meta.dir;
 for(let i=0;i<n;i++){T.subVectors(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]).normalize();X.crossVectors(T,side).normalize();Y.crossVectors(T,X);const u=i/(n-1);
  for(let j=0;j<K;j++){const a=j/K*6.28319,c=Math.cos(a),s=Math.sin(a),nx=X.x*c+Y.x*s,ny=X.y*c+Y.y*s,nz=X.z*c+Y.z*s;out.p.push(pts[i].x+nx*rad,pts[i].y+ny*rad,pts[i].z+nz*rad);out.n.push(nx,ny,nz);out.a.push(u,meta.s,meta.h,0);out.d.push(side.x,side.y,side.z);
   if(i<n-1){const p=base+i*K+j,q=base+i*K+(j+1)%K;out.i.push(p,q,p+K,q,q+K,p+K);}}}}
const geo=o=>{const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(o.p),3));g.setAttribute('normal',new BufferAttribute(new Float32Array(o.n),3));g.setAttribute('a',new BufferAttribute(new Float32Array(o.a),4));g.setAttribute('dir',new BufferAttribute(new Float32Array(o.d),3));g.setIndex(o.i);return g;};
function loops(){const o={p:[],n:[],a:[],d:[],i:[]};
 const add=(x1,z1,x2,z2,H,lean,rad)=>{const pts=[],dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;for(let i=0;i<=64;i++){const a=Math.PI*i/64,f=(1-Math.cos(a))/2,h=Math.sin(a)*H,sp=Math.sin(a)*lean;pts.push(M(x1+dx*f+nx*sp,h+.02,z1+dz*f+nz*sp));}tube(pts,rad,{s:R(),h:Math.min(1.6,H/2),dir:new Vector3(nx,0,nz)},o);};
 for(let i=0;i<64;i++){const q=(i+.5)/64,a=(R()-.5)*2.7,r=.25+1.35*q;const x1=S1[0]-Math.cos(a)*r*(R()<.35?-.5:1),z1=S1[1]+Math.sin(a)*r*1.25,x2=S2[0]+Math.cos(a)*r*.95,z2=S2[1]+Math.sin(a)*r*1.2;add(x1,z1,x2,z2,1.45+q*2.9+R()*.35,Math.sin(a)*(1.1+1.6*q),.014+.02*R());}
 for(let i=0;i<34;i++){const an=R()*6.28,r=4.8+R()*6,x=Math.cos(an)*r,z=Math.sin(an)*r-1,b=R()*6.28,l=.5+R()*1.3;if(Math.hypot(x+8.2,z+1.6)<4.4)continue;add(x-Math.cos(b)*l,z-Math.sin(b)*l,x+Math.cos(b)*l,z+Math.sin(b)*l,.4+l*.8,(R()-.5)*.5,.013);}
 for(let i=0;i<46;i++){const x=-8.2+(R()-.5)*4.4,z=-1.6+(R()-.5)*4.4,pts=[];for(let k=0;k<=50;k++){const f=k/50;pts.push(M(x+(x+8.2)*f*f*1.3-f*f*1.6,.03+f*11,z+(z+1.6)*f*f*1.3));}tube(pts,.014,{s:R()*.3,h:1.2,dir:new Vector3(1,0,.2)},o);}
 return geo(o);}
function filg(){const p=[],k=[],tp=[],ix=[],U_=150;const sheet=(fn,V,id)=>{const b=p.length/3;for(let i=0;i<=U_;i++)for(let j=0;j<=V;j++){const w=fn(i/U_,j/V);p.push(w.x,w.y,w.z);k.push(i/U_,j/V);tp.push(id);if(i<U_&&j<V){const a=b+i*(V+1)+j;ix.push(a,a+1,a+V+1,a+1,a+V+2,a+V+1);}}};
 for(let s=0;s<8;s++){const off=(s-3.5)*.065;sheet((u,v)=>{const z=(u-.5)*6.6,ft=Math.pow(Math.abs(Math.sin(u*Math.PI*4.5+.4)),7);return M(pil(z)+off*(1.4-v*.6)+ft*(1-v)*(1-v)*(.55*(s%2?1:.6)),.16+v*(1.05+.25*Math.sin(u*Math.PI)),z);},10,s*.4);}
 for(let s=0;s<4;s++)sheet((u,v)=>{const z=(u-.5)*6.6;return M(pil(z)+(v-.5)*(.55-.05*s),.5+s*.16,z);},4,6+s);
 const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(p),3));g.setAttribute('k',new BufferAttribute(new Float32Array(k),2));g.setAttribute('top',new BufferAttribute(new Float32Array(tp),1));g.setIndex(ix);return g;}
function spicg(){const g=new InstancedBufferGeometry(),c=new ConeGeometry(1,1,5,4,true);g.index=c.index;g.setAttribute('position',c.attributes.position);const n=5200,ip=new Float32Array(n*3),is=new Float32Array(n*4);for(let i=0;i<n;i++){let x,z;do{const a=R()*6.283,r=Math.sqrt(R())*11;x=Math.cos(a)*r;z=Math.sin(a)*r;}while(Math.hypot(x-S1[0],z-S1[1])<1||Math.hypot(x-S2[0],z-S2[1])<.9);const m=M(x,.2,z);ip.set([m.x,m.y,m.z],i*3);is.set([R(),.6+R(),(R()-.5)*2,(R()-.5)*2],i*4);}g.setAttribute('ip',new InstancedBufferAttribute(ip,3));g.setAttribute('is',new InstancedBufferAttribute(is,4));g.instanceCount=n;return g;}
function pts(n,fn){const p=new Float32Array(n*3),s=new Float32Array(n*4);for(let i=0;i<n;i++){const[a,b]=fn(i/n);p.set([a.x,a.y,a.z],i*3);s.set(b,i*4);}const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(p,3));g.setAttribute('s',new BufferAttribute(s,4));return g;}


/* ---------- permukaan EUV, reconnection 3D, flare, CME ---------- */
const G=`float pz(float z){return .42*sin(z*.95);}vec3 S(float x,float h,float z){float p=max(1e-4,length(vec2(x,z))),a=p/${RS}.,k=sin(a)*(${RS}.+h)/p;return vec3(x*k,cos(a)*(${RS}.+h)-${RS}.,z*k);}`;
const euvm=mat(VS,`varying vec2 q;varying vec3 vn,vw;
float pz(float z){return .42*sin(z*.95);}
void main(){float mu=max(0.,dot(vn,normalize(cameraPosition-vw)));
 vec2 wq=q+.9*vec2(fb(vec3(q*.9,t*.02))-.47,fb(vec3(q*.9+17.,t*.02))-.47);float m1=fb(vec3(wq*1.1,t*.03)),m2=fb(vec3(wq*3.1+5.,t*.06)),m3=fb(vec3(wq*8.+9.,t*.12));
 float wis=1.-abs(2.*fb(vec3(wq*vec2(5.,2.6)+3.,t*.05))-.94);wis=pow(clamp(wis,0.,1.),7.);float net=clamp(1.5*m2*m1*2.-.25,0.,1.);
 float g=.21+.27*smoothstep(.25,.7,m1)*(.45+m2)+.2*(m3-.35)+.13*wis*smoothstep(.3,.6,m1);g=max(g,.17);
 float ra=length(q-A),rb=length(q-B);float ar=exp(-pow(length((q-vec2(0.,.2))*vec2(.62,1.))/2.6,2.));
 float moss=(exp(-pow((ra-1.25)/.75,2.))+exp(-pow((rb-1.15)/.75,2.)))*smoothstep(.25,.75,fb(vec3(q*5.,t*.2)));
 g+=.55*ar*(.5+fb(vec3(q*3.,t*.15)))+.75*moss;
 g*=1.-.92*max(exp(-pow(ra/.72,4.)),exp(-pow(rb/.6,4.)));
 g*=1.-.8*exp(-pow((q.x-pz(q.y))/.2,2.))*smoothstep(3.6,2.6,abs(q.y));
 float hd=length((q-vec2(-8.2,-1.6))*vec2(1.,.85))+2.4*(fb(vec3(q*.75,7.))-.5);float hole=1.-smoothstep(2.6,3.5,hd);
 vec3 c=mix(vec3(.03,.008,.001),vec3(.62,.3,.03),smoothstep(.05,.6,g));c=mix(c,vec3(1.3,1.0,.5),smoothstep(.62,1.35,g));
 float bp=step(.975,h1(floor(vec3(q*3.,1.))))*smoothstep(.3,.1,length(fract(q*3.)-.5));
 c=mix(c,vec3(.012,.012,.03)+vec3(.05,.035,.02)*net+vec3(.5,.45,.3)*bp,hole);
 float sep=sp,dx=abs(q.x-pz(q.y));float on=smoothstep(.17,.23,ev)*(1.-.6*smoothstep(.6,1.,ev));
 float rib=exp(-pow((dx-sep-.12*(fb(vec3(q*4.,t*.4))-.5))/.13,2.))*smoothstep(2.9,1.8,abs(q.y));
 c+=vec3(2.2,1.5,.9)*rib*on*flr*mix(1.,fk,vsx)+vec3(.18,.08,.03)*flr*on*exp(-pow(length(q)/2.6,2.));
 c*=.45+.62*mu;c*=1.-.62*flr*smoothstep(.12,.24,ev)*(1.-rib*on);c+=vec3(.55,.28,.05)*pow(1.-mu,4.)*(1.-hole);gl_FragColor=vec4(c,euv);}`);
const dot_=`varying vec3 c;varying float al;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*al*1.5*exp(-d*d*2.6)*smoothstep(1.,.7,d),1.);}`;
const PV=(body)=>mat(G+`float RH(float e,float b,float cf){float r=smoothstep(.04,1.,e);return mix(.9+mix(3.6,11.5,b)*r*r,.9+2.3*smoothstep(.04,.42,e)*(1.-.8*smoothstep(.52,.95,e)),cf);}attribute vec4 s;uniform float t,rt,ev,rec,flr,cme,px,vsx,fk,conf,sp,sh;varying vec3 c;varying float al;void main(){vec3 p=vec3(0);float sz=3.;al=0.;c=vec3(1);`+body+`vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=sz*px*11./max(1.,-mv.z);gl_Position=projectionMatrix*mv;}`,dot_,{blending:AdditiveBlending});
/* s = (u, sisi, irisan z, garis) */
const recm=mat(`attribute vec4 s;attribute float v;uniform float t,rec,px;varying vec3 c;varying float al;void main(){float hi=s.w;c=mix(vec3(.2,.55,1.),vec3(1.,.5,.12),smoothstep(-.12,.12,s.y));
 float pul=pow(.5+.5*cos(6.28318*(s.x*4.-t*.55)),10.);al=rec*v*(mix(.2,.95,hi)*(abs(s.z)<.1?1.:.5)+pul*mix(.1,.4,hi));vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=mix(3.4,5.6+1.6*pul,hi)*px*11./max(1.,-mv.z);gl_Position=projectionMatrix*mv;}`,dot_,{blending:AdditiveBlending});
/* titik X, jet, dan sumbu tali: s = (fase, jenis, z, sebar) */
const jetm=mat(G+`attribute vec4 s;uniform float t,rec,px,yx,hx,rr;varying vec3 c;varying float al;void main(){float z=s.z,k=sqrt(max(0.,1.-z*z/13.)),f=fract(s.x+t*.6),sz=4.;vec3 p;
 if(s.y>2.5){float zz=-3.55+7.1*s.x,kk=sqrt(max(0.,1.-zz*zz/13.));float w=t*1.5+s.x*60.+s.w*6.28;p=S(pz(zz)*.6+cos(w)*.13,max(.02,hx*kk)+sin(w)*.13,zz);c=mix(vec3(1.,.3,.25),vec3(1.,.8,.5),s.w);al=rec*.5;sz=5.;}
 else if(s.y>1.5){p=S(pz(z)*.6,yx*k,z);c=vec3(1.,.9,.65);sz=7.+9.*rr;al=rec*(.05+.13*rr)*(.75+.25*sin(t*9.+z*5.));}
 else{float up=s.y>0.?1.:0.;float y=mix(yx*(1.-.75*f),mix(yx,hx-.25,f),up);p=S(pz(z)*.6+(s.w-.5)*(.1+f*mix(1.7,.7,up)),y*k,z+(s.w-.5)*.2);c=mix(vec3(1.,.95,.8),vec3(1.,.4,.1),f);al=rec*(1.-f)*rr*.6;}
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=sz*px*11./max(1.,-mv.z);gl_Position=projectionMatrix*mv;}`,dot_,{blending:AdditiveBlending});
/* peta tekanan magnet B^2 di bidang tengah */
const prsm=mat(`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 q;void main(){float x=q.x,y=q.y,L=2.3,v=y+.5,a=x+L,b=x-L,r1=x*x+(y+hx)*(y+hx),r2=x*x+(y-hx)*(y-hx)+1e-4;
 vec2 B=vec2(-a/(a*a+v*v)+b/(b*b+v*v)+cI*((y+hx)/r1-(y-hx)/r2),-(v/(a*a+v*v)-v/(b*b+v*v)+cI*(x/r1-x/r2)));float P=dot(B,B);float g=P/(P+.09);
 float ed=smoothstep(5.2,3.2,abs(x))*smoothstep(7.4,5.4,y)*smoothstep(0.,.35,y);vec3 c=mix(vec3(.12,.02,.2),vec3(.12,.62,.6),smoothstep(.08,.75,g));float iso=smoothstep(.86,1.,abs(fract(log(P+1e-5)*1.1+t*.12)*2.-1.));
 float lo=exp(-pow(length(vec2(x,y-yx))/.55,2.));gl_FragColor=vec4((c*(.32*g+.05)+vec3(.15,.6,.6)*iso*.13*g+vec3(.5,.1,.75)*lo*.3)*ed*prs*rec,1.);}`,{blending:AdditiveBlending,side:DoubleSide});
/* aliran masuk dan panah: s = (fase, sisi, sebar, jenis) */
const inm=mat(G+`attribute vec4 s;uniform float t,rec,px,yx,wx,prs;varying vec3 c;varying float al;void main(){float sd=s.y,sz=4.,x,y;vec3 col=sd<0.?vec3(.55,.8,1.):vec3(1.,.78,.5);
 if(s.w<.5){float f=fract(s.x+t*.16);x=sd*mix(4.6,.12,1.-(1.-f)*(1.-f));y=yx+s.z*1.5*mix(1.,.28,f);al=prs*rec*.55*smoothstep(0.,.15,f)*smoothstep(1.,.85,f);}
 else{float k=s.w-1.;float pu=.5+.5*sin(t*3.);float tip=wx+.45-.22*pu,ln=1.35;float u=s.x;if(u<.6){x=tip+ln*(1.-u/.6);y=s.z*.035;}else{float h=(u-.6)/.4;x=tip+.42*h;y=(s.z>0.?1.:-1.)*.3*h;}x*=sd;y+=yx+(k-1.)*.95;al=prs*rec*(.75+.3*pu)*(abs(k-1.)<.5?1.:.6);sz=7.;col=vec3(.35,1.,.85);}
 c=col;vec4 mv=modelViewMatrix*vec4(S(x,max(.05,y),.05),1.);gl_PointSize=sz*px*11./max(1.,-mv.z);gl_Position=projectionMatrix*mv;}`,dot_,{blending:AdditiveBlending});
const prsg=()=>{const g=new BufferGeometry(),p=[],u=[],ix=[],nx=60,ny=44;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=-5.2+10.4*i/nx,y=.02+7.4*j/ny,w=M(x,y,-.06);p.push(w.x,w.y,w.z);u.push(x,y);if(i<nx&&j<ny){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}}g.setAttribute('position',new BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new BufferAttribute(new Float32Array(u),2));g.setIndex(ix);return g;};
const ing=()=>cloud(700+6*110,i=>i<700?[R(),i%2?1:-1,R()*2-1,0]:[((i-700)%110)/109,((i-700)/110|0)%2?1:-1,i%2?1:-1,1+(((i-700)/110|0)/2|0)]);
/* helmet streamer: garis dari solusi Laplace dengan current sheet di atas cusp (tools/streamer.py). [tertutup, x,y,x,y,...] */
const stm=mat(`attribute vec4 s;uniform float t,strm,px;varying vec3 c;varying float al;void main(){c=mix(vec3(.25,.6,1.),vec3(1.,.55,.16),smoothstep(-.25,.25,s.y));if(s.w>.5)c=mix(c,vec3(1.,.9,.6),.35);
 float pul=pow(.5+.5*cos(6.28318*(s.x*3.-t*.32)),12.);al=strm*(abs(s.z)<.1?.75+.7*pul:.2+.25*pul);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=(abs(s.z)<.1?5.4:3.6)*px*14./max(1.,-mv.z);gl_Position=projectionMatrix*mv;}`,dot_,{blending:AdditiveBlending});
/* current sheet, cahaya helm, dan slow solar wind: s = (fase, jenis, z, sebar) */
const shm=mat(G+`attribute vec4 s;uniform float t,strm,px;varying vec3 c;varying float al;void main(){float z=s.z,x=0.,y,sz=6.;
 if(s.y<.5){y=6.4+12.5*s.x;x=(.05+.028*(y-6.4))*sin(z*1.1+y*.45-t*.5)+(s.w-.5)*.05;c=vec3(1.,.93,.55);al=strm*.34*smoothstep(0.,.05,s.x)*smoothstep(1.,.6,s.x);}
 else if(s.y<1.5){float f=fract(s.x+t*.055);y=6.+13.*f*f+.6*f;x=(s.w-.5)*(.5+1.1*f);c=vec3(.75,1.,.85);al=strm*.8*smoothstep(0.,.1,f)*smoothstep(1.,.7,f);sz=7.;}
 else{float a=s.x*3.14159,r=sqrt(s.w);x=cos(a)*4.1*r;y=pow(sin(a),1.5)*6.1*r;c=vec3(1.,.72,.3);al=strm*.1;sz=22.;}
 vec4 mv=modelViewMatrix*vec4(S(x,max(.05,y),z),1.);gl_PointSize=sz*px*14./max(1.,-mv.z);gl_Position=projectionMatrix*mv;}`,dot_,{blending:AdditiveBlending});
const stg=()=>{const P=[],Q=[];for(const l of SL)for(const z of[-2.6,-1.3,0,1.3,2.6]){const cl=l[0],n=(l.length-1)/2,p=[];for(let i=0;i<n;i++)p.push([l[1+2*i],l[2+2*i]]);const k=cl?240:300;for(const sd of[-1,1])for(let i=0;i<k;i++){const f=i/(k-1)*(n-1),a=Math.min(n-2,f|0),g=f-a,x=p[a][0]+(p[a+1][0]-p[a][0])*g,y=p[a][1]+(p[a+1][1]-p[a][1])*g,u=i/(k-1),r=1-.012*z*z;const w=M(sd*x*r,y*r,z);P.push(w.x,w.y,w.z);Q.push(cl?(sd<0?u*.5:1-u*.5):(sd<0?u*1.6:1.6-u*1.6),sd*x,z,cl);}}
 const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(P),3));g.setAttribute('s',new BufferAttribute(new Float32Array(Q),4));return g;};
const shgS=()=>cloud(4300,i=>i<3300?[R(),0,-3+6*R(),R()]:i<3700?[R(),1,-2.4+4.8*R(),R()]:[R(),2,-1.6+3.2*R(),R()]);
/* pandangan coronagraph: satu bidang penuh layar. Satuan jarak: radius Matahari */
const cgm=mat(`void main(){gl_Position=vec4(position.xy,0.,1.);}`,`uniform float cgr,cg3,cgp;uniform vec3 cgv;
void main(){vec2 p=(gl_FragCoord.xy-cgv.xy)/cgv.z*mix(6.6,21.,cg3);float r=length(p),an=atan(p.x,p.y),occ=mix(2.05,3.9,cg3);
 float bg=.5*exp(-(r-occ)*mix(.42,.13,cg3));float st=0.;
 float A[7];A[0]=2.05;A[1]=2.62;A[2]=-2.75;A[3]=-1.62;A[4]=-2.2;A[5]=1.45;A[6]=.78;
 for(int i=0;i<7;i++){float d=an-A[i]-.03*sin(r*.5+float(i));float w=.045+.03*h1(vec3(float(i),3.,1.));st+=(.55+.6*h1(vec3(float(i),7.,2.)))*(exp(-pow(d/w,2.))+.35*exp(-pow(d/(w*4.),2.)));}
 st+=.35*pow(fb(vec3(an*9.,r*.12,4.)),2.)*2.;float I=bg*(.16+st*1.25);
 float F=mix(1.9+5.6*ev,3.6+15.*ev,cg3);vec2 ax=normalize(vec2(-.16,1.)),u=vec2(dot(p,vec2(ax.y,-ax.x)),dot(p,ax));float cy=.6*F,Rb=.4*F;
 float w=u.y>cy?Rb*sqrt(max(0.,1.-pow((u.y-cy)/Rb,2.))):Rb*sin(1.5708*pow(clamp(u.y/cy,0.,1.),.8));float d=u.y>cy?length(u-vec2(0.,cy))-Rb:(abs(u.x)-w)*mix(.8,1.,clamp(u.y/cy,0.,1.));d/=F;
 float n=fb(vec3(u/F*9.,t*.12)),fil_=fb(vec3(atan(u.x,u.y-cy)*5.,length(u-vec2(0.,cy))/F*26.,2.+t*.05));
 float top=smoothstep(-.25,.75,(u.y-cy)/Rb+.5);
 float wob=.05*(fb(vec3(u/F*5.,3.+t*.04))-.47),edge=0.;for(int i=0;i<7;i++){float k=float(i),o=-.012-.013*k+wob*(1.+.35*k)+.012*sin(atan(u.x,u.y-cy)*(3.+k)+k*2.1+t*.1);edge+=exp(-pow((d-o)/(.0045+.0012*k),2.))*(.95-.11*k)*(.35+1.3*fb(vec3(atan(u.x,u.y-cy)*6.+k*4.,u.y/F*7.,k+t*.05)));}edge*=.42+.75*top;edge+=.18*exp(-pow((d+.03)/.035,2.))*(.4+fil_);
 float in_=smoothstep(.0,-.05,d);float cav=in_;
 vec2 q=(u-vec2(.03*F*sin(u.y/F*8.),.5*F))/F;float cr=length(q*vec2(1.,.72)),ca=atan(q.x,q.y);float tw=pow(.5+.5*sin(q.x*70.+q.y*34.+3.*sin(q.y*30.)-t*.6+7.*n),1.6);
 float core=smoothstep(.19,.05,cr+.16*(n-.45))*(.34+1.15*tw)*(.55+1.1*n);float leg=exp(-pow((abs(q.x)-.07*clamp(u.y/F/.45,0.,1.)-.012)/.02,2.))*smoothstep(.5,.3,u.y/F)*smoothstep(0.,.1,u.y)*(.5+fil_);core+=.55*leg;
 float sh=exp(-pow((d-.045)/.03,2.))*.1*top;float dim=mix(1.,.55,cg3*ev);
 float h1_=cgp<.5?1.:cgp<1.5?1.7:.28,h2_=cgp<.5?0.:abs(cgp-2.)<.5?1.:0.,h3_=cgp<.5?1.:cgp>2.5?1.6:.28;
 I*=1.-.93*cav;I+=.03*cav*fil_;I+=(edge*1.15*h1_+core*1.5*h3_+sh)*dim*smoothstep(0.,.3,u.y);
 vec3 lo=mix(vec3(.17,.012,.008),vec3(.0,.055,.24),cg3),md=mix(vec3(.95,.27,.03),vec3(.1,.5,1.),cg3),hi=mix(vec3(1.25,1.,.68),vec3(1.1,1.25,1.35),cg3);
 vec3 c=lo+md*smoothstep(0.,.75,I)*.95;c=mix(c,hi,smoothstep(.55,1.35,I));c+=vec3(.95,.8,.12)*h2_*in_*.34*(.7+.5*n)*(1.-smoothstep(.17,.1,cr));
 vec2 sg=floor(p*mix(9.,4.,cg3));float s=step(.988,h1(vec3(sg,3.)))*smoothstep(.3,.05,length(fract(p*mix(9.,4.,cg3))-.5));c+=vec3(.9)*s*cg3*.8;
 float fw=fwidth(r);c=mix(mix(vec3(.2,.012,.01),vec3(.0,.17,.52),cg3),c,smoothstep(occ-fw,occ+fw,r));c+=vec3(1.)*smoothstep(fw*1.6,0.,abs(r-1.));
 gl_FragColor=vec4(c*.9,cgr);}`,{depthTest:false});
/* loop pasca-flare: s = (sudut, z, acak, jenis) */
const arcm=PV(`float on=smoothstep(.19,.27,ev);float sep=sp;float z=s.y;
 if(s.w<.5){float a=s.x*3.14159;float w=sep*(.93+.12*s.z);p=S(pz(z)+cos(a)*w,sin(a)*sh*(.93+.12*s.z),z);float fl=.55+.45*sin(a*9.-t*5.*(s.z>.5?1.:-1.)+z*13.);c=mix(vec3(1.3,1.2,1.),vec3(1.,.42,.08),smoothstep(.35,.9,ev));al=.4*mix(1.,.35+.65*fk,vsx)*flr*on*fl*(1.-.45*smoothstep(.7,1.,ev));sz=4.5;}
 else{float f=fract(s.x+t*.8);float side=s.z>.5?1.:-1.;float top=sh;p=S(pz(z)+side*sep*f,max(0.,(top+.7)*(1.-f*f)),z);c=vec3(.6,.85,1.);al=flr*smoothstep(.18,.24,ev)*(1.-smoothstep(.5,.7,ev))*(1.-f*.4);sz=4.;}`);
const flash=PV(`float z=s.y;float k=exp(-pow((ev-.24)/.06,2.));p=S(pz(z),.9+.2*s.z,z);c=vec3(1.,.93,.75);sz=20.+70.*k;k*=mix(1.,fk,vsx)*(1.-.5*smoothstep(.2,.5,rec));al=flr*k*.3*(1.-.6*cme);`);
/* tali magnet: s = (u, fase, acak, jenis) */
const ropem=PV(`float r_=smoothstep(.04,1.,ev);float H=RH(ev,cme,conf);r_=mix(r_,.34*smoothstep(.04,.42,ev),conf);float u=s.x;float th=u*3.14159;float zz=-3.2*cos(th)*(1.+.55*r_*cme);float hh=max(.05,sin(th))*H;
 float rad=(.14+mix(.5,mix(1.,1.7,vsx),cme)*r_)*pow(max(0.,sin(th)),.6)*(.8+.4*s.z);float ph=s.y*6.28318+u*22.-t*1.6;vec3 ax=S(pz(zz)*(1.-r_),hh,zz);
 vec3 nm=normalize(vec3(0.,sin(th)*3.2,-cos(th)*H));p=ax+vec3(1,0,0)*cos(ph)*rad+nm*sin(ph)*rad;
 c=mix(vec3(1.,.32,.3),vec3(1.,.75,.4),s.z);al=max(flr*.5,cme)*(1.-smoothstep(.2,.5,rec))*(1.-.62*vsx*(1.-smoothstep(.4,.62,ev)*(1.-conf)))*smoothstep(.02,.1,ev)*(1.-.45*smoothstep(.82,1.,ev));sz=4.2+3.6*cme;`);
/* sangkar medan pengikat: s = (u, z, tingkat, acak) */
const cagem=PV(`float a=s.x*3.14159,sa=sin(a);float top=RH(ev,cme,conf);float base=3.55+s.z*1.5;float push=max(0.,top+.9+s.z*.8-base)*(1.-conf);float h=base+push;float w=2.5+s.z*.7;
 p=S(cos(a)*w*(1.-.25*smoothstep(0.,6.,push)),pow(sa,.8)*h,s.y);c=vec3(.25,.6,1.);al=vsx*mix(.45*(1.-smoothstep(3.,7.,push)),1.25,conf)*(.75+.25*sin(s.x*30.-t*2.));sz=mix(4.5,7.,conf);`);
const bndm=PV(`float h=mix(3.4,6.2,conf);p=S(s.x,h,s.y);float r=length(s.xy);c=vec3(.45,1.,.45);al=vsx*1.1*smoothstep(5.2,3.,r)*(.7+.3*sin(t*1.5-r*3.));sz=6.5;`);
/* gelembung dan shock: s = (cos, azimut, acak, jenis) */
const shell=PV(`float r_=smoothstep(.1,1.,ev);float H=.9+11.5*r_*r_;float R_=(s.w<.5?.5:.78)*H+.6;float ct=s.x,st=sqrt(max(0.,1.-ct*ct)),az=s.y*6.28318;
 vec3 d=vec3(st*cos(az),ct,st*sin(az));vec3 ce=vec3(0.,H*.82,0.);if(s.w<.5){p=ce+d*R_*(.93+.14*s.z+.05*sin(t*2.+s.z*30.));c=mix(vec3(1.,.4,.55),vec3(1.,.8,.55),s.z);al=mix(.75,.3,vsx)*cme*smoothstep(.12,.3,ev);sz=5.;}
 else{p=ce+d*R_*(1.+.03*s.z);c=vec3(.5,.75,1.);al=.55*cme*smoothstep(.35,.55,ev)*smoothstep(.2,.9,ct);sz=3.2;}
 al*=step(.0,p.y)*(1.-conf);`);
function cloud(n,fn){const s=new Float32Array(n*4);for(let i=0;i<n;i++)s.set(fn(i),i*4);const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(n*3),3));g.setAttribute('s',new BufferAttribute(s,4));return g;}
const Z=[-1.7,-.85,0,.85,1.7];
/* model: A = sumber +/- di kedalaman Dp, di x = -Lm dan +Lm, ditambah arus tali di h dan bayangannya di -h.
   A tetap di y = 0, jadi kaki setiap garis tidak bergeser. */
const Lm=2.3,Dp=.5,FL=[2.5,2.2,1.9,1.6,1.3,1,.75],HI=2,NH=150,NR=90,NP=2*(NH+NR),ZS=[-1.7,-.85,0,.85,1.7];
const Af=(x,y,h,I)=>Math.atan((x+Lm)/(y+Dp))-Math.atan((x-Lm)/(y+Dp))+I/2*Math.log((x*x+(y+h)**2)/(x*x+(y-h)**2+1e-9));
const sq=(e,a,b)=>{const x=Math.max(0,Math.min(1,(e-a)/(b-a)));return x*x*(3-2*x);};
let RM={h:1.3,yx:1,ax:2.35,I:.2};
function solve(r){const h=1.3+4.4*sq(r,0,1.1),ax=2.35-.98*sq(r,.28,.95);const mn=I=>{let b=9,yb=0;for(let k=1;k<90;k++){const y=h*.995*k/90,v=Af(0,y,h,I);if(v<b){b=v;yb=y;}}return[b,yb];};let lo=0,hi=3;for(let i=0;i<18;i++){const m=(lo+hi)/2;mn(m)[0]<ax?lo=m:hi=m;}RM={h,ax,I:lo,yx:mn(lo)[1]};}
function trace(x,y,sg,max){const{h,I}=RM,P=[[x,y]],ds=.04,B=(x,y)=>{const e=1e-3,bx=(Af(x,y+e,h,I)-Af(x,y-e,h,I)),by=-(Af(x+e,y,h,I)-Af(x-e,y,h,I)),n=Math.hypot(bx,by)||1;return[sg*bx/n,sg*by/n];};
 for(let i=0;i<max;i++){const[a,b]=B(x,y),[c,d]=B(x+a*ds/2,y+b*ds/2);x+=c*ds;y+=d*ds;if(i>3&&x>=0){P.push([0,y]);break;}P.push([x,Math.max(0,y)]);}return P;}
function spread(P,n,fn){const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[L.length-1];let j=1;for(let i=0;i<n;i++){const d=T*i/(n-1);while(j<P.length-1&&L[j]<d)j++;const f=(d-L[j-1])/Math.max(1e-6,L[j]-L[j-1]);fn(i,P[j-1][0]+(P[j][0]-P[j-1][0])*f,P[j-1][1]+(P[j][1]-P[j-1][1])*f);}}
function recg(){const n=FL.length*ZS.length*NP,g=new BufferGeometry(),s=new Float32Array(n*4);let k=0;for(let l=0;l<FL.length;l++)for(const z of ZS)for(let i=0;i<NP;i++){s[k*4+2]=z;s[k*4+3]=l===HI?1:0;k++;}
 g.setAttribute('position',new BufferAttribute(new Float32Array(n*3),3));g.setAttribute('s',new BufferAttribute(s,4));g.setAttribute('v',new BufferAttribute(new Float32Array(n),1));return g;}
let hl=null;
function fieldStep(r){solve(r);U.yx.value=RM.yx;U.cI.value=RM.I;U.hx.value=RM.h;U.rr.value=sq(r,.28,.4)*(1-sq(r,.8,.95));if(!gl)return;const g=M_.rec.geometry,p=g.attributes.position.array,s=g.attributes.s.array,v=g.attributes.v.array,fade=sq(r,0,.05)*(1-sq(r,.95,1));
 FL.forEach((c,l)=>{const X=new Float32Array(NP),Y=new Float32Array(NP),V=new Float32Array(NP),W=new Float32Array(NP);let lo=0,hi=12;for(let i=0;i<30;i++){const m=(lo+hi)/2;Af(m,0,RM.h,0)>c?lo=m:hi=m;}
  spread(trace(-lo,0,-1,900),NH,(i,x,y)=>{X[i]=x;Y[i]=y;W[i]=.5*i/(NH-1);V[i]=1;const j=2*NH-1-i;X[j]=-x;Y[j]=y;W[j]=1-W[i];V[j]=1;});
  if(l===HI){let w=.5;if(c<RM.ax){for(let i=0;i<NH;i++)if(Y[i]>=RM.yx){w=-X[i];break;}}U.wx.value+=(Math.min(2.6,Math.max(.4,w))-U.wx.value)*.12;}if(l===HI)hl={x:X[NH*.34|0],y:Y[NH*.34|0],foot:lo};
  if(c>RM.ax+.01){let a=RM.yx,b=RM.h-1e-3;for(let i=0;i<30;i++){const m=(a+b)/2;Af(0,m,RM.h,RM.I)<c?a=m:b=m;}const sg=1;let P=trace(-1e-4,a,sg,700);if(P.length>3&&P[3][0]>=0)P=trace(-1e-4,a,-1,700);
   spread(P,NR,(i,x,y)=>{const j=2*NH+i,m=2*NH+2*NR-1-i;X[j]=x;Y[j]=y;W[j]=.5*i/(NR-1);X[m]=-x;Y[m]=y;W[m]=1-W[j];V[j]=V[m]=Math.min(1,.12+P.length/110)*.8;});}
  ZS.forEach((z,q)=>{const o=(l*ZS.length+q)*NP,f=Math.sqrt(1-z*z/13);for(let i=0;i<NP;i++){const w=M(pil(z)*.6*Math.min(1,Y[i])+X[i],Y[i]*f,z),e=o+i;p[e*3]=w.x;p[e*3+1]=w.y;p[e*3+2]=w.z;s[e*4]=W[i];s[e*4+1]=X[i];v[e]=V[i]*fade;}});});
 g.attributes.position.needsUpdate=g.attributes.s.needsUpdate=g.attributes.v.needsUpdate=true;
 if(CH[ch].clock==='rt'&&labs.length===8){const P_=tg.prs>0;labs[4].e.hidden=labs[5].e.hidden=P_;labs[6].e.hidden=labs[7].e.hidden=!P_;labs[0].e.textContent=P_?'titik X: B = 0, tekanan rendah':'titik X: B = 0';const wl=U.wx.value+1.9;labs[6].p.copy(M(-wl,RM.yx+.5,0));labs[7].p.copy(M(wl-.3,RM.yx+.5,0));labs[0].p.copy(M(0,RM.yx,0));labs[1].p.copy(M(.2,RM.h,0));labs[2].p.copy(M(-hl.foot,.05,0));labs[3].p.copy(M(hl.foot,.05,0));labs[4].p.copy(M(hl.x,hl.y,0));labs[5].p.copy(M(-hl.x,hl.y,0));}}
const jetg=()=>cloud(1905,i=>i<900?[R(),i%2?1:-1,ZS[i%5],R()]:i<905?[0,2,ZS[i-900],0]:[R(),3,0,R()]);
const arcg=()=>cloud(4200,i=>i<3300?[((i%220)+R()*.6)/220,-2.2+4.4*Math.floor(i/220)/14,R(),0]:[R(),-2+4*R(),R(),1]);
const flg=()=>cloud(9,i=>[0,-2+i*.5,R(),0]);
const cageg=()=>{const a=[];for(let z=-2;z<=2.01;z+=.8)for(let l=0;l<3;l++)for(let k=0;k<240;k++)a.push([k/239,z,l/2,R()]);return cloud(a.length,i=>a[i]);};
const bndg=()=>{const a=[];for(let r=.4;r<5.2;r+=.4){const n=Math.round(r*26);for(let k=0;k<n;k++)a.push([r*Math.cos(k/n*6.28318),r*Math.sin(k/n*6.28318),0,0]);}return cloud(a.length,i=>a[i]);};
const ropg=()=>cloud(4200,i=>[(i%350+R())/350,Math.floor(i/350)/12,R(),0]);
const shg=()=>cloud(5200,i=>[i<3800?-.25+1.25*R():.2+.8*R(),R(),R(),i<3800?0:1]);

/* ---------- panggung ---------- */
let gl=null,cam,comp,bloom,scene,W=1,H=1,pr=1;const stage=$('stage');
try{gl=new WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});}catch(e){$('nogl').hidden=false;}
if(gl){scene=new Scene();cam=new PerspectiveCamera(40,1,.05,260);const ball=new Group();ball.position.y=-RS;scene.add(ball);
 const add=(g,m,o,par)=>{const x=new Mesh(g,m);x.renderOrder=o;x.frustumCulled=false;(par||scene).add(x);return x;};
 const cap=(r)=>new SphereGeometry(r,160,140,0,Math.PI*2,0,1.5);
 add(new SphereGeometry(100,24,16),halo,-1);add(cap(RS),photo,0,ball);
 window.M_={chro:add(cap(RS+.2),chro,1,ball),fil:add(filg(),film,3),spic:add(spicg(),spm,2),tr:add(cap(RS+.55),trm,4,ball),cor:add(loops(),lpm,5)};
 const P=new Points(pts(5200,f=>{const x=(R()-.5)*4.6,z=5+(R()-.5)*1.8+.7;const h=f<.93?.02+Math.pow(R(),.8)*.5:.5+R()*2.2;return[M(x,h,z),[R(),h,R(),R()]];}),ptm);P.renderOrder=6;P.frustumCulled=false;scene.add(P);M_.part=P;
 const Wd=new Points(pts(900,()=>[M(-8.2+(R()-.5)*4,.1,-1.6+(R()-.5)*4),[R(),R(),R(),R()]]),wdm);Wd.renderOrder=6;Wd.frustumCulled=false;scene.add(Wd);M_.wind=Wd;
 M_.euv=add(cap(RS+.02),euvm,2.5,ball);const cl=(g,m,o)=>{const x=new Points(g,m);x.renderOrder=o;x.frustumCulled=false;scene.add(x);return x;};M_.rec=cl(recg(),recm,7);M_.jet=cl(jetg(),jetm,7);M_.arc=cl(arcg(),arcm,7);M_.fls=cl(flg(),flash,8);M_.rope=cl(ropg(),ropem,7);M_.cme=cl(shg(),shell,7);M_.strm=cl(stg(),stm,7);M_.shs=cl(shgS(),shm,7);M_.cgr=add(new PlaneGeometry(2,2),cgm,50);M_.prs=add(prsg(),prsm,6);M_.inf=cl(ing(),inm,8);M_.cage=cl(cageg(),cagem,7);M_.bnd=cl(bndg(),bndm,7);
 comp=new EffectComposer(gl);comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new Vector2(256,256),.55,.55,.72);comp.addPass(bloom);comp.addPass(new OutputPass());gl.toneMapping=4;gl.toneMappingExposure=1.12;}
const cur=[0,0,6.5,.35,1.1,9],goal=CH[0].cam.slice();
function go2(c){for(let i=0;i<6;i++)goal[i]=c[i];while(goal[3]-cur[3]>Math.PI)cur[3]+=2*Math.PI;while(cur[3]-goal[3]>Math.PI)cur[3]-=2*Math.PI;}
function place(){const[x,h,z,az,el,di]=cur,t=M(x,h,z),p=new Vector3(t.x+di*Math.cos(el)*Math.sin(az),t.y+di*Math.sin(el),t.z+di*Math.cos(el)*Math.cos(az));const c=new Vector3(0,-RS,0),d=p.clone().sub(c),mn=RS+.45;if(d.length()<mn)p.copy(d.setLength(mn).add(c));cam.position.copy(p);cam.lookAt(t);}
function size(){W=stage.clientWidth;H=stage.clientHeight;const c=$('d2'),dd=Math.min(2,devicePixelRatio||1);c.width=W*dd;c.height=H*dd;c.getContext('2d').setTransform(dd,0,0,dd,0,0);if(!gl)return;
 gl.setPixelRatio(pr*Math.min(1.75,devicePixelRatio||1));gl.setSize(W,H,false);comp.setPixelRatio(gl.getPixelRatio());comp.setSize(W,H);U.px.value=gl.getPixelRatio()*H/700;cam.aspect=W/H;cam.fov=W<760?56:40;if(os){oc=offT();}const o=off();cam.setViewOffset(W,H,-o[0],-o[1],W,H);cam.updateProjectionMatrix();}
let clean=false;const offT=()=>W<760?(CH[ch]&&CH[ch].match?[-24,clean?-H*.04:-H*.13]:[0,clean?0:-H*.17]):clean?[CH[ch]&&CH[ch].match?-60:0,0]:CH[ch]&&CH[ch].match?[26,-14]:[Math.min(190,W*.15),0];let oc=[0,0],os=1;const off=()=>oc;

/* ---------- antarmuka ---------- */
var ch=0,paused=false,recall=false,labs=[],auto=null;
CH.forEach((c,i)=>{const b=document.createElement('button');b.innerHTML='<i></i><span></span>';b.querySelector('span').textContent=c.n.replace('nection','\u00ADnection');b.style.setProperty('--c',c.c);b.setAttribute('aria-label',(i+1)+'. '+c.n);b.onclick=()=>go(i);$('nav').appendChild(b);});
function text(){const c=CH[ch];if(c.match){const m=MI[mi];c.t=m[0];c.p=m[1];c.w='Di animasi: '+m[2];c.q='Nomor '+(mi+1)+' itu apa, dan apa fungsinya? Cari nomornya di animasi atau di diagram.';}$('lay').textContent=(ch+1)+' dari '+CH.length+' · '+(c.match?'Bagian '+(mi+1)+' dari '+MI.length:c.lay);$('ttl').textContent=recall?'Ceritakan sendiri':c.t;$('txt').textContent=recall?c.q:c.p;$('why').textContent=c.w;$('why').hidden=recall;$('src').textContent=recall?'Jawab keras-keras atau tulis dulu, baru buka teksnya.':c.s;$('recall').textContent=recall?'Buka teks':'Uji diriku';$('recall').setAttribute('aria-pressed',recall);}
let mov=null;function filmStop(){if(!mov)return;mov=null;stage.classList.remove('film');setClean(false);$('film').textContent='Putar sebagai film';$('film').setAttribute('aria-pressed',false);}
function filmStart(){if(paused)$('pause').click();mov={t:0,k:-1};if(recall){recall=false;}setClean(true);stage.classList.add('film');$('film').textContent='Hentikan film';$('film').setAttribute('aria-pressed',true);go(0);}
function filmTick(dt){if(!mov)return;const c=CH[ch];mov.t+=dt;const f=mov.t/c.d;let k=0;c.sc.forEach((x,i)=>{if(f>=x[0])k=i;});if(k!==mov.k){mov.k=k;const e=$('cap');e.style.opacity=0;setTimeout(()=>{if(mov){e.textContent=CH[ch].sc[Math.min(mov.k,CH[ch].sc.length-1)][1];e.style.opacity=1;}},220);if(c.sc[k][2])c.sc[k][2]();}$('fb').style.width=100*(ch+Math.min(1,f))/CH.length+'%';if(f>=1){if(ch===CH.length-1){filmStop();return;}mov.t=0;mov.k=-1;go(ch+1);}}
function go(i,snap){clearTimeout(auto);if(mov){mov.t=0;mov.k=-1;}ch=Math.max(0,Math.min(CH.length-1,i));const c=CH[ch];document.documentElement.style.setProperty('--c',c.c);for(const k in tg)tg[k]=c.u[k]||0;go2(c.cam);if(snap){for(let k=0;k<6;k++)cur[k]=goal[k];oc=offT();if(gl){cam.setViewOffset(W,H,-oc[0],-oc[1],W,H);cam.updateProjectionMatrix();}}text();
 [...$('nav').children].forEach((b,j)=>{b.setAttribute('aria-current',j===ch?'step':'false');b.classList.toggle('done',j<ch);});$('prev').disabled=ch===0;$('next').textContent=ch===CH.length-1?'Ulangi perjalanan':W<760?'Lanjut':'Lanjut: '+CH[ch+1].n;$('flt').textContent=c.f;$('tval').textContent=c.T[1];
 const x=$('extra');x.innerHTML='';(c.b||[]).forEach(([n,f,on,multi,grp])=>{const b=document.createElement('button');b.textContent=n;b.dataset.g=grp||'';b.setAttribute('aria-pressed',!!on);b.onclick=()=>{const v=multi?b.getAttribute('aria-pressed')!=='true':true;if(!multi)[...x.children].filter(q=>q.dataset.g===b.dataset.g).forEach(q=>q.setAttribute('aria-pressed',false));b.setAttribute('aria-pressed',v);f(v);};x.appendChild(b);});
 $('d2').classList.toggle('on',!!c.match);stage.classList.toggle('match',!!c.match);if(!c.match)$('d2').getContext('2d').clearRect(0,0,W,H);U.cgp.value=0;$('rc').hidden=!c.clock||!!c.match;if(c.steps){$('stp').innerHTML=c.steps.map(v=>'<li>'+v+'</li>').join('');if(c.clock==='ev')ev=c.n==='CME'?.12:c.u.cgr?.14:.02;if(c.clock==='rt')rt=.02;if(c.clock==='ld')lp=0;}kls=1;$('ray').hidden=c.clock!=='ld';$('verd').hidden=!c.u.vsx;$('labs').innerHTML='';if(c.match)c.lb=MI.map((m,k)=>[String(k+1),0,0,0]);labs=c.lb.map((l,k)=>{const e=document.createElement('div');e.className='lb';e.textContent=l[0];if(c.match){e.className='num';e.style.setProperty('--k',MC[k]);e.onclick=()=>sel(k);}$('labs').appendChild(e);return{e,p:l.length>1?M(l[1],l[2],l[3]):new Vector3(),scr:l.length>1?null:[0,0]};});if(c.match)sel(mov?0:mi);gauge();}
const setClean=v=>{clean=v;stage.classList.toggle('clean',v);$('clean').textContent=v?'Tampilkan teks':'Sembunyikan teks';$('clean').setAttribute('aria-pressed',v);os=0;size();os=1;gauge();};$('clean').onclick=()=>setClean(!clean);$('film').onclick=()=>mov?filmStop():filmStart();
$('prev').onclick=()=>go(ch-1);$('next').onclick=()=>go(ch===CH.length-1?0:ch+1);$('recall').onclick=()=>{recall=!recall;text();};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Putar':'Jeda';$('pause').setAttribute('aria-pressed',paused);};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key.toLowerCase()==='h'&&!e.ctrlKey&&!e.metaKey)setClean(!clean);if(e.key==='ArrowRight')go(ch+1);if(e.key==='ArrowLeft')go(ch-1);});
const ptr=new Map();let pinch=0;stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,input,#panel,#mdl,.num'))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);stage.setPointerCapture(e.pointerId);});
stage.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;return;}goal[3]-=dx*.006;goal[4]=Math.max(-.05,Math.min(1.45,goal[4]+dy*.005));});
const up=e=>{ptr.delete(e.pointerId);pinch=0;};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
const zoom=f=>goal[5]=Math.max(1.8,Math.min(CH[ch].u.lim?110:34,goal[5]*f));stage.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001));},{passive:false});

/* kurva suhu */
const TC=[[100,5900],[200,5000],[350,4500],[500,4000],[700,4500],[1000,5700],[1500,6800],[1850,8200],[1960,20000],[2080,24000],[2130,90000],[2250,350000],[2700,600000],[5000,9e5],[2e4,1.5e6],[1e5,2.3e6]];
function gauge(){const c=$('gg'),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)return;c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);
 const X=T=>10+(Math.log10(T)-3.4)/3.2*(w-22),Y=a=>h-20-(Math.log10(Math.max(100,a))-2)/3*(h-32);const F=(s,x,y,al)=>{g.font='11px system-ui,sans-serif';g.fillStyle='#b9c3dd';g.textAlign=al||'left';g.fillText(s,x,y);};
 g.strokeStyle='rgba(255,255,255,.13)';for(const[T,s]of[[1e4,'10⁴'],[1e5,'10⁵'],[1e6,'10⁶ K']]){g.beginPath();g.moveTo(X(T),6);g.lineTo(X(T),h-18);g.stroke();F(s,X(T),h-5,'center');}
 g.lineWidth=2.5;g.strokeStyle='#e9eefc';g.beginPath();TC.forEach((p,i)=>i?g.lineTo(X(p[1]),Y(p[0])):g.moveTo(X(p[1]),Y(p[0])));g.stroke();
 const at=CH[ch].g;g.fillStyle=CH[ch].c;g.beginPath();g.arc(X(at[1]),Y(at[0]),6,0,7);g.fill();g.strokeStyle='#070a14';g.lineWidth=2;g.stroke();}

/* ---------- waktu dan mode cocokkan ---------- */
let rt=.12,ev=.05,ld=0,lp=0;const MC=['#ff7d6b','#cfe0ff','#7fe9ff','#ffffff','#ffe08a','#ff9f4a','#7fe9ff','#ffa94d','#ff7ad9','#8fc4ff','#ffcf70'];
function d2(){const g=$('d2').getContext('2d');g.clearRect(0,0,W,H);if(!gl||!CH[ch].match)return;const{h,I,yx,ax}=RM,v=new Vector3(),J=(x,y)=>{v.copy(M(x,Math.max(0,y),0)).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H];};
 g.fillStyle='rgba(4,6,14,.42)';g.fillRect(0,0,W,H);const foot=c=>{let lo=0,hi=12;for(let i=0;i<30;i++){const m=(lo+hi)/2;Af(m,0,h,0)>c?lo=m:hi=m;}return lo;},low=c=>trace(-foot(c),0,-1,900);
 const ring=c=>{let a=yx,b=h-1e-3;for(let i=0;i<30;i++){const m=(a+b)/2;Af(0,m,h,I)<c?a=m:b=m;}let P=trace(-1e-4,a,1,700);if(P.length>3&&P[3][0]>=0)P=trace(-1e-4,a,-1,700);return P;};
 const ln=(P,i,lw,m=1,dash)=>{for(const s of m?[-1,1]:[-1]){g.beginPath();P.forEach(([x,y],k)=>{const q=J(-s*x*1,y);k?g.lineTo(...q):g.moveTo(...q);});g.lineWidth=lw+(i===mi?2:0);g.setLineDash(dash||[]);g.stroke();}g.setLineDash([]);};
 const on=i=>{const a=i===mi;g.globalAlpha=a?1:.6;g.strokeStyle=g.fillStyle=MC[i];g.shadowColor=MC[i];g.shadowBlur=a?16:0;g.lineCap=g.lineJoin='round';return a;};
 const Ps=low(ax+.004),Pu=ring(ax+.004),yt=.5*yx,Po=low(Af(0,yt,h,I)),Pi=low(Af(0,yt*.72,h,I)),yb=yt+.34*(yx-yt),Ph=low(Af(0,yt+.12,h,I));
 const sl=Ps.filter(p=>p[1]>=yb&&p[1]<=yx).map(p=>[p[0]*.34,p[1]]);sl.push([0,yx]);const ye=yx+.5*(h-yx),su=Pu.filter(p=>p[1]>=yx&&p[1]<=ye&&p[1]<h).map(p=>[p[0]*.34,p[1]]);su.unshift([0,yx]);
 on(7);for(const s of[-1,1]){g.beginPath();Ps.forEach(([x,y],k)=>{const q=J(-s*x,y);k?g.lineTo(...q):g.moveTo(...q);});[...sl].reverse().forEach(([x,y])=>g.lineTo(...J(-s*x,y)));const n=Ph.length*.8|0;for(let k=n;k>=0;k--)g.lineTo(...J(-s*Ph[k][0],Ph[k][1]));g.closePath();g.globalAlpha=mi===7?.62:.22;g.fill();}
 on(10);for(const s of[-1,1]){g.beginPath();Po.forEach(([x,y],k)=>{const q=J(-s*x,y);k?g.lineTo(...q):g.moveTo(...q);});[...Pi].reverse().forEach(([x,y])=>g.lineTo(...J(-s*x,y)));g.closePath();g.globalAlpha=mi===10?.8:.34;g.fill();}
 on(4);ln(Ps,4,2);ln(Pu,4,2);on(5);ln(sl,5,2.5,1,[9,6]);ln(su,5,2.5,1,[9,6]);
 on(1);const Uu=ring(ax+.22).filter(p=>p[1]<h);ln(Uu,1,2.5);const Uv=ring(ax+.5).filter(p=>p[1]<h);ln(Uv,1,2);
 const arrow=(y0,y1)=>{const a=J(0,y0),b=J(0,y1),d=Math.sign(b[1]-a[1]);g.lineWidth=5;g.beginPath();g.moveTo(...a);g.lineTo(b[0],b[1]-d*9);g.stroke();g.beginPath();g.moveTo(...b);g.lineTo(b[0]-9,b[1]-d*15);g.lineTo(b[0]+9,b[1]-d*15);g.fill();};
 on(2);arrow(yx+.18,ye);on(6);arrow(yx-.18,yb);
 const bar=(y,w)=>{const a=J(-w,y),b=J(w,y);g.lineWidth=8;g.lineCap='butt';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();};on(8);bar(yt+.07,.3);bar(ye+.16,.3);
 on(9);g.lineWidth=2.5;for(let k=0;k<6;k++){const y=yt+.17+(yb-yt-.22)*k/6;g.beginPath();g.moveTo(...J(-.16,y));g.lineTo(...J(.16,y+.13));g.stroke();}
 on(0);g.lineWidth=3;const hc=J(0,h),hr=Math.abs(J(.42,h)[0]-hc[0]);g.beginPath();g.arc(hc[0],hc[1],hr,0,7);g.stroke();g.globalAlpha*=.35;g.fill();on(0);arrow(h+.5,h+1.15);
 on(3);const xp=J(0,yx);g.beginPath();g.arc(xp[0],xp[1],mi===3?11:7,0,7);g.lineWidth=3;g.stroke();g.globalAlpha=1;g.shadowBlur=0;
 const at=(P,f)=>P[Math.min(P.length-1,P.length*f|0)],a1=at(Ps,.62),a5=at(sl,.25),u1=at(Uu,.75),h8=at(Ps,.3),c11=at(Po,.3);
 [[.72,h+.3],[-Uu[Uu.length*.5|0][0]+.3,Uu[Uu.length*.5|0][1]],[.34,(yx+ye)/2+.06],[-.42,yx],[a1[0]-.32,a1[1]+.05],[-sl[0][0]+.3,sl[0][1]+.12],[-.36,(yx+yb)/2-.02],[-h8[0]+.32,h8[1]],[-.6,yt+.07],[.5,yt+.2],[0,yt*.86]].forEach((q,i)=>labs[i]&&labs[i].p.copy(M(q[0],Math.max(.02,q[1]),0)));}
function sel(i){mi=(i+MI.length)%MI.length;$('mdl').querySelectorAll('[data-i]').forEach(e=>e.classList.toggle('on',+e.dataset.i===mi));labs.forEach((l,k)=>l.e.classList.toggle('on',k===mi));text();}
/* diagram model, digambar ulang */
$('mdl').innerHTML=(()=>{const G=(i,x)=>`<g data-i="${i}" style="--k:${MC[i]}">${x}</g>`,mir=x=>x+`<g transform="matrix(-1 0 0 1 260 0)">${x}</g>`,N=(i,x,y)=>`<g class="n" data-i="${i}" style="--k:${MC[i]}"><circle cx="${x}" cy="${y}" r="10"/><text x="${x}" y="${y+4}">${i+1}</text></g>`;
 return `<b>Model CSHKP</b><svg viewBox="0 0 260 420" role="img" aria-label="Diagram model flare CSHKP dengan sebelas bagian bernomor">`+
 G(7,mir('<path class="f" d="M130 196L114 268Q74 318 64 398L40 398Q46 340 84 284Z"/>'))+G(10,'<path class="f" d="M66 398Q74 304 130 304Q186 304 194 398L172 398Q166 328 130 328Q94 328 88 398Z"/>')+
 G(4,mir('<path d="M130 196L72 116M130 196L84 284Q46 340 40 398"/>'))+G(5,mir('<path stroke-dasharray="7 5" d="M130 196L111 122M130 196L114 268"/>'))+G(1,'<path d="M66 22Q76 92 130 98Q184 92 194 22"/>')+
 G(0,'<circle cx="130" cy="48" r="19"/><path d="M130 26V6M124 13L130 4L136 13"/>')+G(2,'<path d="M130 178V128M123 138L130 126L137 138"/>')+G(6,'<path d="M130 214V262M123 252L130 264L137 252"/>')+
 G(8,'<path class="f" d="M112 100h36v9h-36zM114 294h32v9h-32z"/>')+G(9,'<path d="M122 278l16-6M122 285l16-6M122 292l16-6"/>')+G(3,'<circle cx="130" cy="196" r="6"/>')+'<path class="gr" d="M14 399H246"/>'+
 N(0,166,40)+N(1,204,60)+N(2,150,150)+N(3,158,196)+N(4,66,140)+N(5,92,150)+N(6,152,234)+N(7,48,330)+N(8,166,300)+N(9,96,280)+N(10,130,350)+'</svg>';})();
$('mdl').onclick=e=>{const g=e.target.closest('[data-i]');if(g)sel(+g.dataset.i);};
function clock(dt){const k=CH[ch].clock;if(!k)return;const rs=$('rs');if(dt&&!rs.matches(':active')){if(k==='mt')ev+=(.66-ev)*Math.min(1,dt*2.2);else if(k==='ld'){lp+=dt*.5;ld=.5-.5*Math.cos(lp);}else if(k==='rt')rt=mov?Math.min(.94,rt+dt*.05):(rt+dt*.05)%1;else ev=mov?Math.min(.96,ev+dt*(CH[ch].u.vsx?.075:.062)):(ev+dt*(ev>.93?.02:.062))%1;}U.rt.value=rt;U.ev.value=ev;{const q=v=>v*v*(3-2*v),e=q(Math.max(0,Math.min(1,(ev-.18)/.77)));U.sp.value=.3+1.15*e;U.sh.value=U.sp.value*1.35;}if(k==='rt')fieldStep(rt);else if(CH[ch].n==='Flare'||k==='mt'){fieldStep(ev<.2?ev*1.4:.28+(ev-.2)*.84);let lo=0,hi=12;for(let i=0;i<24;i++){const m=(lo+hi)/2;Af(m,0,RM.h,0)>RM.ax?lo=m:hi=m;}U.sp.value=lo;U.sh.value=Math.max(.6,RM.yx*.9);if(labs.length===4){labs[0].p.copy(M(-lo,.05,0));labs[1].p.copy(M(lo,.05,0));labs[2].p.copy(M(0,U.sh.value*.8,0));labs[3].p.copy(M(0,RM.yx,0));labs[2].e.hidden=labs[0].e.hidden=labs[1].e.hidden=ev<.2;}}if(!rs.matches(':active'))rs.value=k==='rt'?rt:k==='ld'?ld:ev;if(k==='ld'){ray();return;}if(CH[ch].u.vsx)verdict();
 const x=ev,st=k==='rt'?(rt<.26?0:RM.ax>FL[HI]+.02?1:2):(x<(CH[ch].th||[.19,.45])[0]?0:x<(CH[ch].th||[.19,.45])[1]?1:2);[...$('stp').children].forEach((e,i)=>e.classList.toggle('on',i===st));}
$('rs').oninput=e=>{if(CH[ch].clock==='ld'){ld=+e.target.value;lp=Math.acos(1-2*ld);}else if(CH[ch].clock==='rt')rt=+e.target.value;else ev=+e.target.value;if(paused)clock(0);};

/* ---------- limb darkening: garis pandang berhenti di tau = 1 ---------- */
let muNow=1;
function ray(){const a=1.3*Math.asin(ld)/(Math.PI/2),az=cur[3],q=a*RS;if(labs[0]){labs[0].p.copy(M(q*Math.cos(az),0,-q*Math.sin(az)));const n=labs[0].p.clone().add(new Vector3(0,RS,0)).normalize();if(gl)muNow=Math.max(.05,n.dot(cam.position.clone().sub(labs[0].p).normalize()));}
 const c=$('ray'),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)return;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
 const y0=34,y1=h-20,mu=muNow,T=m=>5772*Math.pow(.75*(m+2/3),.25),gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#5a1c06');gr.addColorStop(.5,'#c4591a');gr.addColorStop(1,'#ffdc8f');g.fillStyle=gr;g.fillRect(0,y0,w,y1-y0);
 g.font='600 12px system-ui,sans-serif';g.fillStyle='#fff';g.textAlign='left';g.fillText('atas: dingin',8,y0+15);g.fillStyle='#2b1200';g.fillText('dalam: panas',8,y1-7);
 const dep=(y1-y0)*.8*mu,ex=w*.46,ey=y0,tn=Math.min(9,Math.sqrt(1-mu*mu)/mu),dx=dep*tn,x2=ex+dx,y2=ey+dep;g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();const up=Math.min(28,60/Math.max(.01,tn));g.moveTo(ex-up*tn,ey-up);g.lineTo(x2,y2);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x2,y2,5.5,0,7);g.fill();
 g.textAlign='right';g.fillStyle='#fff';g.fillText('arah matamu ↘',w-6,14);g.textAlign='center';g.fillStyle='#e9eefc';g.fillText('yang terlihat: '+Math.round(T(mu)/50)*50+' K, terang '+Math.round((.4+.6*mu)*100)+'%',w/2,h-5);}
/* ---------- vonis flare atau CME ---------- */
const RHj=(e,cf)=>{const q=(a,b)=>{const x=Math.max(0,Math.min(1,(e-a)/(b-a)));return x*x*(3-2*x);},r=q(.04,1);return(1-cf)*(.9+11.5*r*r)+cf*(.9+2.3*q(.04,.42)*(1-.8*q(.52,.95)));};
function verdict(){const cf=tg.conf;if(labs[1]){labs[0].p.copy(M(.6,U.conf.value*2.8+3.4,0));labs[1].e.hidden=!cf;}const H=RHj(ev,cf),hc=cf?6.2:3.4;const o=ev<.17?['Belum apa-apa','tali magnet mulai naik','#c3cce4']:H>hc?['Dynamical flare + CME','struktur jebol, tali magnet lepas','#8fe388']:cf&&ev>.5?['Confined flare','struktur utuh, plasmanya jatuh lagi','#ffb27a']:['Baru flare','energi lepas, tali magnet masih di bawah batas','#ffb27a'];
 $('vb').textContent=o[0];$('vb').style.color=o[2];$('vs').textContent=o[1];$('vk').textContent='Dari 100 flare kelas '+'CMX'[kls]+', sekitar '+[20,60,90][kls]+' disertai CME';}

/* ---------- label 3 bagian CME ---------- */
const CGU=()=>W<760?Math.min(H*.33,W*.52):Math.min(H/2,(clean?W:W-400)/2);
function cgLabs(){const c=CH[ch];if(c.u.cgr&&labs.length===3){const z=U.cg3.value,F=(1.9+5.6*ev)*(1-z)+(3.6+15*ev)*z,k=CGU()/(6.6+(21-6.6)*z),o=off(),L=Math.hypot(.16,1),ux=-.16/L,uy=1/L;[[.27,.9],[.2,.72],[.06,.52]].forEach(([a,b],i)=>{const x=(uy*a+ux*b)*F,y=(-ux*a+uy*b)*F;labs[i].scr=[W/2+o[0]+x*k,H/2+o[1]-y*k];});}
 else if(c.n==='CME'&&labs.length===4){const r=sq(ev,.1,1),h=.9+11.5*r*r,R_=.5*h+.6,cy=.82*h;[[.55*R_,cy+.83*R_],[.62*R_,cy+.12*R_],[0,.9+11.5*sq(ev,.04,1)**2],[-.3*h,cy+(.78*h+.6)*.9]].forEach((q,i)=>{labs[i].p.copy(M(q[0],q[1],0));labs[i].e.hidden=ev<.42;});}}

/* ---------- putaran ---------- */
let last=0,slow=0,cnt=0;function step(dt,rdt){const k=1-Math.exp(-rdt*(reduce?20:1.9));for(let i=0;i<6;i++)cur[i]+=(goal[i]-cur[i])*k;const q=1-Math.exp(-rdt*2.6);for(const n in tg)U[n].value+=(tg[n]-U[n].value)*q;U.t.value+=dt;filmTick(dt);{const T_=offT(),kk=1-Math.exp(-rdt*3.2);if(Math.abs(T_[0]-oc[0])+Math.abs(T_[1]-oc[1])>.3){oc=[oc[0]+(T_[0]-oc[0])*kk,oc[1]+(T_[1]-oc[1])*kk];if(gl){cam.setViewOffset(W,H,-oc[0],-oc[1],W,H);cam.updateProjectionMatrix();}}}
 clock(dt);if(!gl)return;for(const n in M_)M_[n].visible=U[{chro:'chrom',jet:'rec',arc:'flr',fls:'flr',rope:'flr',cage:'vsx',bnd:'vsx',inf:'prs',shs:'strm'}[n]||n].value>.01;bloom.strength=.38+.45*U.cor.value+.2*U.tr.value-.3*U.euv.value-.18*U.flr.value+.1*U.flr.value*Math.exp(-Math.pow((U.ev.value-.24)/.08,2));place();cam.updateMatrixWorld();{const e=gl.getPixelRatio();U.cgv.value.set((W/2+oc[0])*e,(H/2-oc[1])*e,CGU()*e);}comp.render();if($('d2').classList.contains('on'))d2();
 const v=new Vector3(),o=off();cgLabs();for(const l of labs){v.copy(l.p).project(cam);const x=l.scr?l.scr[0]:(v.x*.5+.5)*W,y=l.scr?l.scr[1]:(-v.y*.5+.5)*H;if(l.scr)v.z=0;l.e.style.transform=`translate(${x}px,${y}px)`;l.e.style.opacity=v.z<1&&x>(W<760?0:380)&&x<W-(W<760?120:60)&&y>40&&y<H*(W<760?.56:.86)&&!recall?1:0;}}
function frame(n){requestAnimationFrame(frame);if(window.__hold||document.hidden){last=n;return;}const raw=(n-last)/1000,r=Math.min(.05,raw);last=n;cnt++;step(paused?0:reduce?r*.25:r,r);if(cnt>20&&raw<.5){slow=slow*.95+raw*.05;if(slow>.034&&pr>.5){pr*=.8;slow=.02;cnt=0;size();}}}
new ResizeObserver(()=>{size();gauge();}).observe(stage);size();go(0,false);window.__viz={adv:q=>{const r=comp.render;comp.render=()=>{};for(let i=0;i<q/.05;i++)step(.05,.05);comp.render=r;step(.0001,.0001);},sel,setld:v=>{ld=v;lp=Math.acos(1-2*v);},go,step,cur,goal,go2,U,tg,set:v=>{ev=CH[ch].match?.66:v;rt=v;}};requestAnimationFrame(frame);
