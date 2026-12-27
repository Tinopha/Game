/* Drôles de têtes : le témoin choisit un coupable, les autres le trouvent à coups de préjugés */
const NB_TETES=72;
const TETE=(()=>{const P=(f,d,o='')=>`<path fill="${f}" d="${d}" ${o}/>`,C=(f,x,y,r,o='')=>`<circle fill="${f}" cx="${x}" cy="${y}" r="${r}" ${o}/>`,E=(f,x,y,a,b,o='')=>`<ellipse fill="${f}" cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${o}/>`,B=(f,x,y,w,h,r=0,o='')=>`<rect fill="${f}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${o}/>`,L=(c,w,d,o='')=>`<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}" ${o}/>`,N='#26202e';
  const PEAU=[['#8fd3c1','#62b19c'],['#f2a58c','#d67f66'],['#a9b8ee','#7f90d3'],['#f3d06a','#d3a93a'],['#c9a3e6','#a37cc6'],['#a8d873','#80b34b'],['#f3a7c6','#d47fa3'],['#8ccdf0','#5fa8d2']],FOND=['#fbe3b5','#cfe6f7','#f9d3cb','#d8efcf','#e4d8f6','#cdeeea','#fbd9e8','#e9e3d6'],TIF=['#3a2a4d','#c94b2c','#f0b52e','#2c5f8a','#e9e4dc','#7a4526','#d6417f','#2f7f5b'],HAB=['#d5463a','#2f6fb3','#f0a02e','#3f8f5b','#7a4fc0','#24303f','#e06a94','#1f8d96'];
  /* Chaque coiffure : [derrière la tête, devant la tête] ; t = cheveux, a = accessoire */
  const COIF=[
   (t)=>['',L(t,1.500,'M29 17q-2-5-5-6M32 16.500q0-5 1-8M35 17q2-5 6-5')],
   (t)=>['',P(t,'M27 22 25 9 30 13 32 3 35 12 40 8 37 22Q32 18 27 22Z')],
   (t)=>[C(t,32,22,20.500),P(t,'M18 27Q20 15 32 15T46 27Q39 19.500 32 20 25 19.500 18 27Z')],
   (t)=>[P(t,'M14 46V28Q14 11 32 11T50 28V46Q46 49 42 46H22Q18 49 14 46Z'),P(t,'M17 28Q18 14 32 14T47 28L43 23H21z')],
   (t)=>[C(t,32,9,7.500),P(t,'M17.500 29Q17 14 32 14T46.500 29Q44 20 32 20T17.500 29Z')],
   (t)=>['',P(t,'M17.500 30Q15 13 30 13 48 12 46.500 30 45 22 38 20.500 28 23 23 19 20 23 17.500 30Z')],
   (t,a)=>['',E(a,32,20.500,20,4.200)+P(a,'M20.500 20Q20 6 32 6T43.500 20Q32 23.500 20.500 20Z')+P('#fff','M20.600 19.500Q32 23 43.400 19.500V16.500Q32 20 20.600 16.500Z','opacity=".85"')],
   (t,a)=>['',C('#fff',32,5.500,4.500)+P(a,'M17 23Q16 7 32 7T47 23Z')+B('#fff',15.500,20,33,6,3,'opacity=".92"')+L('#000',1.300,'M24 11v8M32 9v10M40 11v8','opacity=".14"')],
   (t,a)=>[P(t,'M17 34V24H47V34L44 30H20z'),P(a,'M17.500 22Q17 8 32 8T46.500 22Z')+P(a,'M30 19Q46 16.500 57 23.500 46 25.500 30 23.500Z')+P('#000','M30 21.500Q46 19.500 57 23.500 46 25.500 30 23.500Z','opacity=".2"')+C('#fff',30,14.500,3)],
   (t)=>['',P('#fff','M20 22V13a7 7 0 0 1 5-9 9 9 0 0 1 14 0 7 7 0 0 1 5 9v9z')+P('#d9dde6','M20 22v-4.500h24V22z')+L('#d9dde6',1.200,'M27 16V10M32 16V8M37 16v-6')],
   (t,a)=>['',E(a,32,19.500,19,4)+B(a,22,1,20,18.500,2)+B('#fff',22,13.500,20,4,0,'opacity=".8"')+P('#fff','M24 3h3v10h-3z','opacity=".18"')],
   (t)=>[[[17,18],[24,11],[32,9],[40,11],[47,18],[50,27],[14,27],[15,36],[49,36]].map(([x,y])=>C(t,x,y,7)).join(''),[[21,20],[27,16.500],[33,16],[39,17],[44,21]].map(([x,y])=>C(t,x,y,4.500)).join('')],
   (t,a)=>[L(t,6,'M18 28Q11 36 14 54M46 28Q53 36 50 54')+C(a,14,52,3)+C(a,50,52,3),P(t,'M17.500 30Q16 13 32 13T46.500 30Q43 20 32 16.500 21 20 17.500 30Z')],
   (t,a)=>['',P(t,'M18 27Q18 14 32 14T46 27Q40 19 32 19T18 27Z')+L(a,3.200,'M16.500 31Q14 9.500 32 9.500T47.500 31')+B(a,12.500,27,7,11,3.500)+B(a,44.500,27,7,11,3.500)],
   (t)=>[P(t,'M15 54Q12 14 32 12 52 14 49 54L43 50H21z'),P(t,'M17.500 29Q18 14 32 14T46.500 29Q40 21 32 20T17.500 29Z')+[['#ff7a90',19,20],['#ffd45e',25,16],['#fff',32,14.500],['#ff9f4a',39,16],['#ff7a90',45,20]].map(([c,x,y])=>C(c,x,y,3.400)+C('#fff6d6',x,y,1.200)).join('')],
   (t)=>[P(t,'M32 2l4 8 8-5-1 9 10-1-5 8 8 4-9 4H17l-9-4 8-4-5-8 10 1-1-9 8 5z'),P(t,'M18 27l3-8 4 4 4-6 4 5 5-5 3 6 4-3 2 7-8-4z')],
   (t,a)=>[P(t,'M16 44V26H48V44L43 40H21z'),E('#e3b04b',32,19.500,23,5)+P('#f3cb6d','M20.500 19Q21 6.500 32 6.500T43.500 19Q32 23 20.500 19Z')+P(a,'M20.600 18.700Q32 22.500 43.400 18.700V15.500Q32 19 20.600 15.500Z')],
   (t,a)=>[C(t,48,14,6),P(t,'M17.500 27Q17 12 32 12T46.500 27Q40 20 32 20T17.500 27Z')+P(a,'M17 25.500Q32 17 47 25.500V21Q32 12.500 17 21Z')]];
  const oeil=(x,y,r=2.300)=>C(N,x,y,r)+C('#fff',x+.8,y-.8,.8);
  const YEUX=[()=>oeil(26.500,30)+oeil(37.500,30),()=>C('#fff',26,30,4.600)+C('#fff',38,30,4.600)+C(N,26,30.300,2.300)+C(N,38,30.300,2.300),(o)=>C('#fff',26,30.500,4)+C('#fff',38,30.500,4)+C(N,26,31.500,2)+C(N,38,31.500,2)+P(o,'M21.500 30.500Q21.500 26 26 26T30.500 30.500zM33.500 30.500Q33.500 26 38 26T42.500 30.500z'),()=>L(N,1.900,'M23 31q3-4 6 0M35 31q3-4 6 0'),()=>C('#fff',26,30,4.200)+C('#fff',38,30,4.200)+C(N,28,30,2.100)+C(N,40,30,2.100),()=>oeil(26.500,31,2)+oeil(37.500,31,2)+L(N,2,'M22 25.500l7 2.500M42 25.500l-7 2.500'),()=>oeil(26.500,30.500)+oeil(37.500,30.500)+L(N,1.800,'M23 26.500h6.500M34.500 24.500q3-3 7-.5'),()=>oeil(26.500,30)+L(N,1.900,'M34.500 30.500q3 2.200 6 0')];
  const NEZ=[o=>L(o,1.900,'M32 31.500v4.500h-2.200'),o=>E(o,32,35.500,3,2.300),o=>P(o,'M32 30l3.200 6.500h-6.400z'),o=>C(o,32,35.500,1.800),o=>E(o,32,35,2.300,4)];
  const BOUCHE=[()=>L(N,1.800,'M27 40q5 4 10 0'),()=>P('#fff','M25.500 39h13q-1 6-6.500 6t-6.500-6z',`stroke="${N}" stroke-width="1.200"`)+L(N,.8,'M29 39v5M32 39v6M35 39v5'),()=>L(N,1.900,'M27.500 41.500h9'),()=>L(N,1.800,'M28 41.500q5 1.500 9-2.500'),()=>E(N,32,42,2.600,3.200),()=>L(N,1.800,'M27.500 43q4.500-4 9 0'),()=>L(N,1.700,'M26.500 40h11')+P('#e8667a','M30 40.500h5v3a2.500 2.500 0 0 1-5 0z'),()=>P('#c93a52','M26.500 41.500q3-3 5.500-1 2.500-2 5.500 1-5.500 5-11 0z')+L('#7d1f33',.8,'M27 41.500h10')];
  const EXTRA=[()=>'',(t)=>P(t,'M32 37.500Q28 35.500 24 39q-2 1.500-4-.5 1 5 6 4 4-.5 6-3 2 2.500 6 3 5 1 6-4-2 2-4 .5-4-3.500-8-1.500z'),(t)=>P(t,'M18.500 33Q18 50 32 53 46 50 45.500 33 43 38.500 38 38.500H26Q21 38.500 18.500 33Z')+E('#7d2f3a',32,42.500,4,1.900),()=>`<g fill="none" stroke="${N}" stroke-width="1.500"><circle cx="25.800" cy="30.300" r="6"/><circle cx="38.200" cy="30.300" r="6"/><path d="M31.800 30h.5"/></g>`,()=>P(N,'M18.500 26.500h27v2.500q-1 7-7 7-4.500 0-5.500-5h-2q-1 5-5.500 5-6 0-7-7z')+P('#fff','M22 28h3l-3 5z','opacity=".35"'),()=>P('#e8456a','M25.500 36l-6-5.500a3.600 3.600 0 0 1 6-4 3.600 3.600 0 0 1 6 4zM38.500 36l-6-5.500a3.600 3.600 0 0 1 6-4 3.600 3.600 0 0 1 6 4z')+P('#fff','M22 27.500h2l-2 2.500z','opacity=".5"'),()=>`<circle cx="38" cy="30.300" r="6" fill="#fff" fill-opacity=".3" stroke="#d99a1f" stroke-width="1.700"/>`+L('#d99a1f',1.200,'M43.500 33Q48 42 45 50'),(t,o)=>[[22,36],[25,38],[23.500,33.500],[42,36],[39,38],[40.500,33.500]].map(([x,y])=>C(o,x,y,.95)).join(''),()=>C('#ffd45e',18,40,2.400)+C('#ffd45e',46,40,2.400),(t)=>P(t,'M28 45h8l-1.500 7.500h-5z')+L(t,1.600,'M27.500 38.500q4.500-2 9 0'),()=>L(N,1.500,'M18 23 46 27')+P(N,'M20.500 26.500h10v4a5 5 0 0 1-10 0z'),()=>''];
  const COL=[()=>'',(c)=>P('#fff','M25 47l7 7 7-7 2.500 3L34 59h-4l-7.500-9z'),(c)=>P('#f2c343','M32 53l-8-4v8zM32 53l8-4v8z')+C('#d99a1f',32,53,2.200),(c)=>P('#fff','M22 47q10 7 20 0l2 5q-12 8-24 0z')+P('#fff','M36 52l5 12h-6l-3-10z')+L('#d5463a',1.300,'M25 49.500l-1 4M31 51.500v4M38 50.500l1.500 4'),(c)=>[24,28,32,36,40].map((x,i)=>C('#fff',x,50+[0,2.400,3.200,2.400,0][i],2)).join(''),(c)=>L('#fff',2.600,'M10 58q22 6 44 0','opacity=".55"')+L('#fff',2.600,'M9 64q23 6 46 0','opacity=".55"')];
  return k=>{const q=k*7+(k/18|0)*3,peau=PEAU[k%8],[p,o]=PEAU[(k*3+(k/8|0))%8],t=TIF[(k*5+(k/9|0)+1)%8],hab=HAB[(k*3+(k/7|0)*2)%8],a=HAB[(k*5+3)%8],[der,dev]=COIF[k%18](t,a===hab?'#24303f':a),ex=EXTRA[(k*5+(k/18|0)*4)%12],forme=(k+(k/18|0))%4,w=[14.500,12.500,13.800,15.500][forme],s=(w/14).toFixed(3),gr=x=>x&&`<g transform="translate(32 0) scale(${s} 1) translate(-32 0)">${x}</g>`;
    const tete=forme===2?B(p,32-w,16.500,2*w,30.500,10):forme===3?P(p,'M20 27Q20 16 32 16T44 27Q49 33 47 39 44 48 32 48T17 39Q15 33 20 27Z'):E(p,32,32,w,forme===1?16.500:15.500);
    return B(FOND[(k*3+(k/8|0)*5)%8],0,0,64,64)+gr(der)+P(hab,'M6 66Q8 51 24 49H40Q56 51 58 66Z')+COL[(k*7+(k/6|0))%6](hab)+B(o,27.500,42,9,9.500,3)+C(p,32-w,33,3.200)+C(p,32+w,33,3.200)+tete+NEZ[(k*2+(k/5|0))%5](o)+YEUX[(k*3+(k/8|0)*3)%8](o)+(ex===EXTRA[2]?'':BOUCHE[(k*5+(k/8|0))%8]())+ex(t,o)+gr(dev)}})();
