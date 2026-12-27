/* Nouvelle Île : récolter, construire, échanger. Géométrie partagée par l'hôte et les invités. */
const RES=['Bois','Argile','Laine','Blé','Minerai'],RI=['bois','argile','laine','ble','minerai'];
const COUTS={route:[1,1,0,0,0],village:[1,1,1,1,0],ville:[0,0,0,2,3],dev:[0,0,1,1,1]};
const DEV={garde:['Garde','Déplace le bandit et vole une carte.'],point:['Point','Vaut 1 point. Reste cachée jusqu’à la victoire.'],routes:['Chantier','Pose 2 routes gratuites.'],recolte:['Récolte','Prends 2 ressources de ton choix.'],monopole:['Monopole','Choisis une ressource : les autres te donnent toutes les leurs.']};
const PERSOS={marchand:['Marchand','La banque t’échange tout à 3 contre 1.'],batisseur:['Bâtisseur','Ta première route de chaque tour ne coûte que 1 bois.'],architecte:['Architecte','Tes villes coûtent 1 minerai de moins.'],fermier:['Fermier','Quand tu récoltes sur ton propre lancer, tu gagnes 1 carte de plus.'],savant:['Savant','Tes cartes ne coûtent pas de blé.'],tresorier:['Trésorier','Tu ne défausses jamais sur un 7.'],diplomate:['Diplomate','Le bandit ne peut pas te voler de carte.'],pionnier:['Pionnier','Tu commences avec 3 ressources de ton choix en plus.']};
const EVTS={tempete:['Tempête','Les ports sont fermés.'],marche:['Grand marché','La banque échange tout à 2 contre 1.'],recolte:['Bonne récolte','Les cases de # donnent 1 carte de plus à chaque village et ville.'],secheresse:['Sécheresse','Les cases de # ne rapportent rien.'],calme:['Accalmie','Un 7 ne fait rien : ni bandit, ni défausse.'],cadeau:['Trésor échoué','Chaque joueur a reçu 1 ressource au hasard.'],travaux:['Grands travaux','Une route ne coûte que 1 bois.']};
const evtTxt=e=>EVTS[e.k][1].replace('#',RES[e.r].toLowerCase());
const geoIle=grand=>{const hex=[],som=[],are=[],R=Math.sqrt(3)*5,cs={},ca={};
  const L=grand?[3,4,5,6,5,4,3]:[3,4,5,4,3];L.forEach((n,l)=>{for(let k=0;k<n;k++)hex.push({x:(k-(n-1)/2)*2*R,y:(l-(L.length-1)/2)*15,s:[],a:[]})});
  hex.forEach((h,i)=>{for(let k=0;k<6;k++){const t=(60*k-90)*Math.PI/180,x=h.x+10*Math.cos(t),y=h.y+10*Math.sin(t),q=Math.round(x*10)+','+Math.round(y*10);if(cs[q]==null){cs[q]=som.length;som.push({x,y,h:[],v:[],a:[]})}h.s.push(cs[q]);som[cs[q]].h.push(i)}
    for(let k=0;k<6;k++){const a=h.s[k],b=h.s[(k+1)%6],q=Math.min(a,b)+','+Math.max(a,b);if(ca[q]==null){ca[q]=are.length;are.push({a,b,h:[],x:(som[a].x+som[b].x)/2,y:(som[a].y+som[b].y)/2});som[a].v.push(b);som[b].v.push(a);som[a].a.push(ca[q]);som[b].a.push(ca[q])}are[ca[q]].h.push(i);h.a.push(ca[q])}});
  const cote=are.map((_,i)=>i).filter(i=>are[i].h.length===1).sort((p,q)=>Math.atan2(are[p].y,are[p].x)-Math.atan2(are[q].y,are[q].x));
  return{hex,som,are,ports:(grand?[0,3,7,10,14,17,21,24,28,31,35]:[0,3,7,10,13,17,20,23,27]).map(k=>cote[k])}};
