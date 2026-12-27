/* Nouvelle Île : récolter, construire, échanger. Géométrie partagée par l'hôte et les invités. */
const RES=['Bois','Argile','Laine','Blé','Minerai','Papier','Tissu','Monnaie'],RI=['bois','argile','laine','ble','minerai','papier','tissu','pieces'];
const COUTS={route:[1,1,0,0,0],bateau:[1,0,1,0,0],village:[1,1,1,1,0],ville:[0,0,0,2,3],dev:[0,0,1,1,1]};
const EXTS={};
const DEV={garde:['Garde','Déplace le bandit et vole une carte.'],point:['Point','Vaut 1 point. Reste cachée jusqu’à la victoire.'],routes:['Chantier','Pose 2 routes gratuites.'],recolte:['Récolte','Prends 2 ressources de ton choix.'],monopole:['Monopole','Choisis une ressource : les autres te donnent toutes les leurs.']};
const PERSOS={marchand:['Marchand','La banque t’échange tout à 3 contre 1.'],batisseur:['Bâtisseur','Ta première route de chaque tour ne coûte que 1 bois.'],architecte:['Architecte','Tes villes coûtent 1 minerai de moins.'],fermier:['Fermier','Quand tu récoltes sur ton propre lancer, tu gagnes 1 carte de plus.'],savant:['Savant','Tes cartes ne coûtent pas de blé.'],tresorier:['Trésorier','Tu ne défausses jamais sur un 7.'],diplomate:['Diplomate','Le bandit ne peut pas te voler de carte.'],pionnier:['Pionnier','Tu commences avec 3 ressources de ton choix en plus.']};
const persosDe=ext=>Object.keys(PERSOS).filter(k=>k!=='savant'||!/^(chev|dec)/.test(ext));
const EVTS={tempete:['Tempête','Les ports sont fermés.'],marche:['Grand marché','La banque échange tout à 2 contre 1.'],recolte:['Bonne récolte','Les cases de # donnent 1 carte de plus à chaque village et ville.'],secheresse:['Sécheresse','Les cases de # ne rapportent rien.'],calme:['Accalmie','Un 7 ne fait rien : ni bandit, ni défausse.'],cadeau:['Trésor échoué','Chaque joueur a reçu 1 ressource au hasard.'],travaux:['Grands travaux','Une route ne coûte que 1 bois.']};
/* Avec l'extension, ce qui vaut pour une route vaut pour un bateau */
const nav=(t,e)=>e==='decouvreurs'?t.replace('3 contre 1','2 contre 1').replace('Tes villes','Tes ports'):e===true||e==='iles'?t.replace('première route de','première route ou ton premier bateau de').replace('Une route ne','Une route ou un bateau ne'):t;
const evtTxt=(e,iles)=>nav(EVTS[e.k][1],iles).replace('#',RES[e.r].toLowerCase());
/* zone : 0 île principale, 1 à 4 petites îles, -1 mer */
const geoIle=(grand,mer)=>{const hex=[],som=[],are=[],R=Math.sqrt(3)*5,cs={},ca={};
  const L0=grand?[3,4,5,6,5,4,3]:[3,4,5,4,3],L=mer?Array.from({length:L0.length+4},(_,l)=>l%2?6:5):L0,D=L.length-1;
  const zone=(l,k,n)=>{if(!mer)return 0;const p=L0[l-2];if(p&&k>=(n-p)/2&&k<(n+p)/2)return 0;const g=k<n/2;return(l===0||l===D)&&k!==2||(l===1||l===D-1)&&(k===0||k===5)?(l<2?1:3)+(g?0:1):-1};
  L.forEach((n,l)=>{for(let k=0;k<n;k++)hex.push({z:zone(l,k,n),x:(k-(n-1)/2)*2*R,y:(l-(L.length-1)/2)*15,s:[],a:[]})});
  hex.forEach((h,i)=>{for(let k=0;k<6;k++){const t=(60*k-90)*Math.PI/180,x=h.x+10*Math.cos(t),y=h.y+10*Math.sin(t),q=Math.round(x*10)+','+Math.round(y*10);if(cs[q]==null){cs[q]=som.length;som.push({x,y,h:[],v:[],a:[]})}h.s.push(cs[q]);som[cs[q]].h.push(i)}
    for(let k=0;k<6;k++){const a=h.s[k],b=h.s[(k+1)%6],q=Math.min(a,b)+','+Math.max(a,b);if(ca[q]==null){ca[q]=are.length;are.push({a,b,h:[],x:(som[a].x+som[b].x)/2,y:(som[a].y+som[b].y)/2});som[a].v.push(b);som[b].v.push(a);som[a].a.push(ca[q]);som[b].a.push(ca[q])}are[ca[q]].h.push(i);h.a.push(ca[q])}});
  const cote=are.map((_,i)=>i).filter(i=>are[i].h.filter(h=>hex[h].z===0).length===1).sort((p,q)=>Math.atan2(are[p].y,are[p].x)-Math.atan2(are[q].y,are[q].x));
  return{hex,som,are,ports:(grand?[0,3,7,10,14,17,21,24,28,31,35]:[0,3,7,10,13,17,20,23,27]).map(k=>cote[k])}};
