/* Plus qu'une : jeu de défausse par couleur, en quatre versions */
const VERSIONS={classique:['Classique','Couleurs, chiffres et quelques coups bas.'],flip:['Double face','Une carte retourne tout le jeu vers un côté sombre, bien plus dur.'],pitie:['Sans pitié','Des +6, des +10, des cumuls. À 25 cartes, tu es éliminé.'],joker:['Tout joker','Toutes les cartes sont jouables. Ça va très vite.']};
const TEINTE={r:'Rouge',j:'Jaune',v:'Vert',b:'Bleu',p:'Rose',t:'Turquoise',o:'Orange',m:'Violet'},FACES=[['r','j','v','b'],['p','t','o','m']];
/* nom, icône, étiquette, nombre à piocher, points */
const TYPES={saut:['Passe','passe'],inv:['Inverse','inverse'],tous:['Rejoue','rejoue'],flip:['Retourne','retourne'],tout:['Vide couleur','couches'],
 '+1':['Pioche','','+1',1],'+2':['Pioche','','+2',2],'+4':['Pioche','','+4',4],'+5':['Pioche','','+5',5],
 joker:['Joker','joker'],'j+2':['Joker','','+2',2],'j+4':['Joker','','+4',4],'j+6':['Joker','','+6',6],'j+10':['Joker','','+10',10],jinv:['Inverse','','+4',4],jcoul:['Jusqu’à la couleur','palette'],roulette:['Roulette','des'],
 'w-saut':['Passe','passe'],'w-saut2':['Double passe','passe2'],'w-inv':['Inverse','inverse'],'w+2':['Pioche','','+2',2],'w+4':['Pioche','','+4',4],'w-cible':['Ciblé','cible','+2'],'w-ech':['Échange','echange']};
const POINTS={'+1':10,joker:40,'j+2':50,'j+4':50,jcoul:60,tous:30};
const nCartes=(n,f)=>Array.from({length:n},f);
function paquet(V){const d=[],k=(c,t,n)=>nCartes(n,()=>d.push({c,t}));
  if(V==='joker'){k(null,'joker',28);for(const t of['w-saut','w-saut2','w-inv','w+2','w+4','w-cible','w-ech'])k(null,t,12);return d.map(x=>({s:[x]}))}
  if(V==='flip'){const face=f=>{const e=[];for(const c of FACES[f]){for(let n=1;n<10;n++)e.push({c,t:''+n},{c,t:''+n});for(const t of f?['+5','inv','tous','flip']:['+1','inv','saut','flip'])e.push({c,t},{c,t})}for(const t of['joker',f?'jcoul':'j+2'])for(let i=0;i<4;i++)e.push({c:null,t});return shuffle(e)};
    const a=face(0),b=face(1);return a.map((x,i)=>({s:[x,b[i]]}))}
  for(const c of FACES[0]){
    if(V==='pitie'){for(let n=0;n<10;n++)k(c,''+n,2);k(c,'saut',3);k(c,'inv',3);k(c,'tout',3);k(c,'+2',3);k(c,'+4',2);k(c,'tous',2)}
    else{k(c,'0',1);for(let n=1;n<10;n++)k(c,''+n,2);k(c,'saut',2);k(c,'inv',2);k(c,'+2',2)}}
  if(V==='pitie'){k(null,'jinv',8);k(null,'j+6',4);k(null,'j+10',4);k(null,'roulette',8)}else{k(null,'joker',4);k(null,'j+4',4)}
  return d.map(x=>({s:[x]}))}
