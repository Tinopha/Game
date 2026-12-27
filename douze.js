/* Douze : garder le plus petit total avec 12 cartes cachées */
const moins=n=>String(n).replace('-','−');
const COLS=[0,1,2,3].map(c=>[c,c+4,c+8]);
async function douze(cfg){
  start('d',{});const pts=G.pts=Object.fromEntries(G.ids.map(i=>[i,0]));let premier=null;
  const tri=(gain)=>[...G.ids].sort((a,b)=>pts[a]-pts[b]).map(i=>({label:N(i),sub:gain[i].txt,right:plural(pts[i],'point')}));
  for(let m=1;;m++){
    const r=await mancheDouze(premier,m);premier=r.fin;const gain={};
    for(const i of G.ids){pts[i]+=r.pts[i];gain[i]={txt:(r.pts[i]>0?'+':'')+r.pts[i]+(r.double===i?', score doublé':'')+(r.fin===i?', a terminé':'')}}
    if(cfg.fin&&Math.max(...Object.values(pts))<cfg.fin){await show({icon:'trophee',title:'Manche '+m,text:'La partie s’arrête quand un joueur atteint '+cfg.fin+' points. Le plus petit total gagne.',list:tri(gain),actions:[{v:1,label:'Manche suivante'}]});continue}
    const mn=Math.min(...Object.values(pts)),w=G.ids.filter(i=>pts[i]===mn);addScores('d',w,()=>1);
    return finish('d',cfg,{title:w.length>1?'Égalité':N(w[0])+' gagne',text:'Le plus petit total l’emporte.',list:tri(gain)})}}
async function mancheDouze(premier,m){
  let pioche=shuffle([...nCartes(5,()=>-2),...nCartes(10,()=>-1),...nCartes(15,()=>0),...Array.from({length:12},(_,k)=>nCartes(10,()=>k+1)).flat()]);const ordre=G.ids,jeu={};let log=[];const note=t=>{log.push(t);log=log.slice(-2)};
  for(const i of ordre){jeu[i]=pioche.splice(-12).map(v=>({v,on:false}));for(const k of shuffle(jeu[i].map((_,k)=>k)).slice(0,2))jeu[i][k].on=true}
  const def=[pioche.pop()],vu=i=>jeu[i].reduce((s,c)=>s+(c?.on?c.v:0),0),cache=i=>jeu[i].some(c=>c&&!c.on);
  const colonnes=i=>{for(const c of COLS){const x=c.map(k=>jeu[i][k]);if(x.every(q=>q?.on)&&x[0].v===x[1].v&&x[1].v===x[2].v){def.push(...x.map(q=>q.v));c.forEach(k=>jeu[i][k]=null);note(N(i)+' élimine une colonne de '+moins(x[0].v)+'.')}}};
  let i=premier;if(i==null){const mx=Math.max(...ordre.map(vu));i=ordre.find(j=>vu(j)===mx);note(N(i)+' a le plus gros total et commence.')}
  let fin=null;const apres=j=>ordre[(ordre.indexOf(j)+1)%ordre.length];
  const plateaux=(moi,t)=>[moi,...ordre.filter(j=>j!==moi)].map(j=>({nom:N(j),tour:j===t,total:vu(j),cartes:jeu[j].map(c=>c&&{v:c.on?c.v:null})}));
  for(;i!==fin;i=apres(i)){
    const dernier=fin!=null?'Dernier tour. ':'',attente=j=>({title:'Au tour de '+N(i),text:dernier+log.join(' '),plateaux:plateaux(ordre.includes(j)?j:i,i),tas:def.at(-1)});
    const un=async v=>S.mode==='solo'?show(v):(await ask([i],()=>v,attente))[i]??null;const titre=S.mode==='solo'?'À '+N(i)+' de jouer':'À toi de jouer';
    const a=await un({title:titre,text:dernier+log.join(' '),plateaux:plateaux(i,i),tas:def.at(-1),actions:[{v:'p',label:'Piocher une carte'},{v:'d',label:'Prendre le '+moins(def.at(-1)),cls:'alt'}]});
    if(!pioche.length){const t=def.pop();pioche=shuffle(def.splice(0));def.push(t)}
    const pris=a==='d',carte=pris?def.pop():pioche.pop();
    let b=await un({title:'Tu as '+(pris?'pris':'pioché')+' un '+moins(carte),text:pris?'Choisis la carte à remplacer.':'Remplace une carte, ou défausse-le et retourne une carte cachée.',plateaux:plateaux(i,i),tenue:carte,tas:def.at(-1)??null,place:{libre:!pris}});
    if(!b){const k=jeu[i].findIndex(c=>c&&!c.on);b={i:k,m:pris?'e':'r'}}
    const c=jeu[i][b.i];
    if(b.m==='r'){def.push(carte);c.on=true;note(N(i)+' défausse '+moins(carte)+' et découvre un '+moins(c.v)+'.')}
    else{def.push(c.v);jeu[i][b.i]={v:carte,on:true};note(N(i)+' pose un '+moins(carte)+' à la place d’un '+moins(c.v)+'.')}
    colonnes(i);
    if(fin==null&&!cache(i)){fin=i;note(N(i)+' a tout découvert !')}}
  for(const j of ordre){jeu[j].forEach(c=>{if(c)c.on=true});colonnes(j)}
  const p=Object.fromEntries(ordre.map(j=>[j,vu(j)]));let double=null;
  if(p[fin]>0&&ordre.some(j=>j!==fin&&p[j]<=p[fin])){double=fin;p[fin]*=2}
  await show({title:'Manche terminée',text:N(fin)+' a tout découvert en premier.'+(double!=null?' Il n’a pas le plus petit total : son score est doublé.':''),plateaux:plateaux(fin,null),actions:[{v:1,label:'Voir les points'}]});
  return{pts:p,fin,double}}