/* Mes photos : gardées sur ce téléphone, envoyées seulement aux joueurs de la partie */
const PHOTOS={},MAX_PHOTOS=1000,ORIG={};const RANGS={};let ORDRE=[],rang=0;
const mesPhotos=()=>ORDRE;
/* IndexedDB : bien plus de place que localStorage. Les photos de la v18 y sont déplacées au premier lancement. */
const base=new Promise((ok,ko)=>{const r=indexedDB.open('soiree-jeux',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'k'});r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>ko(r.error)});
const range=(mode,f)=>base.then(b=>new Promise((ok,ko)=>{const t=b.transaction('photos',mode),r=f(t.objectStore('photos'));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>ko(t.error)}));
const photosPretes=(async()=>{try{const l=(await range('readonly',o=>o.getAll())).sort((a,b)=>a.n-b.n);for(const x of l){PHOTOS[x.k]=x.d;RANGS[x.k]=x.n}ORDRE=[...l.map(x=>x.k),...ORDRE];rang=(l.at(-1)?.n||0)+1;
  const v=load('photos',[]);let ok=true;for(const[k,d]of v)if(!PHOTOS[k]&&!await gardePhoto(k,d))ok=false;if(v.length&&ok)localStorage.removeItem('photos')}catch{}
  if(ORDRE.length&&S.view==='setup'&&S.game==='t'&&!document.querySelector('dialog'))setup(true)})();