const chiffre=f=>/^\d$/.test(f.t);
const carteVue=(f,V)=>{const y=TYPES[f.t]||[];return{c:f.c||(V==='joker'?FACES[0]['joker w-saut w-saut2 w-inv w+2 w+4 w-cible w-ech'.split(' ').indexOf(f.t)%4]:'z'),l:chiffre(f)?f.t:y[2]||'',ic:y[1]||'',nom:y[0]||''}};
/* Un tour : en mode un téléphone, on passe l'appareil si le joueur change */
async function tour(id,view,idle,resume){
  if(S.mode==='multi')return(await ask([id],()=>view,idle))[id]??null;
  if(estBot(id))return joueBot(id,view,idle);
  if(G.tenu!==id&&!seul()){await show({icon:'user',title:N(id),text:(resume?resume+'\n\n':'')+'Passe le téléphone à '+N(id)+'.\nLes autres ne regardent pas.',actions:[{v:1,label:'Je suis '+N(id)}]});G.tenu=id}
  return show(view)}

async function plusquune(cfg){
  start('p',{});const pts=G.pts=Object.fromEntries(G.ids.map(i=>[i,0]));
  for(let m=1;m<=cfg.manches;m++){
    const{gagnant,main,gain}=await manchePQ(cfg);pts[gagnant]+=gain;G.tenu=null;
    const l=[...G.ids].sort((a,b)=>pts[b]-pts[a]).map(i=>({label:N(i),icon:'user',sub:i===gagnant?'Gagne la manche, +'+gain:main[i]==null?'Éliminé':plural(main[i],'carte')+' en main',right:cfg.manches>1?plural(pts[i],'point'):''}));
    if(m<cfg.manches)await show({icon:'trophee',title:N(gagnant)+' gagne la manche',text:'Manche '+m+' sur '+cfg.manches+'.',list:l,actions:[{v:1,label:'Manche suivante'}]});
    else{const w=cfg.manches>1?gagnants(pts):{w:[gagnant],titre:N(gagnant)+' gagne'};addScores('p',w.w,()=>1);return finish('p',cfg,{title:w.titre,text:VERSIONS[cfg.variante][0],list:l})}}}