const ILES=[geoIle(false),geoIle(true),geoIle(false,true),geoIle(true,true)],ileDe=n=>ILES.find(g=>g.hex.length===n);
const somme=t=>t.reduce((a,b)=>a+b,0),cartes5=(t,L)=>Array.isArray(t)&&t.length===L&&t.every(n=>Number.isInteger(n)&&n>=0);
const listeRes=t=>t.map((n,i)=>n?n+' '+RES[i].toLowerCase():'').filter(Boolean).join(', ');
/* Échange banque : d donné, r reçu, taux par ressource */
const banqueOk=(d,r,taux,main,stock)=>cartes5(d,main.length)&&cartes5(r,main.length)&&somme(r)>0&&d.every((n,i)=>n<=main[i]&&n%taux[i]===0&&!(n&&r[i])&&r[i]<=stock[i])&&d.reduce((s,n,i)=>s+n/taux[i],0)===somme(r);
const offreOk=(d,r,main)=>cartes5(d,main.length)&&cartes5(r,main.length)&&somme(d)>0&&somme(r)>0&&d.every((n,i)=>n<=main[i]&&!(n&&r[i]));
function validIle(v,x){if(!x||typeof x!=='object')return false;
  if(v.pose&&x.non)return!!v.non;if(v.libre)return cartes5(x.r,v.libre.length)&&x.r.every((n,i)=>n<=v.libre[i]);
  if(v.pose)return x.b?!!v.lieuxB?.includes(x.s):v.lieux.includes(x.s);
  if(v.jeter)return cartes5(x.r,v.main.length)&&somme(x.r)===v.jeter&&x.r.every((n,i)=>n<=v.main[i]);
  if(v.prendre)return cartes5(x.r,v.stock.length)&&somme(x.r)===v.prendre&&x.r.every((n,i)=>n<=v.stock[i]);
  const p=v.peut;if(!p)return false;
  switch(x.a){case'des':return!!p.des;case'fin':return!!p.fin;case'bouge':return!!p.bouge?.some(([f,l])=>f===x.s&&l.includes(x.v));case'bateau':case'route':case'village':case'ville':return!!p[x.a]?.includes(x.s);case'dev':return!!p.dev;case'plus':{const a=p.plus?.find(a=>a.id===x.id);return!!a&&a.ok&&(!a.lieux||a.lieux.includes(x.s))}
    case'banque':return!!p.taux&&banqueOk(x.d,x.r,p.taux,v.main,v.stock);case'offre':return!!p.offre&&offreOk(x.d,x.r,v.main);case'carte':return!!p.cartes?.includes(x.t)}return false}