const ILES=[geoIle(false),geoIle(true)],ileDe=n=>ILES[n>19?1:0];
const somme=t=>t.reduce((a,b)=>a+b,0),cartes5=t=>Array.isArray(t)&&t.length===5&&t.every(n=>Number.isInteger(n)&&n>=0);
const listeRes=t=>t.map((n,i)=>n?n+' '+RES[i].toLowerCase():'').filter(Boolean).join(', ');
/* Échange banque : d donné, r reçu, taux par ressource */
const banqueOk=(d,r,taux,main,stock)=>cartes5(d)&&cartes5(r)&&somme(r)>0&&d.every((n,i)=>n<=main[i]&&n%taux[i]===0&&!(n&&r[i])&&r[i]<=stock[i])&&d.reduce((s,n,i)=>s+n/taux[i],0)===somme(r);
const offreOk=(d,r,main)=>cartes5(d)&&cartes5(r)&&somme(d)>0&&somme(r)>0&&d.every((n,i)=>n<=main[i]&&!(n&&r[i]));
function validIle(v,x){if(!x||typeof x!=='object')return false;
  if(v.pose)return v.lieux.includes(x.s);
  if(v.jeter)return cartes5(x.r)&&somme(x.r)===v.jeter&&x.r.every((n,i)=>n<=v.main[i]);
  if(v.prendre)return cartes5(x.r)&&somme(x.r)===v.prendre&&x.r.every((n,i)=>n<=v.stock[i]);
  const p=v.peut;if(!p)return false;
  switch(x.a){case'des':return!!p.des;case'fin':return!!p.fin;case'route':case'village':case'ville':return!!p[x.a]?.includes(x.s);case'dev':return!!p.dev;
    case'banque':return!!p.taux&&banqueOk(x.d,x.r,p.taux,v.main,v.stock);case'offre':return!!p.offre&&offreOk(x.d,x.r,v.main);case'carte':return!!p.cartes?.includes(x.t)}return false}