const estPhoto=d=>typeof d==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d)&&d.length<60000;
const svgTete=k=>{if(PHOTOS[k])return h('img',{class:'face',src:PHOTOS[k],alt:'',draggable:'false'});const s=vig('','face');s.innerHTML=TETE(typeof k==='string'?parseInt(k.slice(1),36)%NB_TETES||0:k);return s};
const cadre=(im,c)=>{const w=im.width,H=im.height,t=Math.min(w,H)/c.z,b=(v,m)=>Math.max(0,Math.min(m,v));return[b(c.x*w-t/2,w-t),b(c.y*H-t/2,H-t),t]};
function decoupe(im,c,cv=document.createElement('canvas')){cv.width=cv.height=200;const x=cv.getContext('2d'),[a,b,t]=cadre(im,c);x.fillStyle='#fff';x.fillRect(0,0,200,200);x.imageSmoothingQuality='high';x.drawImage(im,a,b,t,t,0,0,200,200);return cv}
const ouvre=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>{const f=Math.min(1,900/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*f|0);c.height=Math.max(1,i.naturalHeight*f|0);c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c)};i.onerror=ko;i.src=src});
/* Renvoie faux si le téléphone n'a plus de place */
async function gardePhoto(k,d){try{const neuf=!ORDRE.includes(k);await range('readwrite',o=>o.put({k,d,n:RANGS[k]??=rang++}));PHOTOS[k]=d;if(neuf)ORDRE.push(k);return true}catch{return false}}
async function jettePhotos(l){try{await range('readwrite',o=>{for(const k of l)o.delete(k)})}catch{return}for(const k of l){delete PHOTOS[k];delete ORIG[k]}ORDRE=ORDRE.filter(k=>!l.includes(k))}
function albumPhotos(){const box=h('div'),info=h('p',{class:'small',role:'status'}),fichier=h('input',{type:'file',accept:'image/*',multiple:true,hidden:true,onchange:async()=>{const f=[...fichier.files];fichier.value='';let rate=0,plein=false;info.textContent='Ajout en cours…';
    navigator.storage?.persist?.().catch(()=>{});await photosPretes;let n=0,max=false;
    for(const x of f){if(ORDRE.length>=MAX_PHOTOS){max=true;break}info.textContent='Ajout : '+ ++n+' sur '+f.length+'. Garde l’appli ouverte.';const u=URL.createObjectURL(x);
      try{const im=await ouvre(u),k='p'+Math.random().toString(36).slice(2,9),c={z:1,x:.5,y:im.height>im.width?.4:.5},d=decoupe(im,c).toDataURL('image/jpeg',.75);im.width=0;if(!await gardePhoto(k,d)){plein=true;break}ORIG[k]={f:x,c}}catch{rate++}finally{URL.revokeObjectURL(u)}}
    if(!d.isConnected)return S.view==='setup'&&setup(true);
    grille();info.textContent=[max&&'Album plein : '+MAX_PHOTOS+' photos au maximum.',plein&&'Ce téléphone n’a plus la place de garder d’autres photos.',rate&&plural(rate,'image')+(rate>1?' illisibles.':' illisible.')].filter(Boolean).join(' ')||INFO}});
  const INFO='Touche une photo pour la recadrer ou la supprimer.';
  const grille=()=>{const l=mesPhotos();info.textContent=l.length?plural(l.length,'photo')+'. '+INFO:'Un visage par photo, et des gens d’accord pour jouer les suspects.';
    box.replaceChildren(btn('Ajouter des photos',()=>fichier.click(),'alt'),h('div',{class:'tetes'},...l.map((k,i)=>h('button',{class:'binette','aria-label':'Photo '+(i+1)+', recadrer',onclick:()=>regle(k)},svgTete(k)))),l.length>1&&h('p',{class:'small'},link('Tout supprimer',()=>sheet('Supprimer les '+l.length+' photos ?','Elles seront retirées de l’appli. Tes originaux ne bougent pas.',[['Tout supprimer',()=>{jettePhotos([...l]).then(grille)},'red'],['Annuler',null,'alt']])))||'',info)};
  const regle=async k=>{const o=ORIG[k],u=o&&URL.createObjectURL(o.f);let im,c;try{im=await ouvre(u||PHOTOS[k]);c=o?.c||{z:1,x:.5,y:.5}}catch{try{im=await ouvre(PHOTOS[k]);c={z:1,x:.5,y:.5}}catch{return}}finally{if(u)URL.revokeObjectURL(u)}
    const cv=h('canvas',{class:'cadre'}),maj=()=>decoupe(im,c,cv),fin=()=>gardePhoto(k,cv.toDataURL('image/jpeg',.75));let p=null;maj();
    cv.onpointerdown=e=>{p=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!p)return;const[a,b,t]=cadre(im,c),r=t/cv.clientWidth;c.x=(a+t/2-(e.clientX-p[0])*r)/im.width;c.y=(b+t/2-(e.clientY-p[1])*r)/im.height;p=[e.clientX,e.clientY];maj()};
    cv.onpointerup=cv.onpointercancel=()=>{if(p){p=null;fin()}};
    box.replaceChildren(cv,h('p',{class:'small'},'Glisse pour déplacer, puis zoome.'),h('input',{type:'range',class:'zoom',min:1,max:4,step:.05,value:c.z,'aria-label':'Zoom',oninput:e=>{const[a,b,t]=cadre(im,c);c.x=(a+t/2)/im.width;c.y=(b+t/2)/im.height;c.z=+e.target.value;maj()},onchange:fin}),btn('Valider',async()=>{await fin();grille()},'alt'),btn('Supprimer cette photo',()=>jettePhotos([k]).then(grille),'red'))};
  grille();const d=sheet('Mes photos',[fichier,box],[['Terminé',null]]);d.addEventListener('close',()=>S.view==='setup'&&setup(true))}