async function manchePQ(cfg){
  const V=cfg.variante,ordre=shuffle(G.ids),dans=new Set(ordre),main={},saute={},cumul=V==='pitie'||V==='classique'&&cfg.cumul;
  let pioche=shuffle(paquet(V)),def=[],hors=[],face=0,sens=1,coul=null,dette=null,log=[];
  const f=c=>c.s[face],sommet=()=>f(def.at(-1)),note=t=>{log.push(t);log=log.slice(-3)};
  const plein=()=>{if(pioche.length)return;const t=def.pop();pioche=shuffle([...def,...hors]);def=[t];hors=[]};
  const suivant=(i,n=1)=>{let k=ordre.indexOf(i);while(n>0){k=(k+sens+ordre.length)%ordre.length;if(dans.has(ordre[k]))n--}return ordre[k]};
  const sort=i=>{if(V==='pitie'&&dans.has(i)&&main[i].length>=25){dans.delete(i);hors.push(...main[i]);main[i]=[];note(N(i)+' atteint 25 cartes : éliminé !')}};
  const tire=(i,n)=>{let k=0;while(k<n&&dans.has(i)){plein();if(!pioche.length)break;main[i].push(pioche.pop());k++;sort(i)}return k};
  const STRICT=['j+2','j+4','jcoul'];
  const ok=(i,c)=>{const x=f(c);if(V==='joker')return true;if(dette)return(TYPES[x.t]?.[3]||0)>=dette.min;
    if(!x.c)return!STRICT.includes(x.t)||coul==null||!main[i].some(o=>f(o).c===coul);
    return coul==null||x.c===coul||x.t===sommet().t};
  for(const i of ordre)main[i]=pioche.splice(-7);
  {let k=pioche.length-1;while(V!=='joker'&&!chiffre(f(pioche[k])))k--;def.push(pioche.splice(k,1)[0]);coul=sommet().c}
  const table=t=>({joueurs:ordre.map(i=>({nom:N(i),n:main[i].length,tour:i===t,hors:!dans.has(i)})),sens,tas:carteVue(sommet(),V),coul:V==='joker'?null:coul,pioche:pioche.length,dette:dette?.total||0});
  const cible=()=>G.ids.length&&ordre.filter(i=>dans.has(i));
  const vue=(i,jouable)=>main[i].map((c,k)=>{const x=f(c),r=x.t==='tout'?main[i].filter(o=>f(o).c===x.c).length:1;
    return{k,...carteVue(x,V),ok:jouable(c,k),coul:!x.c&&V!=='joker'&&x.t!=='roulette',cib:x.t==='w-cible'||x.t==='w-ech'||V==='pitie'&&x.t==='7'&&main[i].length>1,reste:main[i].length-r}})
    .sort((a,b)=>'rjvbptomz'.indexOf(a.c)-'rjvbptomz'.indexOf(b.c)||(a.l+a.nom).localeCompare(b.l+b.nom)||a.k-b.k);
  const nuit=()=>face===1;
  const base=(i,jouable,o)=>({night:nuit(),title:o.title||'À toi de jouer',text:log.join(' '),regles:V,table:table(i),main:vue(i,jouable),cartes:true,couleurs:FACES[face],cibles:cible().filter(j=>j!==i).map(j=>({v:j,label:N(j)+' ('+main[j].length+')'})),passe:o.passe||null});
  const attente=i=>j=>({night:nuit(),title:'Au tour de '+N(i),text:log.join(' '),regles:V,table:table(i),main:G.ids.includes(j)&&dans.has(j)?vue(j,()=>false):null});
  const fin=g=>{let gain=0;for(const j of G.ids)if(j!==g)for(const c of main[j]){const x=f(c);gain+=chiffre(x)?+x.t:V==='pitie'?(x.c?20:50):V==='joker'?(x.t==='joker'?20:50):V==='classique'&&!x.c?50:POINTS[x.t]||20}
    if(V==='pitie')gain+=250*(ordre.length-dans.size);return{gagnant:g,gain,main:Object.fromEntries(G.ids.map(j=>[j,dans.has(j)?main[j].length:null]))}};

  for(let i=ordre[0];;){
    if(dans.size===1)return fin([...dans][0]);
    if(!dans.has(i)){i=suivant(i);continue}
    if(saute[i]){saute[i]--;i=suivant(i);continue}
    const paie=()=>{const n=dette.total;dette=null;note(N(i)+' pioche '+n+' cartes et passe.');tire(i,n)};
    if(dette&&!main[i].some(c=>ok(i,c))){paie();i=suivant(i);continue}
    let force=null,x=null;
    if(V==='pitie'&&!dette&&!main[i].some(c=>ok(i,c))){
      let n=0;while(dans.has(i)&&tire(i,1)){n++;if(dans.has(i)&&ok(i,main[i].at(-1)))break}
      note(N(i)+' pioche '+plural(n,'carte')+'.');
      if(!dans.has(i)||!ok(i,main[i].at(-1))){i=suivant(i);continue}
      force=main[i].length-1}
    const peut=V==='joker'||force!=null?null:dette?'Piocher '+dette.total+' cartes':V==='pitie'?null:'Piocher';
    x=await tour(i,base(i,(c,k)=>force==null?ok(i,c):k===force,{passe:peut,title:force!=null?'Tu dois jouer cette carte':dette?'Surenchéris ou pioche':null}),attente(i),log.join(' '));
    if(!x||x.p){
      if(dette){paie();x=null}
      else if(x&&peut){
        const n=tire(i,1);note(N(i)+' pioche.');
        const k=main[i].length-1,joue=n&&ok(i,main[i][k]);let y=null;
        if(joue)y=await tour(i,base(i,(c,q)=>q===k,{passe:'Garder la carte',title:'Tu peux la jouer'}),attente(i));
        else if(n&&S.mode==='solo'&&!estBot(i))await show({night:nuit(),title:'Carte piochée',text:'Tu ne peux pas la jouer.',regles:V,table:table(i),main:[{...carteVue(f(main[i][k]),V)}],actions:[{v:1,label:'Finir mon tour'}]});
        x=y&&!y.p?y:null}
      else{x=null;note(N(i)+' passe.')}
      if(!x){i=suivant(i);continue}}

    /* Pose de la carte */
    const c=main[i].splice(x.k,1)[0],t=f(c),y=TYPES[t.t],v=carteVue(t,V);def.push(c);
    coul=t.c||(t.t==='roulette'?null:x.coul)||null;
    let txt=N(i)+' joue '+(chiffre(t)?t.t+' '+TEINTE[t.c].toLowerCase():'« '+(v.nom+' '+v.l).trim()+' »')+(!t.c&&coul?', '+TEINTE[coul].toLowerCase():'')+'.';note(txt);
    if(t.t==='tout'){const e=main[i].filter(o=>f(o).c===t.c);main[i]=main[i].filter(o=>f(o).c!==t.c);def.splice(-1,0,...e);if(e.length)note('Il se défausse de '+plural(e.length,'carte')+' de plus.')}
    if(main[i].length===1){if(x.dit)note(N(i)+' : plus qu’une !');else{note(N(i)+' a oublié d’annoncer : +2.');tire(i,2)}}
    const vide=!main[i].length;let pas=1;const deux=dans.size===2;
    const cib=()=>dans.has(x.cible)&&x.cible!==i?x.cible:suivant(i);
    if(t.t==='inv'||t.t==='w-inv'){sens*=-1;if(deux)pas=2}
    else if(t.t==='saut'||t.t==='w-saut')pas=2;
    else if(t.t==='w-saut2'){if(deux){pas=2;saute[suivant(i)]=1}else pas=3}
    else if(t.t==='tous')pas=0;
    else if(y?.[3]){
      if(t.t==='jinv'){sens*=-1;if(deux&&!vide)pas=2}
      const total=(dette?.total||0)+y[3];dette=null;
      if(cumul&&!vide)dette={total,min:y[3]};
      else{const s=suivant(i);const n=tire(s,total);note(N(s)+' pioche '+plural(n,'carte')+' et passe.');pas=2}}
    else if(t.t==='w-cible'){const s=cib();tire(s,2);note(N(s)+' pioche 2 cartes.')}
    else if(t.t==='w-ech'||V==='pitie'&&t.t==='7'){if(!vide){const s=cib();[main[i],main[s]]=[main[s],main[i]];note(N(i)+' échange son jeu avec '+N(s)+'.')}}
    else if(V==='pitie'&&t.t==='0'){if(!vide){const a=[...dans],n=Object.fromEntries(a.map(j=>[suivant(j),main[j]]));for(const j of a)main[j]=n[j];note('Tout le monde passe son jeu au suivant.')}}
    else if(t.t==='flip'){face=1-face;def.reverse();pioche.reverse();coul=sommet().c;note(face?'Le jeu passe du côté sombre.':'Le jeu revient du côté clair.');if(def.length===1&&pioche.length)coul=sommet().c}
    else if(t.t==='jcoul'||t.t==='roulette'){const s=suivant(i);
      if(t.t==='roulette'){const r=vide?null:await tour(s,{title:'Choisis une couleur',text:N(i)+' joue la Roulette. Tu piocheras jusqu’à trouver cette couleur.',regles:V,table:table(s),main:vue(s,()=>false),pick:{options:FACES[0].map(q=>({v:q,label:TEINTE[q]})),confirm:'Piocher'}},attente(s),log.join(' '));coul=r||rnd(FACES[0])}
      let n=0;while(dans.has(s)&&tire(s,1)){n++;if(dans.has(s)&&f(main[s].at(-1)).c===coul)break}
      note(N(s)+' pioche '+plural(n,'carte')+' et passe.');pas=2}
    if(vide&&dans.has(i))return fin(i);
    if(dans.size===1)return fin([...dans][0]);
    i=pas?suivant(i,pas):i}}