async function ile(cfg){
  start('k',{});const ordre=shuffle(G.ids),nj=ordre.length,grand=nj>4,I=ILES[grand?1:0];
  /* Plateau : 6 et 8 jamais voisins */
  const type=shuffle((grand?[6,5,6,6,5,2]:[4,3,4,4,3,1]).flatMap((n,r)=>nCartes(n,()=>r))),voisin=(a,b)=>I.hex[a].s.filter(s=>I.hex[b].s.includes(s)).length===2;let num;
  do{const j=shuffle(grand?[2,2,12,12,...[3,4,5,6,8,9,10,11].flatMap(n=>[n,n,n])]:[2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12]);let k=0;num=type.map(t=>t===5?0:j[k++])}while(num.some((n,a)=>(n===6||n===8)&&num.some((m,b)=>b>a&&(m===6||m===8)&&voisin(a,b))));
  const ports=shuffle(grand?[0,1,2,2,3,4,5,5,5,5,5]:[0,1,2,3,4,5,5,5,5]);let bandit=type.indexOf(5),pile=shuffle([...nCartes(grand?20:14,()=>'garde'),...nCartes(5,()=>'point'),...['routes','recolte','monopole'].flatMap(t=>nCartes(grand?3:2,()=>t))]);
  const routes={},bat={},main={},dev={},gardes={},stock=nCartes(5,()=>grand?24:19),perso={},sec={};let plusPorts=null,evt=null,pileEvt=[],pileDes=[],remise=null;let tourN=0,des=null,plusRoute=null,plusArmee=null,log=[],lance=false,carteJouee=false,offres=0;
  for(const i of ordre){main[i]=[0,0,0,0,0];dev[i]=[];gardes[i]=0;sec[i]=0}
  const note=t=>{log.push(t);log=log.slice(-3)},rang=i=>ordre.indexOf(i),nb=(i,ville)=>Object.values(bat).filter(b=>b.j===i&&b.ville===ville).length,nbR=i=>Object.values(routes).filter(j=>j===i).length;
  const prend=(i,r,n)=>{const k=Math.min(n,stock[r]);main[i][r]+=k;stock[r]-=k;return k},rend=(i,t)=>t.forEach((n,r)=>{main[i][r]-=n;stock[r]+=n}),cout=(i,k)=>k==='route'&&(evt?.k==='travaux'||remise===i&&perso[i]==='batisseur')?[1,0,0,0,0]:k==='ville'&&perso[i]==='architecte'?[0,0,0,2,2]:k==='dev'&&perso[i]==='savant'?[0,0,1,0,1]:COUTS[k],paye=(i,c)=>cout(i,c).every((n,r)=>main[i][r]>=n);
  const visibles=i=>nb(i,false)+2*nb(i,true)+(plusRoute===i?2:0)+(plusArmee===i?2:0)+(plusPorts===i?2:0),total=i=>visibles(i)+dev[i].filter(c=>c.t==='point').length;
  const bloque=(s,i)=>bat[s]&&bat[s].j!==i;
  const lieuxRoute=i=>I.are.map((_,e)=>e).filter(e=>routes[e]==null&&[I.are[e].a,I.are[e].b].some(s=>bat[s]?.j===i||!bat[s]&&I.som[s].a.some(q=>routes[q]===i)));
  const lieuxVillage=(i,init)=>I.som.map((_,s)=>s).filter(s=>!bat[s]&&!I.som[s].v.some(t=>bat[t])&&(init||I.som[s].a.some(e=>routes[e]===i)));
  const longueur=i=>{const va=(s,u,deb)=>{if(!deb&&bloque(s,i))return 0;let m=0;for(const e of I.som[s].a)if(routes[e]===i&&!u.has(e)){u.add(e);m=Math.max(m,1+va(I.are[e].a===s?I.are[e].b:I.are[e].a,u,false));u.delete(e)}return m};let m=0;const pts=new Set();for(const e in routes)if(routes[e]===i){pts.add(I.are[e].a);pts.add(I.are[e].b)}for(const s of pts)m=Math.max(m,va(s,new Set(),true));return m};
  let long={};const majRoute=()=>{for(const i of ordre)long[i]=longueur(i);if(!cfg.route)return;const m=Math.max(...ordre.map(i=>long[i])),t=ordre.filter(i=>long[i]===m),av=plusRoute;plusRoute=m<5?null:t.includes(av)?av:t.length===1?t[0]:null;if(plusRoute!=null&&plusRoute!==av)note(N(plusRoute)+' a la plus longue route.')};
  majRoute();
  const nbPorts=i=>somme(I.ports.map(e=>{const b=[bat[I.are[e].a],bat[I.are[e].b]].find(b=>b?.j===i);return b?b.ville?2:1:0}));
  const majPorts=i=>{if(cfg.maitre&&plusPorts!==i&&nbPorts(i)>=3&&(plusPorts==null||nbPorts(i)>nbPorts(plusPorts))){plusPorts=i;note(N(i)+' devient maître des ports.')}};
  const taux=i=>{const t=nCartes(5,()=>evt?.k==='marche'?2:perso[i]==='marchand'?3:4);if(evt?.k!=='tempete')I.ports.forEach((e,k)=>{if([I.are[e].a,I.are[e].b].some(s=>bat[s]?.j===i)){if(ports[k]===5)t.forEach((n,r)=>t[r]=Math.min(n,3));else t[ports[k]]=2}});return t};
  const regles={points:cfg.points,gentil:cfg.gentil,equilibre:cfg.equilibre,coup:cfg.coup,evts:cfg.evts,persos:cfg.persos,route:cfg.route,armee:cfg.armee,maitre:cfg.maitre,entre:grand&&cfg.entre};
  let actif=ordre[0];
  const vue=i=>({kind:'ile',ile:{t:type,n:num,b:bandit,p:ports,r:Object.entries(routes).map(([e,j])=>[+e,rang(j)]),s:Object.entries(bat).map(([s,b])=>[+s,rang(b.j),b.ville])},
    joueurs:ordre.map((j,c)=>({nom:N(j),c,pts:visibles(j),n:somme(main[j]),dev:dev[j].length,gardes:gardes[j],long:long[j],route:plusRoute===j,armee:plusArmee===j,maitre:plusPorts===j,ports:cfg.maitre?nbPorts(j):0,perso:perso[j],tour:j===actif})),regles,evt,couts:main[i]?Object.fromEntries(Object.keys(COUTS).map(k=>[k,cout(i,k)])):COUTS,des,text:log.join(' '),
    main:main[i]?[...main[i]]:null,dev:dev[i]?.map(c=>c.t)||null,moi:rang(i),stock:[...stock]});
  const attente=i=>j=>({...vue(j),title:'Au tour de '+N(i)}),un=(i,v)=>tour(i,{...vue(i),...v},attente(i),log.join(' '));
  const pose=async(i,quoi,lieux,titre)=>{const x=await un(i,{pose:quoi,lieux,title:titre});return x?.s??lieux[0]};

  /* Choix de ressources, avec une réponse par défaut si le joueur est absent */
  const choisitRes=async(i,n,max,v)=>{const y=await un(i,{prendre:n,stock:[...max],...v});let r=y?.r;if(!r){r=[0,0,0,0,0];let z=n;max.forEach((s,q)=>{while(z&&r[q]<s){r[q]++;z--}})}return r};
  /* Personnages : le dernier à jouer choisit en premier */
  if(cfg.persos){const reste=shuffle(Object.keys(PERSOS));for(const i of [...ordre].reverse()){const x=await tour(i,{icon:'perso',title:'Choisis ton personnage',text:'Tu gardes son pouvoir toute la partie.',pick:{options:reste.map(k=>({v:k,label:PERSOS[k][0],sub:PERSOS[k][1]})),confirm:'Choisir'}},{icon:'perso',title:N(i)+' choisit son personnage',text:Object.keys(perso).map(j=>N(j)+' : '+PERSOS[perso[j]][0]).join('\n')});
    perso[i]=reste.includes(x)?x:reste[0];reste.splice(reste.indexOf(perso[i]),1)}}

  /* Installation : ordre, puis ordre inverse */
  for(const [k,i] of [...ordre,...[...ordre].reverse()].entries()){actif=i;
    const s=await pose(i,'village',lieuxVillage(i,true),(k<nj?'Premier':'Second')+' village');bat[s]={j:i,ville:false};
    const e=await pose(i,'route',I.som[s].a.filter(e=>routes[e]==null),'Et sa route');routes[e]=i;majRoute();
    if(k>=nj)for(const q of I.som[s].h)if(type[q]<5)prend(i,type[q],1)}

  for(const i of ordre)if(perso[i]==='pionnier'){actif=i;(await choisitRes(i,3,stock,{title:'Pionnier : prends 3 ressources'})).forEach((n,q)=>prend(i,q,n))}

  const voleur=async i=>{const abri=j=>cfg.gentil&&j!=null&&j!==i&&visibles(j)<=2,l=I.hex.map((_,k)=>k).filter(k=>k!==bandit&&!I.hex[k].s.some(s=>abri(bat[s]?.j)));
    if(!l.length)return note('Tout le monde est protégé : le bandit ne bouge pas.');
    const x=await un(i,{pose:'bandit',lieux:l,title:'Déplace le bandit',text:log.join(' ')+(ordre.some(abri)?' Les joueurs à 2 points sont protégés.':'')}),h=x?.s??l[0];bandit=h;
    const c=[...new Set(I.hex[h].s.map(s=>bat[s]?.j).filter(j=>j!=null&&j!==i&&somme(main[j])&&perso[j]!=='diplomate'))];if(!c.length)return note(N(i)+' déplace le bandit.');
    let q=c[0];if(c.length>1){const r=await un(i,{title:'Qui voler ?',choix:c.map(j=>({v:j,label:N(j),sub:plural(somme(main[j]),'carte')}))});q=c.includes(r)?r:c[0]}
    const r=rnd(main[q].flatMap((n,k)=>nCartes(n,()=>k)));main[q][r]--;main[i][r]++;note(N(i)+' vole une carte à '+N(q)+'.')};
  const lancer=async i=>{if(cfg.equilibre){if(pileDes.length<6)pileDes=shuffle(nCartes(36,()=>0).map((_,q)=>[1+q%6,1+(q/6|0)]));des=pileDes.pop()}else des=[1+(R()*6|0),1+(R()*6|0)];lance=true;const t=des[0]+des[1];log=[];
    if(t===7&&evt?.k==='calme')return note(N(i)+' fait 7, mais c’est l’accalmie : rien ne se passe.');
    if(t===7){note(N(i)+' fait 7.');const gros=ordre.filter(j=>somme(main[j])>7&&perso[j]!=='tresorier');
      if(gros.length){const v=j=>({...vue(j),title:'Défausse '+(somme(main[j])>>1)+' cartes',jeter:somme(main[j])>>1});let a={};
        if(S.mode==='multi')a=await ask(gros,v,j=>({...vue(j),title:'Le bandit attaque',text:'Les joueurs qui ont plus de 7 cartes en défaussent la moitié.'}));else for(const j of gros)a[j]=await tour(j,v(j),null,log.join(' '));
        for(const j of gros){let r=a[j]?.r;if(!r){r=[0,0,0,0,0];for(const k of shuffle(main[j].flatMap((n,k)=>nCartes(n,()=>k))).slice(0,somme(main[j])>>1))r[k]++}rend(j,r)}}
      return voleur(i)}
    const g={};for(const j of ordre)g[j]=[0,0,0,0,0];
    num.forEach((n,h)=>{const e=evt?.r===type[h]?evt.k:'';if(n===t&&h!==bandit&&e!=='secheresse')for(const s of I.hex[h].s)if(bat[s])g[bat[s].j][type[h]]+=(bat[s].ville?2:1)+(e==='recolte'?1:0)});
    for(let r=0;r<5;r++){const q=ordre.filter(j=>g[j][r]),b=somme(q.map(j=>g[j][r]));if(b>stock[r]&&q.length>1)q.forEach(j=>g[j][r]=0);else q.forEach(j=>g[j][r]=prend(j,r,g[j][r]))}
    if(perso[i]==='fermier'&&somme(g[i])){const r=g[i].indexOf(Math.max(...g[i]));g[i][r]+=prend(i,r,1)}
    for(const j of ordre)sec[j]=somme(g[j])?0:sec[j]+1;
    const l=ordre.filter(j=>somme(g[j])).map(j=>N(j)+' : '+listeRes(g[j]));note(N(i)+' fait '+t+'. '+(l.length?l.join(' ; ')+'.':'Personne ne récolte.'))};

  const chantier=i=>({route:paye(i,'route')&&nbR(i)<15?lieuxRoute(i):[],village:paye(i,'village')&&nb(i,false)<5?lieuxVillage(i):[],ville:paye(i,'ville')&&nb(i,true)<4?Object.keys(bat).map(Number).filter(s=>bat[s].j===i&&!bat[s].ville):[],dev:paye(i,'dev')&&pile.length>0});
  const reste=i=>({route:15-nbR(i),village:5-nb(i,false),ville:4-nb(i,true),dev:pile.length});
  const batir=(i,x)=>{rend(i,cout(i,x.a));
    if(x.a==='route'){if(remise===i)remise=null;routes[x.s]=i;note(N(i)+' construit une route.');majRoute()}
    else if(x.a==='village'){bat[x.s]={j:i,ville:false};note(N(i)+' fonde un village.');majRoute();majPorts(i)}
    else if(x.a==='ville'){bat[x.s].ville=true;note(N(i)+' bâtit une ville.');majPorts(i)}
    else{dev[i].push({t:pile.pop(),n:tourN});note(N(i)+' achète une carte.')}};
  /* Un événement un tour de table sur deux, le même pour tous */
  const meteo=()=>{evt=null;if((tourN/nj)%2===0)return;if(!pileEvt.length)pileEvt=shuffle(Object.keys(EVTS));evt={k:pileEvt.pop(),r:R()*5|0};log=[];note(EVTS[evt.k][0]+' : '+evtTxt(evt));
    if(evt.k==='cadeau')for(const j of ordre){const q=stock.flatMap((n,r)=>n?[r]:[]);if(q.length)prend(j,rnd(q),1)}};

  for(let k=0;;k=(k+1)%nj){const i=actif=ordre[k];if(cfg.evts&&k===0)meteo();tourN++;lance=carteJouee=false;offres=0;remise=i;
    if(cfg.coup&&sec[i]>=4&&somme(stock)){const r=await choisitRes(i,1,stock,{title:'Coup de pouce',text:sec[i]+' lancers de suite sans récolter : prends une ressource.'});r.forEach((n,q)=>prend(i,q,n));sec[i]=0;note('Coup de pouce pour '+N(i)+' : '+listeRes(r)+'.')}
    const gagne=()=>total(i)>=cfg.points;
    while(!gagne()){
      const cartes=carteJouee?[]:[...new Set(dev[i].filter(c=>c.t!=='point'&&c.n<tourN).map(c=>c.t))].filter(t=>lance||t==='garde');
      const peut=lance?{fin:true,...chantier(i),taux:taux(i),offre:nj>1&&offres<6&&somme(main[i])>0,cartes}:{des:true,cartes};
      const x=await un(i,{title:lance?'À toi de construire':'À toi de jouer',peut,reste:reste(i)})||(lance?{a:'fin'}:{a:'des'});
      if(x.a==='fin')break;
      if(x.a==='des'){await lancer(i);continue}
      if(COUTS[x.a])batir(i,x);
      else if(x.a==='banque'){rend(i,x.d);x.r.forEach((n,r)=>prend(i,r,n));note(N(i)+' échange '+listeRes(x.d)+' contre '+listeRes(x.r)+'.')}
      else if(x.a==='offre'){offres++;const a0=(j,r)=>r.every((n,q)=>main[j][q]>=n),dit=o=>listeRes(o.d)+' contre '+listeRes(o.r),txt=N(i)+' donne '+dit(x)+'.';let q=null;
        if(S.mode==='solo'){const pr=ordre.filter(j=>j!==i&&a0(j,x.r));if(!pr.length)note('Personne ne peut accepter cet échange.');
          else{const j=await un(i,{title:'Qui accepte ?',text:txt+' Négociez à voix haute.',choix:pr.map(j=>({v:j,label:N(j)})),non:'Personne'});if(pr.includes(j))q={j,...x};else note('Échange refusé.')}}
        else{const autres=ordre.filter(j=>j!==i&&somme(main[j])),a=await ask(autres,j=>({...vue(j),title:'Échange proposé',text:txt+(a0(j,x.r)?'':' Tu n’as pas ce qu’il faut, mais tu peux proposer autre chose.'),recue:{d:x.d,r:x.r},contre:true,choix:a0(j,x.r)?[{v:'oui',label:'Accepter'}]:[],non:'Refuser'}),j=>({...vue(j),title:'Échange proposé',text:txt}),{limite:45});
          const rep=autres.filter(j=>a[j]).map(j=>a[j]==='oui'?{j,d:x.d,r:x.r,oui:true}:{j,d:a[j].d,r:a[j].r}),ok=rep.filter(o=>a0(i,o.d)&&a0(o.j,o.r));
          for(const o of rep)if(!ok.includes(o))note(N(i)+' ne peut pas payer la contre-offre de '+N(o.j)+'.');
          if(ok.length===1&&ok[0].oui)q=ok[0];
          else if(ok.length){const n=await un(i,{title:'Leurs réponses',text:'Tu proposais '+dit(x)+'.',choix:ok.map((o,n)=>({v:n,label:o.oui?N(o.j)+' accepte':N(o.j)+' propose',sub:o.oui?null:'Tu donnes '+listeRes(o.d)+', tu reçois '+listeRes(o.r)})),non:'Ne rien échanger'});q=ok[n]||null;if(!q)note('Pas d’échange.')}
          else if(!rep.length)note('Échange refusé.')}
        if(q){q.d.forEach((n,r)=>{main[i][r]-=n;main[q.j][r]+=n});q.r.forEach((n,r)=>{main[q.j][r]-=n;main[i][r]+=n});note(N(i)+' échange '+dit(q)+' avec '+N(q.j)+'.')}}
      else if(x.a==='carte'){carteJouee=true;dev[i].splice(dev[i].findIndex(c=>c.t===x.t&&c.n<tourN),1);note(N(i)+' joue « '+DEV[x.t][0]+' ».');
        if(x.t==='garde'){gardes[i]++;if(cfg.armee&&gardes[i]>=3&&plusArmee!==i&&(plusArmee==null||gardes[i]>gardes[plusArmee])){plusArmee=i;note(N(i)+' a la plus grande armée.')}await voleur(i)}
        else if(x.t==='routes'){for(let n=0;n<2;n++){const l=nbR(i)<15?lieuxRoute(i):[];if(!l.length)break;routes[await pose(i,'route',l,'Route gratuite '+(n+1)+' sur 2')]=i;majRoute()}}
        else{const m=x.t==='monopole',dispo=somme(stock),n=m?1:Math.min(2,dispo);if(n){const r=await choisitRes(i,n,m?[1,1,1,1,1]:stock,{title:m?'Quelle ressource ?':'Prends '+plural(n,'ressource')});
          if(m){const q=r.indexOf(1);let g=0;for(const j of ordre)if(j!==i){g+=main[j][q];main[j][q]=0}main[i][q]+=g;note('Il récupère '+g+' '+RES[q].toLowerCase()+'.')}else r.forEach((n,q)=>prend(i,q,n))}}}}
    if(gagne()){addScores('k',[i],()=>1);const l=[...ordre].sort((a,b)=>total(b)-total(a));
      return finish('k',cfg,{title:N(i)+' gagne',text:'L’île est à lui, en '+plural(Math.ceil(tourN/nj),'tour')+'.',list:l.map(j=>({label:N(j),sub:[perso[j]&&PERSOS[perso[j]][0],plural(nb(j,false),'village'),plural(nb(j,true),'ville'),plusRoute===j&&'plus longue route',plusArmee===j&&'plus grande armée',plusPorts===j&&'maître des ports',total(j)-visibles(j)>0&&plural(total(j)-visibles(j),'carte')+' Point'].filter(Boolean).join(', '),right:plural(total(j),'point')}))})}
    /* À 5 ou 6 : les autres peuvent construire avant le tour suivant */
    if(grand&&cfg.entre){remise=null;for(let n=1;n<nj;n++){const j=actif=ordre[(k+n)%nj];for(;;){const c=chantier(j);if(!c.route.length&&!c.village.length&&!c.ville.length&&!c.dev)break;
      const x=await un(j,{title:'Construire entre les tours',special:true,peut:{...c,fin:true,taux:null,offre:false,cartes:[]},reste:reste(j)});if(!x||!COUTS[x.a])break;batir(j,x)}}}
    G.tenu=null}}