/* La grille : une tête éliminée se couche ; « un » choisit une tête, « multi » en choisit autant qu'on veut */
function grilleTetes(t,go,foot){const sel=new Set(),reste=t.l.filter(x=>!x.off).length,actif=t.mode&&go,ok=actif&&btn('',()=>go(t.mode==='un'?[...sel][0]:[...sel]));
  const maj=()=>{if(!ok)return;const n=sel.size;ok.disabled=!n;ok.textContent=t.mode==='un'?'Choisir cette tête':n?'Éliminer '+plural(n,'tête'):'Touche les têtes à éliminer';[...g.children].forEach((e,i)=>actif&&!t.l[i].off&&e.setAttribute('aria-pressed',String(sel.has(i))))};
  const g=h('div',{class:'tetes n'+t.l.length+(t.mode==='un'?' un':'')},...t.l.map((x,i)=>h(actif&&!x.off?'button':'div',{class:'binette'+(x.off?' off':'')+(x.c?' coupable':''),'aria-label':'Tête '+(i+1)+(x.off?', éliminée':x.c?', le coupable':''),role:actif&&!x.off?null:'img',onclick:actif&&!x.off?()=>{if(t.mode==='un'){sel.clear();sel.add(i)}else if(!sel.delete(i)&&sel.size<reste-1)sel.add(i);maj()}:null},svgTete(x.k))));
  if(ok){foot.push(ok);maj()}
  return[g]}