async function ile(cfg){
  start('k',{});const ordre=shuffle(G.ids),nj=ordre.length,grand=nj>4,ext=cfg.ext,iles=ext==='iles',dec=ext==='decouvreurs',I=dec?ILES[3]:ILES[(grand?1:0)+(iles?2:0)],but=cfg.but,nr=ext==='chevaliers'?8:5,Z=()=>nCartes(nr,()=>0);let X={},K;
  /* Plateau : 6 et 8 jamais voisins */
  const type=I.hex.map(()=>6),num=I.hex.map(()=>0),voisin=(a,b)=>I.hex[a].s.filter(s=>I.hex[b].s.includes(s)).length===2,rouge=n=>n===6||n===8;
  const cases=f=>I.hex.map((_,h)=>h).filter(h=>f(I.hex[h].z)),remplit=(ids,types,jetons)=>{shuffle(types).forEach((t,k)=>type[ids[k]]=t);
    do{const j=shuffle(jetons);let k=0;for(const h of ids)num[h]=type[h]===5?0:j[k++]}while(ids.some((a,x)=>rouge(num[a])&&(type[a]===7||ids.some((b,y)=>y>x&&rouge(num[b])&&voisin(a,b)))))};
  if(!dec)remplit(cases(z=>z===0),(grand?[6,5,6,6,5,2]:[4,3,4,4,3,1]).flatMap((n,r)=>nCartes(n,()=>r)),grand?[2,2,12,12,...[3,4,5,6,8,9,10,11].flatMap(n=>[n,n,n])]:[2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12]);
  if(iles)do remplit(cases(z=>z>0),[0,0,1,1,2,2,3,3,4,4,7,7],[2,3,4,4,5,6,8,9,10,10,11,12]);while(new Set(type.flatMap((t,h)=>t===7?[I.hex[h].z]:[])).size<2);
  const ports=shuffle(grand?[0,1,2,2,3,4,5,5,5,5,5]:[0,1,2,3,4,5,5,5,5]);let bandit=type.indexOf(5),pile=shuffle([...nCartes(grand?20:14,()=>'garde'),...nCartes(5,()=>'point'),...['routes','recolte','monopole'].flatMap(t=>nCartes(grand?3:2,()=>t))]);
  /* Une arête en mer porte un bateau, une arête à terre une route, une côte l'un ou l'autre */
  const terreH=h=>type[h]<6||type[h]===7&&!X.repaire?.(h),surMer=[],surTerre=[],majTerrain=()=>I.are.forEach((a,e)=>{surMer[e]=a.h.some(h=>type[h]===6||type[h]===8);surTerre[e]=a.h.some(terreH)});majTerrain();const bato={},colons={};let pirate=null,bouge=false;
  const routes={},bat={},main={},dev={},gardes={},stock=nCartes(nr,(_,r)=>r>4?(grand?18:12):grand?24:19),perso={},sec={};let coup=null,plusPorts=null,evt=null,pileEvt=[],pileDes=[],remise=null;let tourN=0,des=null,plusRoute=null,plusArmee=null,log=[],lance=false,carteJouee=false,offres=0;
  for(const i of ordre){main[i]=Z();dev[i]=[];gardes[i]=0;sec[i]=0;colons[i]=[]}
  const note=t=>{log.push(t);log=log.slice(-3)},rang=i=>ordre.indexOf(i),nb=(i,ville)=>Object.values(bat).filter(b=>b.j===i&&b.ville===ville).length,nbR=i=>Object.values(routes).filter(j=>j===i).length,nbB=i=>Object.values(bato).filter(b=>b.j===i).length;
  const prend=(i,r,n)=>{const k=Math.min(n,stock[r]);main[i][r]+=k;stock[r]-=k;return k},rend=(i,t)=>t.forEach((n,r)=>{main[i][r]-=n;stock[r]+=n}),cout=(i,k)=>k==='ville'&&dec?[0,0,0,2,perso[i]==='architecte'?1:2]:(k==='route'||k==='bateau')&&(evt?.k==='travaux'||remise===i&&perso[i]==='batisseur')?[1,0,0,0,0]:k==='ville'&&perso[i]==='architecte'?[0,0,0,2,2]:k==='dev'&&perso[i]==='savant'?[0,0,1,0,1]:COUTS[k],paye=(i,c)=>cout(i,c).every((n,r)=>main[i][r]>=n);
  const visibles=i=>nb(i,false)+2*nb(i,true)+(plusRoute===i?2:0)+(plusArmee===i?2:0)+(plusPorts===i?2:0)+2*colons[i].length+(X.points?.(i)||0),total=i=>visibles(i)+dev[i].filter(c=>c.t==='point').length;
  const bloque=(s,i)=>bat[s]&&bat[s].j!==i||X.coupe?.(s,i);
  const lieuxRoute=i=>I.are.map((_,e)=>e).filter(e=>surTerre[e]&&routes[e]==null&&!bato[e]&&!X.bloqueRoute?.(e)&&[I.are[e].a,I.are[e].b].some(s=>bat[s]?.j===i||!bat[s]&&!X.coupe?.(s,i)&&I.som[s].a.some(q=>routes[q]===i)));
  const lieuxBateau=i=>iles?I.are.map((_,e)=>e).filter(e=>surMer[e]&&routes[e]==null&&!bato[e]&&!I.are[e].h.includes(pirate)&&[I.are[e].a,I.are[e].b].some(s=>bat[s]?.j===i||!bat[s]&&I.som[s].a.some(q=>bato[q]?.j===i))):[];
  /* Un bateau au bout d'une ligne peut repartir, une fois par tour */
  const mobiles=i=>!iles||bouge?[]:Object.keys(bato).map(Number).filter(e=>bato[e].j===i&&bato[e].n<tourN&&!I.are[e].h.includes(pirate)&&[I.are[e].a,I.are[e].b].some(s=>bat[s]?.j!==i&&!I.som[s].a.some(q=>q!==e&&bato[q]?.j===i))).map(e=>{const b=bato[e];delete bato[e];const l=lieuxBateau(i).filter(q=>q!==e);bato[e]=b;return[e,l]}).filter(m=>m[1].length);
  const lieuxVillage=(i,init)=>I.som.map((_,s)=>s).filter(s=>!bat[s]&&!I.som[s].v.some(t=>bat[t])&&!X.bloqueVillage?.(s)&&I.som[s].h.some(h=>init&&!dec?I.hex[h].z===0:terreH(h))&&(init?I.som[s].a.some(e=>routes[e]==null&&!X.bloqueRoute?.(e)):I.som[s].a.some(e=>routes[e]===i||bato[e]?.j===i)));
  const longueur=i=>{const mien=e=>routes[e]===i?1:bato[e]?.j===i?2:0,va=(s,u,av)=>{if(av&&bloque(s,i))return 0;let m=0;for(const e of I.som[s].a){const g=mien(e);if(!g||u.has(e)||av&&av!==g&&bat[s]?.j!==i)continue;u.add(e);m=Math.max(m,(X.poids?.(e)||1)+va(I.are[e].a===s?I.are[e].b:I.are[e].a,u,g));u.delete(e)}return m};let m=0;const pts=new Set();for(const e of[...Object.keys(routes),...Object.keys(bato)])if(mien(e)){pts.add(I.are[e].a);pts.add(I.are[e].b)}for(const s of pts)m=Math.max(m,va(s,new Set(),0));return m};
  let long={};const majRoute=()=>{for(const i of ordre)long[i]=longueur(i);if(!cfg.route||dec)return;const m=Math.max(...ordre.map(i=>long[i])),t=ordre.filter(i=>long[i]===m),av=plusRoute;plusRoute=m<5?null:t.includes(av)?av:t.length===1?t[0]:null;if(plusRoute!=null&&plusRoute!==av)note(N(plusRoute)+' a la plus longue route.')};
  majRoute();
  const nbPorts=i=>somme(I.ports.map(e=>{const b=[bat[I.are[e].a],bat[I.are[e].b]].find(b=>b?.j===i);return b?b.ville?2:1:0}));
  const majPorts=i=>{if(cfg.maitre&&!dec&&plusPorts!==i&&nbPorts(i)>=3&&(plusPorts==null||nbPorts(i)>nbPorts(plusPorts))){plusPorts=i;note(N(i)+' devient maître des ports.')}};
  const taux=i=>{const t=nCartes(nr,()=>evt?.k==='marche'||dec&&perso[i]==='marchand'?2:perso[i]==='marchand'||dec?3:4);if(evt?.k!=='tempete'&&!dec)I.ports.forEach((e,k)=>{if([I.are[e].a,I.are[e].b].some(s=>bat[s]?.j===i)){if(ports[k]===5)t.forEach((n,r)=>t[r]=Math.min(n,3));else t[ports[k]]=2}});X.taux?.(i,t);return t};
  const regles={ext,scen:cfg.scen,iles,points:but,gentil:cfg.gentil,equilibre:cfg.equilibre,coup:cfg.coup,evts:cfg.evts,persos:cfg.persos,route:cfg.route,armee:cfg.armee,maitre:cfg.maitre,guide:cfg.guide,entre:grand&&cfg.entre};
  let actif=ordre[0];
  const vue=i=>({kind:'ile',ile:{t:type,n:num,b:bandit,p:ports,pi:pirate,x:Object.entries(bato).map(([e,b])=>[+e,rang(b.j)]),r:Object.entries(routes).map(([e,j])=>[+e,rang(j)]),s:Object.entries(bat).map(([s,b])=>[+s,rang(b.j),b.ville]),...X.plan?.(i)},infos:X.infos?.(i)||null,coup,
    joueurs:ordre.map((j,c)=>({nom:N(j),c,pts:visibles(j),n:somme(main[j]),dev:dev[j].length,gardes:gardes[j],long:long[j],route:plusRoute===j,armee:plusArmee===j,maitre:plusPorts===j,iles:colons[j].length,ports:cfg.maitre?nbPorts(j):0,perso:perso[j],tour:j===actif,...X.joueur?.(j)})),regles,evt,couts:main[i]?Object.fromEntries(Object.keys(COUTS).map(k=>[k,cout(i,k)])):COUTS,des,text:log.join(' '),
    main:main[i]?[...main[i]]:null,dev:dev[i]?.map(c=>c.t)||null,moi:rang(i),stock:[...stock]});
  const attente=i=>j=>({...vue(j),title:'Au tour de '+N(i)}),un=(i,v)=>tour(i,{...vue(i),...v},attente(i),log.join(' '));
  /* Cible libre : 's12' un carrefour, 'e7' une arête, 'h3' une case ; null si on annule */
  const vise=async(i,titre,lieux,o={})=>{if(!lieux.length)return null;const x=await un(i,{pose:'libre',lieux,title:titre,...o});return x?.non?null:x?.s??(o.non?null:lieux[0])};
  const demande=async(i,titre,choix,o={})=>{if(!choix.length)return null;const x=await un(i,{title:titre,choix,...o});return choix.some(c=>c.v===x)?x:o.non?null:choix[0].v};
  const pose=async(i,quoi,lieux,titre)=>{const x=await un(i,{pose:quoi,lieux,title:titre});return x?.s??lieux[0]};
  /* Route ou bateau, au choix quand les deux sont possibles */
  const voie=async(i,titre,l,b)=>{const x=await un(i,{pose:'route',lieux:l,lieuxB:b,title:titre}),mer=x?!!x.b:!l.length,s=x?.s??(l[0]??b[0]);if(mer)bato[s]={j:i,n:tourN};else{routes[s]=i;X.construit?.(i,'route',s)}majRoute()};

  /* Choix de ressources, avec une réponse par défaut si le joueur est absent */
  const choisitRes=async(i,n,max,v)=>{const y=await un(i,{prendre:n,stock:[...max],...v});let r=y?.r;if(!r){r=max.map(()=>0);let z=n;max.forEach((s,q)=>{while(z&&r[q]<s){r[q]++;z--}})}return r};
  /* Personnages : le dernier à jouer choisit en premier */
  if(cfg.persos==='hasard'){const l=shuffle(persosDe(ext));ordre.forEach((i,k)=>perso[i]=l[k]);
    await show({icon:'perso',title:'Les personnages',text:'Tirés au sort. Chacun garde son pouvoir toute la partie.',list:ordre.map(i=>({label:N(i)+', '+PERSOS[perso[i]][0],sub:nav(PERSOS[perso[i]][1],ext)})),actions:[{v:1,label:'C’est parti'}]})}
  if(cfg.persos==='choix'){const reste=shuffle(persosDe(ext));for(const i of [...ordre].reverse()){const x=await tour(i,{icon:'perso',title:'Choisis ton personnage',text:'Tu gardes son pouvoir toute la partie.',pick:{options:reste.map(k=>({v:k,label:PERSOS[k][0],sub:nav(PERSOS[k][1],ext)})),confirm:'Choisir'}},{icon:'perso',title:N(i)+' choisit son personnage',text:Object.keys(perso).map(j=>N(j)+' : '+PERSOS[perso[j]][0]).join('\n')});
    perso[i]=reste.includes(x)?x:reste[0];reste.splice(reste.indexOf(perso[i]),1)}}

  /* Installation : ordre, puis ordre inverse */
  K={cfg,I,type,num,taux:i=>taux(i),ports,routes,bat,main,dev,stock,ordre,nj,grand,nr,Z,note,rang,prend,rend,un,vise,demande,choisitRes,voie:(...a)=>voie(...a),vue,visibles,total,terreH,majTerrain,majRoute,lieuxRoute,lieuxVillage,nbR,nb,voisin,rouge,pile:()=>pile,setPile:p=>pile=p,
    paye:(i,c)=>c.every((n,r)=>main[i][r]>=n),texte:()=>log.join(' '),get bandit(){return bandit},set bandit(h){bandit=h},get tourN(){return tourN},get lance(){return lance},get des(){return des},set des(d){des=d},get actif(){return actif},set actif(i){actif=i},voleur:i=>voleur(i),vole:(i,q)=>vole(i,q),abri:j=>perso[j]==='diplomate',remplit};
  X=EXTS[ext]?.(K,cfg)||{};X.debut?.();majTerrain();
  if(X.installe)await X.installe();else for(const [k,i] of [...ordre,...[...ordre].reverse()].entries()){actif=i;const cite=k>=nj&&!!X.cite;
    const s=await pose(i,'village',lieuxVillage(i,true),cite?'Ta première ville':(k<nj?'Premier':'Second')+' village');bat[s]={j:i,ville:cite};
    const v=I.som[s].a.filter(e=>routes[e]==null&&!bato[e]);await voie(i,iles?'Et sa route, ou un bateau':'Et sa route',v.filter(e=>surTerre[e]&&!X.bloqueRoute?.(e)),iles?v.filter(e=>surMer[e]):[]);X.pose?.(i,s,k);
    if(k>=nj)for(const q of I.som[s].h)if(type[q]<5&&num[q])prend(i,type[q],1)}

  for(const i of ordre)if(perso[i]==='pionnier'){actif=i;(await choisitRes(i,3,stock.slice(0,5),{title:'Pionnier : prends 3 ressources'})).forEach((n,q)=>prend(i,q,n))}

  const voleur=async i=>{const abri=j=>cfg.gentil&&j!=null&&j!==i&&visibles(j)<=2,l=I.hex.map((_,k)=>k).filter(k=>type[k]===6?k!==pirate&&!I.hex[k].a.some(e=>abri(bato[e]?.j)):k!==bandit&&!I.hex[k].s.some(s=>abri(bat[s]?.j)));
    if(!l.length)return note('Tout le monde est protégé : le bandit ne bouge pas.');
    const x=await un(i,{pose:'bandit',lieux:l,title:iles?'Déplace le bandit ou le pirate':'Déplace le bandit',text:log.join(' ')+(iles?' Terre : bandit. Mer : pirate.':'')+(ordre.some(abri)?' Les joueurs à 2 points sont protégés.':'')}),h=x?.s??l[0],enMer=type[h]===6,qui=enMer?'le pirate':'le bandit';if(enMer)pirate=h;else bandit=h;
    const c=[...new Set((enMer?I.hex[h].a.map(e=>bato[e]?.j):I.hex[h].s.map(s=>bat[s]?.j)).filter(j=>j!=null&&j!==i&&somme(main[j])&&perso[j]!=='diplomate'))];X.bandit?.();if(!c.length)return note(N(i)+' déplace '+qui+'.');
    let q=c[0];if(c.length>1){const r=await un(i,{title:'Qui voler ?',choix:c.map(j=>({v:j,label:N(j),sub:plural(somme(main[j]),'carte')}))});q=c.includes(r)?r:c[0]}
    vole(i,q)};
  const vole=(i,q)=>{if(!somme(main[q]))return;const r=rnd(main[q].flatMap((n,k)=>nCartes(n,()=>k)));main[q][r]--;main[i][r]++;note(N(i)+' vole une carte à '+N(q)+'.')};
  const tireDes=()=>{if(cfg.equilibre){if(pileDes.length<6)pileDes=shuffle(nCartes(36,()=>0).map((_,q)=>[1+q%6,1+(q/6|0)]));des=pileDes.pop()}else des=[1+(R()*6|0),1+(R()*6|0)]};
  const lancer=async i=>{const force=X.force?.(i);if(force)des=force;else do tireDes();while(X.relance?.(des[0]+des[1]));lance=true;const t=des[0]+des[1];log=[];coup={n:tourN,t,h:[],g:{},v:[]};
    if(X.avantRecolte)await X.avantRecolte(i,t);
    if(t===7&&evt?.k==='calme')return note(N(i)+' fait 7, mais c’est l’accalmie : rien ne se passe.');
    if(t===7){note(N(i)+' fait 7.');const gros=ordre.filter(j=>somme(main[j])>(X.limite?.(j)||7)&&perso[j]!=='tresorier');
      if(gros.length){const v=j=>({...vue(j),title:'Défausse '+(somme(main[j])>>1)+' cartes',jeter:somme(main[j])>>1});let a={};
        if(S.mode==='multi')a=await ask(gros,v,j=>({...vue(j),title:'Le bandit attaque',text:'Les joueurs qui ont trop de cartes en défaussent la moitié.'}));else for(const j of gros)a[j]=await tour(j,v(j),null,log.join(' '));
        for(const j of gros){let r=a[j]?.r;if(!r){r=Z();for(const k of shuffle(main[j].flatMap((n,k)=>nCartes(n,()=>k))).slice(0,somme(main[j])>>1))r[k]++}rend(j,r)}}
      return X.sept?X.sept(i):voleur(i)}
    const g={},or={};for(const j of ordre){g[j]=Z();or[j]=0}
    num.forEach((n,h)=>{const e=evt?.r===type[h]?evt.k:'';if(n!==t||type[h]>7)return;if(h===bandit||e==='secheresse'||X.bloqueHex?.(h)){coup.h.push([h,0]);return}coup.h.push([h,1]);
      for(const s of I.hex[h].s){const b=bat[s];if(!b)continue;const q=b.ville?2:1;if(type[h]===7){if(X.or)X.or(b.j,2,s);else or[b.j]+=q;coup.v.push([s,-1,X.or?2:q])}else if(type[h]<5)for(const[r,k]of X.recolte?.(b,type[h])||[[type[h],q]]){const w=k+(e==='recolte'?1:0);g[b.j][r]+=w;coup.v.push([s,r,w])}}});
    for(let r=0;r<nr;r++){const q=ordre.filter(j=>g[j][r]),b=somme(q.map(j=>g[j][r]));if(b>stock[r]&&q.length>1)q.forEach(j=>g[j][r]=0);else q.forEach(j=>g[j][r]=prend(j,r,g[j][r]))}
    if(perso[i]==='fermier'&&somme(g[i])){const r=g[i].indexOf(Math.max(...g[i]));g[i][r]+=prend(i,r,1)}
    for(const j of ordre)sec[j]=somme(g[j])||or[j]?0:sec[j]+1;
    const l=ordre.filter(j=>somme(g[j])).map(j=>N(j)+' : '+listeRes(g[j]));note(N(i)+' fait '+t+'. '+(l.length?l.join(' ; ')+'.':or&&ordre.some(j=>or[j])?'':'Personne ne récolte.'));
    for(const j of ordre)if(somme(g[j]))coup.g[rang(j)]=g[j];
    if(X.apresRecolte)await X.apresRecolte(i,t,g);
    /* Rivières d'or : chacun choisit ce qu'il prend */
    const riches=ordre.filter(j=>or[j]);if(riches.length&&somme(stock)){const v=j=>({...vue(j),title:'Rivière d’or',prendre:Math.min(or[j],somme(stock))}),a={};
      if(S.mode==='multi')Object.assign(a,await ask(riches,v,j=>({...vue(j),title:'Rivière d’or',text:riches.map(N).join(' et ')+' choisi'+(riches.length>1?'ssent':'t')+' des ressources.'})));else for(const j of riches)a[j]=await tour(j,v(j),null,log.join(' '));
      for(const j of riches){const r=a[j]?.r||Z();if(!a[j]){let z=or[j];stock.forEach((s,q)=>{while(z&&r[q]<s){r[q]++;z--}})}const p=r.map((n,q)=>prend(j,q,n));if(somme(p))note('Or pour '+N(j)+' : '+listeRes(p)+'.')}}};

  const chantier=i=>({route:paye(i,'route')&&nbR(i)<15?lieuxRoute(i):[],bateau:iles&&paye(i,'bateau')&&nbB(i)<15?lieuxBateau(i):[],village:paye(i,'village')&&nb(i,false)<5?lieuxVillage(i):[],ville:paye(i,'ville')&&nb(i,true)<4?Object.keys(bat).map(Number).filter(s=>bat[s].j===i&&!bat[s].ville&&(!X.villeOk||X.villeOk(s))):[],dev:!X.sansDev&&paye(i,'dev')&&pile.length>0});
  const reste=i=>({route:15-nbR(i),bateau:15-nbB(i),village:5-nb(i,false),ville:4-nb(i,true),dev:pile.length});
  const batir=(i,x)=>{rend(i,cout(i,x.a));
    if(x.a==='route'){if(remise===i)remise=null;routes[x.s]=i;note(N(i)+' construit une route.');X.construit?.(i,'route',x.s);majRoute()}
    else if(x.a==='bateau'){if(remise===i)remise=null;bato[x.s]={j:i,n:tourN};note(N(i)+' construit un bateau.');majRoute()}
    else if(x.a==='village'){bat[x.s]={j:i,ville:false};note(N(i)+' fonde un village.');
      for(const h of I.som[x.s].h){const z=I.hex[h].z;if(iles&&z>0&&!colons[i].includes(z)){colons[i].push(z);note(N(i)+' découvre une île : 2 points de plus !')}}majRoute();majPorts(i);X.construit?.(i,'village',x.s)}
    else if(x.a==='ville'){bat[x.s].ville=true;note(N(i)+(dec?' bâtit un port.':' bâtit une ville.'));majPorts(i);X.construit?.(i,'ville',x.s)}
    else{const t=pile.pop();note(N(i)+' achète une carte.');if(!X.achat?.(i,t))dev[i].push({t,n:tourN})}};
  /* Un événement un tour de table sur deux, le même pour tous */
  const meteo=()=>{evt=null;if((tourN/nj)%2===0)return;if(!pileEvt.length)pileEvt=shuffle(Object.keys(EVTS).filter(k=>k!=='tempete'||!dec));evt={k:pileEvt.pop(),r:R()*5|0};log=[];note(EVTS[evt.k][0]+' : '+evtTxt(evt,iles));
    if(evt.k==='cadeau')for(const j of ordre){const q=stock.slice(0,5).flatMap((n,r)=>n?[r]:[]);if(q.length)prend(j,rnd(q),1)}};

  for(let k=0;;k=(k+1)%nj){const i=actif=ordre[k];if(cfg.evts&&k===0)meteo();tourN++;lance=carteJouee=bouge=false;offres=0;remise=i;X.debutTour?.(i);
    if(cfg.coup&&sec[i]>=4&&somme(stock)){const r=await choisitRes(i,1,stock.slice(0,5),{title:'Coup de pouce',text:sec[i]+' lancers de suite sans récolter : prends une ressource.'});r.forEach((n,q)=>prend(i,q,n));sec[i]=0;note('Coup de pouce pour '+N(i)+' : '+listeRes(r)+'.')}
    const gagne=()=>total(i)>=but+(X.handicap?.(i)||0);
    while(!gagne()){
      const cartes=X.cartes?X.cartes(i):carteJouee?[]:[...new Set(dev[i].filter(c=>c.t!=='point'&&c.n<tourN).map(c=>c.t))].filter(t=>lance||t==='garde');
      const peut=lance?{fin:true,...chantier(i),bouge:mobiles(i),taux:taux(i),offre:nj>1&&offres<6&&somme(main[i])>0,cartes,plus:X.actions?.(i)||null}:{des:true,cartes};
      const x=await un(i,{title:lance?'À toi de construire':'À toi de jouer',peut,reste:reste(i)})||(lance?{a:'fin'}:{a:'des'});
      if(x.a==='fin')break;
      if(x.a==='des'){await lancer(i);continue}
      if(COUTS[x.a]){batir(i,x);await X.apres?.(i)}
      else if(x.a==='plus')await X.faire(i,x.id,x.s);
      else if(x.a==='carte'&&X.joue){note(N(i)+' joue « '+DEV[x.t][0]+' ».');await X.joue(i,x.t)}
      else if(x.a==='bouge'){delete bato[x.s];bato[x.v]={j:i,n:tourN};bouge=true;note(N(i)+' déplace un bateau.');majRoute()}
      else if(x.a==='banque'){rend(i,x.d);x.r.forEach((n,r)=>prend(i,r,n));note(N(i)+' échange '+listeRes(x.d)+' contre '+listeRes(x.r)+'.')}
      else if(x.a==='offre'){offres++;const a0=(j,r)=>r.every((n,q)=>main[j][q]>=n),dit=o=>listeRes(o.d)+' contre '+listeRes(o.r),txt=N(i)+' donne '+dit(x)+'.';let q=null;
        if(S.mode==='solo'){const pr=ordre.filter(j=>j!==i&&a0(j,x.r)&&(!estBot(j)||robotAccepte({...vue(j),recue:{d:x.d,r:x.r}})));if(!pr.length)note('Personne ne veut de cet échange.');
          /* Un robot propose : un autre robot accepte, sinon le joueur seul à table répond */
          else if(estBot(i)){const b=pr.find(estBot),p=pr.find(j=>!estBot(j));if(b!=null)q={j:b,...x};else if(seul()&&await tour(p,{...vue(p),title:'Échange proposé',text:txt,choix:[{v:'oui',label:'Accepter'}],non:'Refuser'},null)==='oui')q={j:p,...x};else note('Échange refusé.')}
          else{const j=await un(i,{title:'Qui accepte ?',text:txt+(humains().length>1?' Négociez à voix haute.':''),choix:pr.map(j=>({v:j,label:N(j)})),non:'Personne'});if(pr.includes(j))q={j,...x};else note('Échange refusé.')}}
        else{const autres=ordre.filter(j=>j!==i&&somme(main[j])),a=await ask(autres,j=>({...vue(j),title:'Échange proposé',text:txt+(a0(j,x.r)?'':' Tu n’as pas ce qu’il faut, mais tu peux proposer autre chose.'),recue:{d:x.d,r:x.r},contre:true,choix:a0(j,x.r)?[{v:'oui',label:'Accepter'}]:[],non:'Refuser'}),j=>({...vue(j),title:'Échange proposé',text:txt}),{limite:45});
          const rep=autres.filter(j=>a[j]).map(j=>a[j]==='oui'?{j,d:x.d,r:x.r,oui:true}:{j,d:a[j].d,r:a[j].r}),ok=rep.filter(o=>a0(i,o.d)&&a0(o.j,o.r));
          for(const o of rep)if(!ok.includes(o))note(N(i)+' ne peut pas payer la contre-offre de '+N(o.j)+'.');
          if(ok.length===1&&ok[0].oui)q=ok[0];
          else if(ok.length){const n=await un(i,{title:'Leurs réponses',text:'Tu proposais '+dit(x)+'.',choix:ok.map((o,n)=>({v:n,label:o.oui?N(o.j)+' accepte':N(o.j)+' propose',sub:o.oui?null:'Tu donnes '+listeRes(o.d)+', tu reçois '+listeRes(o.r)})),non:'Ne rien échanger'});q=ok[n]||null;if(!q)note('Pas d’échange.')}
          else if(!rep.length)note('Échange refusé.')}
        if(q){q.d.forEach((n,r)=>{main[i][r]-=n;main[q.j][r]+=n});q.r.forEach((n,r)=>{main[q.j][r]-=n;main[i][r]+=n});note(N(i)+' échange '+dit(q)+' avec '+N(q.j)+'.')}}
      else if(x.a==='carte'){carteJouee=true;dev[i].splice(dev[i].findIndex(c=>c.t===x.t&&c.n<tourN),1);note(N(i)+' joue « '+DEV[x.t][0]+' ».');
        if(X.carte&&await X.carte(i,x.t)){}
        else if(x.t==='garde'){gardes[i]++;if(cfg.armee&&!X.sansArmee&&gardes[i]>=3&&plusArmee!==i&&(plusArmee==null||gardes[i]>gardes[plusArmee])){plusArmee=i;note(N(i)+' a la plus grande armée.')}await voleur(i)}
        else if(x.t==='routes'){for(let n=0;n<2;n++){const l=nbR(i)<15?lieuxRoute(i):[],b=nbB(i)<15?lieuxBateau(i):[];if(!l.length&&!b.length)break;await voie(i,(iles?'Voie gratuite ':'Route gratuite ')+(n+1)+' sur 2',l,b)}}
        else{const m=x.t==='monopole',dispo=somme(stock),n=m?1:Math.min(2,dispo);if(n){const r=await choisitRes(i,n,m?[1,1,1,1,1]:stock.slice(0,5),{title:m?'Quelle ressource ?':'Prends '+plural(n,'ressource')});
          if(m){const q=r.indexOf(1);let g=0;for(const j of ordre)if(j!==i){g+=main[j][q];main[j][q]=0}main[i][q]+=g;note('Il récupère '+g+' '+RES[q].toLowerCase()+'.')}else r.forEach((n,q)=>prend(i,q,n))}}}}
    if(gagne()){addScores('k',[i],()=>1);const l=[...ordre].sort((a,b)=>total(b)-total(a));
      return finish('k',cfg,{title:N(i)+' gagne',text:'L’île est à lui, en '+plural(Math.ceil(tourN/nj),'tour')+'.',list:l.map(j=>({label:N(j),sub:[perso[j]&&PERSOS[perso[j]][0],plural(nb(j,false),'village'),plural(nb(j,true),dec?'port':'ville'),X.bilan?.(j),plusRoute===j&&'plus longue route',plusArmee===j&&'plus grande armée',plusPorts===j&&'maître des ports',colons[j].length&&colons[j].length+(colons[j].length>1?' îles découvertes':' île découverte'),total(j)-visibles(j)>0&&plural(total(j)-visibles(j),'carte')+' Point'].filter(Boolean).join(', '),right:plural(total(j),'point')}))})}
    if(X.finTour)await X.finTour(i);
    /* À 5 ou 6 : les autres peuvent construire avant le tour suivant */
    if(grand&&cfg.entre){remise=null;for(let n=1;n<nj;n++){const j=actif=ordre[(k+n)%nj];for(;;){const c=chantier(j);if(!c.route.length&&!c.bateau.length&&!c.village.length&&!c.ville.length&&!c.dev)break;
      const x=await un(j,{title:'Construire entre les tours',special:true,peut:{...c,fin:true,taux:null,offre:false,cartes:[]},reste:reste(j)});if(!x||!COUTS[x.a])break;batir(j,x);await X.apres?.(j)}}}
    G.tenu=null}}
