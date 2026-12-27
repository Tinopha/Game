/* Nouvelle Île : récolter, construire, échanger. Géométrie partagée par l'hôte et les invités. */
const RES=['Bois','Argile','Laine','Blé','Minerai'],RI=['bois','argile','laine','ble','minerai'];
const COUTS={route:[1,1,0,0,0],village:[1,1,1,1,0],ville:[0,0,0,2,3],dev:[0,0,1,1,1]};
const DEV={garde:['Garde','Déplace le bandit et vole une carte.'],point:['Point','Vaut 1 point. Reste cachée jusqu’à la victoire.'],routes:['Chantier','Pose 2 routes gratuites.'],recolte:['Récolte','Prends 2 ressources de ton choix.'],monopole:['Monopole','Choisis une ressource : les autres te donnent toutes les leurs.']};
const ILE=(()=>{const hex=[],som=[],are=[],R=Math.sqrt(3)*5,cs={},ca={};
  [3,4,5,4,3].forEach((n,l)=>{for(let k=0;k<n;k++)hex.push({x:(k-(n-1)/2)*2*R,y:(l-2)*15,s:[],a:[]})});
  hex.forEach((h,i)=>{for(let k=0;k<6;k++){const t=(60*k-90)*Math.PI/180,x=h.x+10*Math.cos(t),y=h.y+10*Math.sin(t),q=Math.round(x*10)+','+Math.round(y*10);if(cs[q]==null){cs[q]=som.length;som.push({x,y,h:[],v:[],a:[]})}h.s.push(cs[q]);som[cs[q]].h.push(i)}
    for(let k=0;k<6;k++){const a=h.s[k],b=h.s[(k+1)%6],q=Math.min(a,b)+','+Math.max(a,b);if(ca[q]==null){ca[q]=are.length;are.push({a,b,h:[],x:(som[a].x+som[b].x)/2,y:(som[a].y+som[b].y)/2});som[a].v.push(b);som[b].v.push(a);som[a].a.push(ca[q]);som[b].a.push(ca[q])}are[ca[q]].h.push(i);h.a.push(ca[q])}});
  const cote=are.map((_,i)=>i).filter(i=>are[i].h.length===1).sort((p,q)=>Math.atan2(are[p].y,are[p].x)-Math.atan2(are[q].y,are[q].x));
  return{hex,som,are,ports:[0,3,7,10,13,17,20,23,27].map(k=>cote[k])}})();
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
  start('k',{});const ordre=shuffle(G.ids),nj=ordre.length,I=ILE;
  /* Plateau : 6 et 8 jamais voisins */
  const type=shuffle([0,0,0,0,1,1,1,2,2,2,2,3,3,3,3,4,4,4,5]),voisin=(a,b)=>I.hex[a].s.filter(s=>I.hex[b].s.includes(s)).length===2;let num;
  do{const j=shuffle([2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12]);let k=0;num=type.map(t=>t===5?0:j[k++])}while(num.some((n,a)=>(n===6||n===8)&&num.some((m,b)=>b>a&&(m===6||m===8)&&voisin(a,b))));
  const ports=shuffle([0,1,2,3,4,5,5,5,5]);let bandit=type.indexOf(5),pile=shuffle([...nCartes(14,()=>'garde'),...nCartes(5,()=>'point'),...nCartes(2,()=>'routes'),...nCartes(2,()=>'recolte'),...nCartes(2,()=>'monopole')]);
  const routes={},bat={},main={},dev={},gardes={},stock=[19,19,19,19,19];let tourN=0,des=null,plusRoute=null,plusArmee=null,log=[],lance=false,carteJouee=false,offres=0;
  for(const i of ordre){main[i]=[0,0,0,0,0];dev[i]=[];gardes[i]=0}
  const note=t=>{log.push(t);log=log.slice(-3)},rang=i=>ordre.indexOf(i),nb=(i,ville)=>Object.values(bat).filter(b=>b.j===i&&b.ville===ville).length,nbR=i=>Object.values(routes).filter(j=>j===i).length;
  const prend=(i,r,n)=>{const k=Math.min(n,stock[r]);main[i][r]+=k;stock[r]-=k;return k},rend=(i,t)=>t.forEach((n,r)=>{main[i][r]-=n;stock[r]+=n}),paye=(i,c)=>COUTS[c].every((n,r)=>main[i][r]>=n);
  const visibles=i=>nb(i,false)+2*nb(i,true)+(plusRoute===i?2:0)+(plusArmee===i?2:0),total=i=>visibles(i)+dev[i].filter(c=>c.t==='point').length;
  const bloque=(s,i)=>bat[s]&&bat[s].j!==i;
  const lieuxRoute=i=>I.are.map((_,e)=>e).filter(e=>routes[e]==null&&[I.are[e].a,I.are[e].b].some(s=>bat[s]?.j===i||!bat[s]&&I.som[s].a.some(q=>routes[q]===i)));
  const lieuxVillage=(i,init)=>I.som.map((_,s)=>s).filter(s=>!bat[s]&&!I.som[s].v.some(t=>bat[t])&&(init||I.som[s].a.some(e=>routes[e]===i)));
  const longueur=i=>{const va=(s,u,deb)=>{if(!deb&&bloque(s,i))return 0;let m=0;for(const e of I.som[s].a)if(routes[e]===i&&!u.has(e)){u.add(e);m=Math.max(m,1+va(I.are[e].a===s?I.are[e].b:I.are[e].a,u,false));u.delete(e)}return m};let m=0;const pts=new Set();for(const e in routes)if(routes[e]===i){pts.add(I.are[e].a);pts.add(I.are[e].b)}for(const s of pts)m=Math.max(m,va(s,new Set(),true));return m};
  let long={};const majRoute=()=>{for(const i of ordre)long[i]=longueur(i);const m=Math.max(...ordre.map(i=>long[i])),t=ordre.filter(i=>long[i]===m),av=plusRoute;plusRoute=m<5?null:t.includes(av)?av:t.length===1?t[0]:null;if(plusRoute!=null&&plusRoute!==av)note(N(plusRoute)+' a la plus longue route.')};
  majRoute();
  const taux=i=>{const t=[4,4,4,4,4];I.ports.forEach((e,k)=>{if([I.are[e].a,I.are[e].b].some(s=>bat[s]?.j===i)){if(ports[k]===5)t.forEach((n,r)=>t[r]=Math.min(n,3));else t[ports[k]]=2}});return t};
  let actif=ordre[0];
  const vue=i=>({kind:'ile',ile:{t:type,n:num,b:bandit,p:ports,r:Object.entries(routes).map(([e,j])=>[+e,rang(j)]),s:Object.entries(bat).map(([s,b])=>[+s,rang(b.j),b.ville])},
    joueurs:ordre.map((j,c)=>({nom:N(j),c,pts:visibles(j),n:somme(main[j]),dev:dev[j].length,gardes:gardes[j],long:long[j],route:plusRoute===j,armee:plusArmee===j,tour:j===actif})),but:cfg.points,des,text:log.join(' '),
    main:main[i]?[...main[i]]:null,dev:dev[i]?.map(c=>c.t)||null,moi:rang(i),stock:[...stock]});
  const attente=i=>j=>({...vue(j),title:'Au tour de '+N(i)}),un=(i,v)=>tour(i,{...vue(i),...v},attente(i),log.join(' '));
  const pose=async(i,quoi,lieux,titre)=>{const x=await un(i,{pose:quoi,lieux,title:titre});return x?.s??lieux[0]};

  /* Installation : ordre, puis ordre inverse */
  for(const [k,i] of [...ordre,...[...ordre].reverse()].entries()){actif=i;
    const s=await pose(i,'village',lieuxVillage(i,true),(k<nj?'Premier':'Second')+' village');bat[s]={j:i,ville:false};
    const e=await pose(i,'route',I.som[s].a.filter(e=>routes[e]==null),'Et sa route');routes[e]=i;majRoute();
    if(k>=nj)for(const q of I.som[s].h)if(type[q]<5)prend(i,type[q],1)}

  const voleur=async i=>{const h=await pose(i,'bandit',I.hex.map((_,k)=>k).filter(k=>k!==bandit),'Déplace le bandit');bandit=h;
    const c=[...new Set(I.hex[h].s.map(s=>bat[s]?.j).filter(j=>j!=null&&j!==i&&somme(main[j])))];if(!c.length)return note(N(i)+' déplace le bandit.');
    let q=c[0];if(c.length>1){const r=await un(i,{title:'Qui voler ?',choix:c.map(j=>({v:j,label:N(j),sub:plural(somme(main[j]),'carte')}))});q=c.includes(r)?r:c[0]}
    const r=rnd(main[q].flatMap((n,k)=>nCartes(n,()=>k)));main[q][r]--;main[i][r]++;note(N(i)+' vole une carte à '+N(q)+'.')};
  const lancer=async i=>{des=[1+(R()*6|0),1+(R()*6|0)];lance=true;const t=des[0]+des[1];log=[];
    if(t===7){note(N(i)+' fait 7.');const gros=ordre.filter(j=>somme(main[j])>7);
      if(gros.length){const v=j=>({...vue(j),title:'Défausse '+(somme(main[j])>>1)+' cartes',jeter:somme(main[j])>>1});let a={};
        if(S.mode==='multi')a=await ask(gros,v,j=>({...vue(j),title:'Le bandit attaque',text:'Les joueurs qui ont plus de 7 cartes en défaussent la moitié.'}));else for(const j of gros)a[j]=await tour(j,v(j),null,log.join(' '));
        for(const j of gros){let r=a[j]?.r;if(!r){r=[0,0,0,0,0];for(const k of shuffle(main[j].flatMap((n,k)=>nCartes(n,()=>k))).slice(0,somme(main[j])>>1))r[k]++}rend(j,r)}}
      return voleur(i)}
    const g={};for(const j of ordre)g[j]=[0,0,0,0,0];
    num.forEach((n,h)=>{if(n===t&&h!==bandit)for(const s of I.hex[h].s)if(bat[s])g[bat[s].j][type[h]]+=bat[s].ville?2:1});
    for(let r=0;r<5;r++){const q=ordre.filter(j=>g[j][r]),b=somme(q.map(j=>g[j][r]));if(b>stock[r]&&q.length>1)q.forEach(j=>g[j][r]=0);else q.forEach(j=>g[j][r]=prend(j,r,g[j][r]))}
    const l=ordre.filter(j=>somme(g[j])).map(j=>N(j)+' : '+listeRes(g[j]));note(N(i)+' fait '+t+'. '+(l.length?l.join(' ; ')+'.':'Personne ne récolte.'))};

  for(let k=0;;k=(k+1)%nj){const i=actif=ordre[k];tourN++;lance=carteJouee=false;offres=0;
    const gagne=()=>total(i)>=cfg.points;
    while(!gagne()){
      const cartes=carteJouee?[]:[...new Set(dev[i].filter(c=>c.t!=='point'&&c.n<tourN).map(c=>c.t))].filter(t=>lance||t==='garde');
      const peut=lance?{fin:true,route:paye(i,'route')&&nbR(i)<15?lieuxRoute(i):[],village:paye(i,'village')&&nb(i,false)<5?lieuxVillage(i):[],ville:paye(i,'ville')&&nb(i,true)<4?Object.keys(bat).map(Number).filter(s=>bat[s].j===i&&!bat[s].ville):[],dev:paye(i,'dev')&&pile.length>0,taux:taux(i),offre:nj>1&&offres<6&&somme(main[i])>0,cartes}:{des:true,cartes};
      const x=await un(i,{title:lance?'À toi de construire':'À toi de jouer',peut,reste:{route:15-nbR(i),village:5-nb(i,false),ville:4-nb(i,true),dev:pile.length}})||(lance?{a:'fin'}:{a:'des'});
      if(x.a==='fin')break;
      if(x.a==='des'){await lancer(i);continue}
      if(x.a==='route'){rend(i,COUTS.route);routes[x.s]=i;note(N(i)+' construit une route.');majRoute()}
      else if(x.a==='village'){rend(i,COUTS.village);bat[x.s]={j:i,ville:false};note(N(i)+' fonde un village.');majRoute()}
      else if(x.a==='ville'){rend(i,COUTS.ville);bat[x.s].ville=true;note(N(i)+' bâtit une ville.')}
      else if(x.a==='dev'){rend(i,COUTS.dev);dev[i].push({t:pile.pop(),n:tourN});note(N(i)+' achète une carte.')}
      else if(x.a==='banque'){rend(i,x.d);x.r.forEach((n,r)=>prend(i,r,n));note(N(i)+' échange '+listeRes(x.d)+' contre '+listeRes(x.r)+'.')}
      else if(x.a==='offre'){offres++;const pr=ordre.filter(j=>j!==i&&x.r.every((n,r)=>main[j][r]>=n)),txt=N(i)+' donne '+listeRes(x.d)+' contre '+listeRes(x.r)+'.';let q=null;
        if(!pr.length)note('Personne ne peut accepter cet échange.');
        else if(S.mode==='solo'){q=await un(i,{title:'Qui accepte ?',text:txt,choix:pr.map(j=>({v:j,label:N(j)})),non:'Personne'})}
        else{const a=await ask(pr,j=>({...vue(j),title:'Échange proposé',text:txt,choix:[{v:'oui',label:'Accepter'}],non:'Refuser'}),j=>({...vue(j),title:'Échange proposé',text:txt}),{limite:30}),oui=pr.filter(j=>a[j]==='oui');
          if(oui.length===1)q=oui[0];else if(oui.length)q=await un(i,{title:'Avec qui échanger ?',text:txt,choix:oui.map(j=>({v:j,label:N(j)})),non:'Annuler'})}
        if(q!=null&&pr.includes(q)){x.d.forEach((n,r)=>{main[i][r]-=n;main[q][r]+=n});x.r.forEach((n,r)=>{main[q][r]-=n;main[i][r]+=n});note(N(i)+' échange avec '+N(q)+'.')}else if(pr.length)note('Échange refusé.')}
      else if(x.a==='carte'){carteJouee=true;dev[i].splice(dev[i].findIndex(c=>c.t===x.t&&c.n<tourN),1);note(N(i)+' joue « '+DEV[x.t][0]+' ».');
        if(x.t==='garde'){gardes[i]++;if(gardes[i]>=3&&plusArmee!==i&&(plusArmee==null||gardes[i]>gardes[plusArmee])){plusArmee=i;note(N(i)+' a la plus grande armée.')}await voleur(i)}
        else if(x.t==='routes'){for(let n=0;n<2;n++){const l=nbR(i)<15?lieuxRoute(i):[];if(!l.length)break;routes[await pose(i,'route',l,'Route gratuite '+(n+1)+' sur 2')]=i;majRoute()}}
        else{const m=x.t==='monopole',dispo=somme(stock),n=m?1:Math.min(2,dispo);if(n){const y=await un(i,{title:m?'Quelle ressource ?':'Prends '+plural(n,'ressource'),prendre:n,stock:m?[1,1,1,1,1]:[...stock]});let r=y?.r;if(!r){r=[0,0,0,0,0];let z=n;stock.forEach((s,q)=>{while(z&&r[q]<(m?1:s)){r[q]++;z--}})}
          if(m){const q=r.indexOf(1);let g=0;for(const j of ordre)if(j!==i){g+=main[j][q];main[j][q]=0}main[i][q]+=g;note('Il récupère '+g+' '+RES[q].toLowerCase()+'.')}else r.forEach((n,q)=>prend(i,q,n))}}}}
    if(gagne()){addScores('k',[i],()=>1);const l=[...ordre].sort((a,b)=>total(b)-total(a));
      return finish('k',cfg,{title:N(i)+' gagne',text:'L’île est à lui, en '+plural(Math.ceil(tourN/nj),'tour')+'.',list:l.map(j=>({label:N(j),sub:[plural(nb(j,false),'village'),plural(nb(j,true),'ville'),plusRoute===j&&'plus longue route',plusArmee===j&&'plus grande armée',total(j)-visibles(j)>0&&plural(total(j)-visibles(j),'carte')+' Point'].filter(Boolean).join(', '),right:plural(total(j),'point')}))})}
    G.tenu=null}}