const tetesOk=(t,x)=>{const libre=i=>Number.isInteger(i)&&!!t.l[i]&&!t.l[i].off;return t.mode==='un'?libre(x):Array.isArray(x)&&x.length>0&&x.length<t.l.filter(y=>!y.off).length&&new Set(x).size===x.length&&x.every(libre)};

/* ---------- La partie ---------- */
/* Les questions et les réponses se font à voix haute. Un coupable éliminé ne le dit à personne : la manche va
   jusqu'à la dernière tête. Points : les innocents éliminés avant lui, +5 s'il reste le dernier. */
async function tetes(cfg){
  start('t',{});const solo=S.mode==='solo',chacun=cfg.mode==='chacun'&&!solo&&G.ids.length>2,ordre=shuffle(G.ids),pts=Object.fromEntries(G.ids.map(i=>[i,0])),nt=cfg.tetes,ph=cfg.ph||[];let total=0,jeu=[],album=[];
  const un=async(i,v,idle)=>solo?show(v):(await ask([i],()=>v,idle))[i];
  const tire=()=>{const p=album.splice(0,nt);if(p.length<nt&&ph.length>p.length){const r=shuffle(ph.filter(k=>!p.includes(k)));p.push(...r.splice(0,nt-p.length));album=r}
    const n=nt-p.length;if(jeu.length<n)jeu=shuffle([...Array(NB_TETES).keys()]);return shuffle([...p,...jeu.splice(0,n)])};
  for(let m=0;m<cfg.manches;m++){
    const T=ordre[m%ordre.length],enq=ordre.filter(i=>i!==T),vis=tire(),qui=chacun?enq:['eq'],off=Object.fromEntries(qui.map(i=>[i,new Set()])),gain=Object.fromEntries(qui.map(i=>[i,0])),chute={},moi=i=>chacun?off[i]||new Set():off.eq,reste=i=>nt-off[i].size;let coup=null;
    const vue=(i,o={})=>({l:vis.map((k,q)=>({k,off:moi(i).has(q),...(o.c&&q===coup?{c:1}:{})})),...(o.mode?{mode:o.mode}:{})}),manche='Manche '+(m+1)+' sur '+cfg.manches+'. ';
    const choix={title:'Choisis le coupable',text:manche+'Garde-le secret. Tu répondras aux questions sur lui, à la tête.',tetes:vue(null,{mode:'un'})};
    coup=solo?await tour(T,choix):await un(T,choix,{title:N(T)+' choisit le coupable',text:manche+'Regarde bien ces têtes.',tetes:vue(null)});
    if(!Number.isInteger(coup))coup=R()*nt|0;G.tenu=null;
    if(solo)await show({icon:'tels',title:'Posez le téléphone au milieu',text:N(T)+' connaît le coupable. Les autres enquêtent ensemble, à voix haute.',actions:[{v:1,label:'C’est parti'}]});
    let q=0;
    for(;;q++){
      const actifs=qui.filter(i=>reste(i)>1);if(!actifs.length)break;
      const A=chacun?actifs[q%actifs.length]:enq[q%enq.length],n='Question '+(q+1)+'. ';
      const att=i=>i===T?{title:'Réponds à voix haute',text:n+'Regarde sa tête et réponds par oui ou non, au feeling.',tetes:vue(i,{c:1})}:{title:chacun&&off[i]&&reste(i)<2?'Tu as ton coupable':N(A)+' pose une question',text:n+(chacun?'Les autres finissent d’éliminer.':'Discutez : '+N(A)+' élimine pour l’équipe.'),tetes:vue(i)};
      const vE=i=>({title:!solo&&i===A?'Pose ta question':N(A)+' pose une question',text:n+N(T)+' répond à voix haute. '+(chacun?'Élimine ceux qui ne collent pas, sans montrer ton écran.':solo?'Éliminez ceux qui ne collent pas.':'Élimine avec les autres ceux qui ne collent pas.'),tetes:vue(i,{mode:'multi'})});
      const coups=chacun?await ask(actifs,vE,att):{eq:await un(A,vE(A),att)};
      for(const i of actifs){const x=coups[i]||[];if(x.includes(coup))chute[i]=q+1;else if(!chute[i])gain[i]+=x.length;for(const y of x)off[i].add(y);if(reste(i)===1&&!chute[i])gain[i]+=5}}
    const trouve=qui.filter(i=>!chute[i]),suite=[{v:1,label:m+1<cfg.manches?'Manche suivante':'Voir le résultat'}],fin={l:vis.map((k,y)=>({k,...(y===coup?{c:1}:{off:chacun||off.eq.has(y)})}))};
    if(!chacun){total+=gain.eq;await show({title:trouve.length?'Coupable trouvé !':'Vous l’avez laissé filer',text:(trouve.length?'Bien jugé, en '+plural(q,'question')+'. ':'Le coupable a été éliminé à la question '+chute.eq+'. ')+'+'+plural(gain.eq,'point')+' pour l’équipe.',tetes:fin,actions:suite});continue}
    const mt=Math.round(somme(enq.map(i=>gain[i]))/enq.length);for(const i of enq)pts[i]+=gain[i];pts[T]+=mt;
    await show({title:trouve.length?trouve.map(N).join(' et ')+(trouve.length>1?' ont trouvé !':' a trouvé !'):'Personne n’a trouvé',text:'Voici le coupable. '+N(T)+' gagne la moyenne des enquêteurs.',tetes:fin,list:[...enq].sort((a,b)=>gain[b]-gain[a]).map(i=>({label:N(i),icon:'user',right:'+'+gain[i],sub:chute[i]?'Éliminé à la question '+chute[i]:'A trouvé le coupable'})).concat({label:N(T),icon:'user',sub:'Témoin',right:'+'+mt}),actions:suite})}
  if(chacun){const w=gagnants(pts);addScores('t',w.w,()=>1);return finish('t',cfg,{title:w.titre,list:[...G.ids].sort((a,b)=>pts[b]-pts[a]).map(i=>({label:N(i),icon:'user',right:plural(pts[i],'point')}))})}
  const max=cfg.manches*(cfg.tetes+4),pc=Math.round(total/max*100),rec=load('record-t',0);if(!S.scored){S.scored=true;if(pc>rec)save('record-t',pc)}
  return finish('t',cfg,{title:plural(total,'point')+' sur '+max,text:pc>=85?'Un flair redoutable. Rien ne vous échappe.':pc>=60?'Vous jugez vite, et plutôt bien.':pc>=35?'Vos préjugés ont besoin d’entraînement.':'Le coupable vous remercie.',list:[{label:'Réussite',right:pc+' %'},{label:'Votre record',right:Math.max(rec,pc)+' %'}]})}
