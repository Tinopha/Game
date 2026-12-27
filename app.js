const WORDS=[["Chat","Chien"],["Pizza","Quiche"],["Plage","Piscine"],["Guitare","Violon"],["Café","Thé"],["Vélo","Trottinette"],["Cinéma","Théâtre"],["Pomme","Poire"],["Avion","Hélicoptère"],["Netflix","YouTube"],["Croissant","Pain au chocolat"],["Football","Rugby"],["Mer","Lac"],["Sorcière","Fée"],["Stylo","Crayon"],["Burger","Kebab"],["Ski","Snowboard"],["Lion","Tigre"],["Train","Métro"],["Noël","Anniversaire"],["Crêpe","Gaufre"],["Snapchat","Instagram"],["Montre","Réveil"],["Canapé","Fauteuil"],["Vampire","Zombie"],["Piano","Synthé"],["Dentiste","Médecin"],["Camping","Hôtel"],["Glace","Sorbet"],["Requin","Dauphin"]];
const $=document.getElementById('app');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const rnd=a=>a[Math.random()*a.length|0];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function el(tag,text,props){const e=document.createElement(tag);if(text!=null)e.textContent=text;Object.assign(e,props||{});return e}
function screen(title,text,btns=[],extra=[]){$.replaceChildren(el('h1',title),el('p',text||''),...extra,...btns.map(([l,f,alt])=>el('button',l,{onclick:f,className:alt?'alt':''})));scrollTo(0,0)}

let mode,players=[],conns={},step,answers,game,scores=load('scores',{}),code,hostConn,myPid;
const P=id=>players.find(p=>p.id===id), N=id=>P(id).name;
const alive=()=>game.ids.filter(i=>!game.dead.has(i));
const opts=ids=>ids.map(i=>({v:i,label:N(i)}));

/* ---------- moteur : étapes publiques ou privées ---------- */
function pub(title,text,choices,done){step={pub:true,title,text,choices,done};
  screen(title,text,choices.map(c=>[c.label,()=>done(c.v)]));
  if(mode==='multi')for(const id in conns)send(id,{title,text:text+"\n\n(L'hôte fait avancer la partie)"})}
function priv(ids,view,done){step={ids,view,done};answers={};
  if(mode==='solo')return passer(0);
  players.forEach(p=>deliver(p.id))}
function passer(n){const id=step.ids[n];if(id===undefined)return step.done(answers);
  screen('📱 '+N(id),'Passe le téléphone à '+N(id)+'. Les autres ne regardent pas !',[["C'est moi, afficher",()=>show(step.view(id),v=>{answers[id]=v;passer(n+1)})]])}
function show(v,answer){
  const choices=v.choices||[{v:'ok',label:'OK, cacher'}];
  screen(v.title,v.text,choices.map(c=>[c.label,()=>{const info=v.reveal?.[c.v];
    info?screen('🔮 Résultat',info,[['OK, cacher',()=>answer(c.v)]]):answer(c.v)}]))}
const waiting={title:'⏳',text:'En attente des autres joueurs…'};
function deliver(id){
  if(step.pub)return send(id,{title:step.title,text:step.text});
  const todo=step.ids.includes(id)&&!(id in answers);
  const msg=todo?{...step.view(id),act:true,n:step.n=step.n||Math.random()}:waiting;
  if(id===0){todo?show(msg,v=>receive(0,v,step)):screen(msg.title,msg.text,[['Passer les absents',skip,true]])}
  else send(id,msg)}
function receive(id,v,s){if(s!==step||step.pub||!step.ids.includes(id)||id in answers)return;
  answers[id]=v;if(step.ids.every(i=>i in answers))step.done(answers);else deliver(id)}
function skip(){if(confirm('Continuer sans les joueurs qui n’ont pas répondu ?'))step.done(answers)}
function send(id,msg){conns[id]?.send(msg)}
function tally(votes){const c={};votes.filter(v=>typeof v==='number').forEach(v=>c[v]=(c[v]||0)+1);
  const max=Math.max(0,...Object.values(c));return Object.keys(c).filter(k=>c[k]===max).map(Number)}
/* vote : à voix haute en solo, secret sur chaque téléphone en multi */
function vote(title,text,done){const ids=alive();
  if(mode==='solo')return pub(title,text+'\nVotez à voix haute puis touchez la personne éliminée.',[...opts(ids),{v:null,label:'Égalité : personne'}],done);
  pub(title,text,[{v:0,label:'Ouvrir le vote'}],()=>priv(ids,id=>({title:'🗳️ Vote',text:'Qui élimines-tu ?',choices:opts(ids.filter(i=>i!==id))}),a=>{const t=tally(Object.values(a));done(t.length===1?t[0]:null)}))}

/* ---------- Undercover ---------- */
function undercover(nU,nW){
  const ids=players.map(p=>p.id),pair=shuffle(rnd(WORDS)),mix=shuffle(ids),role={};
  ids.forEach(i=>role[i]='Civil');mix.slice(0,nU).forEach(i=>role[i]='Undercover');mix.slice(nU,nU+nW).forEach(i=>role[i]='Mr White');
  game={ids,dead:new Set(),role,civil:pair[0],under:pair[1]};
  priv(ids,i=>({title:N(i),text:role[i]==='Mr White'?'Tu es Mr White : tu n’as pas de mot. Bluffe !':'Ton mot secret :\n\n'+(role[i]==='Civil'?pair[0]:pair[1])}),talk)}
function talk(){let order=shuffle(alive());const k=order.findIndex(i=>game.role[i]!=='Mr White');order=[...order.slice(k),...order.slice(0,k)];
  vote('💬 Tour de parole','Chacun dit un mot ou une courte phrase, dans cet ordre :\n'+order.map(N).join(' → '),out=>{
    if(out===null)return pub('Égalité','Personne n’est éliminé.',[{v:0,label:'Nouveau tour'}],talk);
    game.dead.add(out);const r=game.role[out];
    pub('❌ '+N(out),N(out)+' était : '+r,[{v:0,label:'Continuer'}],()=>r==='Mr White'
      ?pub('Dernière chance',N(out)+', devine à voix haute le mot des civils !',[{v:1,label:'Mot trouvé'},{v:0,label:'Raté'}],ok=>ok?endU('Mr White gagne',['Mr White']):checkU())
      :checkU())})}
function checkU(){const a=alive(),civ=a.filter(i=>game.role[i]==='Civil').length;
  if(civ===a.length)return endU('Les civils gagnent',['Civil']);
  if(civ<=1)return endU('Les imposteurs gagnent',['Undercover','Mr White']);talk()}
function endU(title,win){const pts={Civil:2,Undercover:10,'Mr White':6};
  game.ids.forEach(i=>{if(win.includes(game.role[i]))scores[N(i)]=(scores[N(i)]||0)+pts[game.role[i]]});save('scores',scores);
  end('🏆 '+title,'Civils : '+game.civil+'\nUndercover : '+game.under+'\n\n'+game.ids.map(i=>N(i)+' : '+game.role[i]).join('\n')+'\n\nScores\n'+Object.entries(scores).sort((a,b)=>b[1]-a[1]).map(([n,s])=>n+' : '+s).join('\n'))}

/* ---------- Loup-Garou ---------- */
function loups(nL,voy,sor,cha){
  const ids=players.map(p=>p.id),deck=[...Array(nL).fill('Loup-Garou'),...(voy?['Voyante']:[]),...(sor?['Sorcière']:[]),...(cha?['Chasseur']:[])];
  while(deck.length<ids.length)deck.push('Villageois');
  const d=shuffle(deck),role={};ids.forEach((id,k)=>role[id]=d[k]);
  game={ids,dead:new Set(),role,life:true,poison:true};
  const wolves=ids.filter(i=>role[i]==='Loup-Garou');
  priv(ids,i=>({title:N(i),text:'Ton rôle : '+role[i]+(role[i]==='Loup-Garou'?'\nLoups : '+wolves.map(N).join(', '):'')}),night)}
const sleep={title:'🌙 Nuit',text:'Rien à faire pour toi.',choices:[{v:'ok',label:'OK'}]};
function night(){
  pub('🌙 La nuit tombe','Tout le village ferme les yeux.',[{v:0,label:'Commencer la nuit'}],()=>{const a=alive();
  priv(a,i=>{const r=game.role[i];
    if(r==='Loup-Garou')return{title:'🐺 Loups',text:'Qui dévorer ?',choices:opts(a.filter(j=>game.role[j]!=='Loup-Garou'))};
    if(r==='Voyante')return{title:'🔮 Voyante',text:'Qui observer ?',choices:opts(a.filter(j=>j!==i)),reveal:Object.fromEntries(a.map(j=>[j,N(j)+' est : '+game.role[j]]))};
    return sleep},ans=>{
      const t=tally(a.filter(i=>game.role[i]==='Loup-Garou').map(i=>ans[i]));witch(t.length?rnd(t):null)})})}
function witch(victim){const a=alive();
  if(!a.some(i=>game.role[i]==='Sorcière'))return morning([victim]);
  priv(a,i=>{if(game.role[i]!=='Sorcière')return sleep;
    const c=[{v:'no',label:'Ne rien faire'}];
    if(game.life&&victim!==null)c.push({v:'save',label:'Sauver '+N(victim)});
    if(game.poison)a.filter(j=>j!==i).forEach(j=>c.push({v:j,label:'☠️ Empoisonner '+N(j)}));
    return{title:'🧪 Sorcière',text:victim===null?'Aucune victime.':'Victime des loups : '+N(victim),choices:c}},ans=>{
      const v=ans[a.find(i=>game.role[i]==='Sorcière')],deaths=[victim];
      if(v==='save'){game.life=false;deaths[0]=null}
      if(typeof v==='number'){game.poison=false;deaths.push(v)}
      morning(deaths)})}
function morning(deaths){const d=[...new Set(deaths.filter(x=>x!==null))];
  kill(d,'☀️ Le village se réveille',d.length?'':'Personne n’est mort cette nuit.',()=>
    vote('⚖️ Débat','En vie : '+alive().map(N).join(', '),out=>out===null?pub('Égalité','Personne n’est éliminé.',[{v:0,label:'Continuer'}],night):kill([out],'⚖️ Le village a voté','',night)))}
function kill(list,title,text,next){list.forEach(i=>game.dead.add(i));
  const msg=text||list.map(i=>N(i)+' est mort. C’était : '+game.role[i]).join('\n');
  pub(title,msg,[{v:0,label:'Continuer'}],()=>{
    const h=list.find(i=>game.role[i]==='Chasseur');
    if(h!==undefined&&alive().length)return priv([h],()=>({title:'🏹 Chasseur',text:'Tu emportes quelqu’un avec toi.',choices:opts(alive())}),a=>{
      typeof a[h]==='number'?kill([a[h]],'🏹 Le chasseur tire','',next):check(next)});
    check(next)})}
function check(next){const a=alive(),w=a.filter(i=>game.role[i]==='Loup-Garou').length;
  const win=!w?'Le village gagne':w>=a.length-w?'Les loups gagnent':null;
  if(!win)return next();
  end('🏆 '+win,game.ids.map(i=>N(i)+' : '+game.role[i]).join('\n'))}
function end(title,text){pub(title,text,[{v:0,label:'Retour aux jeux'}],menu)}

/* ---------- menus ---------- */
function menu(){step={pub:true,title:'🎲 Salon',text:'L’hôte choisit un jeu…'};
  if(mode==='multi')for(const id in conns)send(id,step);
  game=null;
  const list=(mode==='multi'?'Code de la partie : '+code+'\n\n':'')+players.length+' joueur(s) : '+players.map(p=>p.name).join(', ');
  screen('🎲 Jeux',list,[['🕵️ Undercover',()=>setup('u')],['🐺 Loup-Garou',()=>setup('l')],['Quitter',()=>location.reload(),true]])}
function num(label,val){const i=el('input',null,{type:'number',min:0,value:val,inputMode:'numeric'});return[el('label',label),i]}
function check_(label,on){const i=el('input',null,{type:'checkbox',checked:on});i.style.width='auto';const l=el('label');l.append(i,' '+label);return[l,i]}
function setup(g){const n=players.length,min=g==='u'?3:5;
  if(n<min)return screen('Pas assez de joueurs','Il faut au moins '+min+' joueurs.',[['Retour',menu]]);
  if(g==='u'){const[l1,u]=num('Nombre d’Undercover',n>=7?2:1),[l2,w]=num('Nombre de Mr White',n>=5?1:0);
    screen('🕵️ Undercover','',[['Lancer',()=>{const a=+u.value,b=+w.value;if(a<0||b<0||a+b<1||a+b>=n/2)return alert('Il faut au moins un imposteur, et moins de la moitié des joueurs.');undercover(a,b)}],['Retour',menu,true]],[l1,u,l2,w])}
  else{const[l1,w]=num('Nombre de loups',n>=12?3:n>=8?2:1),[a,v]=check_('Voyante',true),[b,s]=check_('Sorcière',n>=6),[c,h]=check_('Chasseur',n>=7);
    screen('🐺 Loup-Garou','',[['Lancer',()=>{const k=+w.value;if(k<1||k>=n/2||k+v.checked+s.checked+h.checked>n)return alert('Composition impossible.');loups(k,v.checked,s.checked,h.checked)}],['Retour',menu,true]],[l1,w,a,b,c])}}
function solo(){mode='solo';const t=el('textarea',load('names',[]).join('\n'),{rows:9});t.style.cssText='width:100%;font:inherit;border-radius:14px;padding:12px;box-sizing:border-box';
  screen('Joueurs','Un prénom par ligne',[['Valider',()=>{const n=[...new Set(t.value.split('\n').map(s=>s.trim()).filter(Boolean))];if(n.length<3)return alert('3 joueurs minimum.');save('names',n);players=n.map((name,id)=>({id,name}));menu()}],['Retour',home,true]],[t])}

/* ---------- multi (PeerJS : le téléphone de l'hôte fait serveur) ---------- */
const PREFIX='soireejeux-v1-';
function askName(title,withCode,go){const n=el('input',null,{placeholder:'Ton prénom',value:load('me',''),maxLength:16}),c=el('input',null,{placeholder:'Code de la partie',maxLength:4,autocapitalize:'characters'});
  screen(title,'',[['Continuer',()=>{const name=n.value.trim(),k=c.value.trim().toUpperCase();if(!name||(withCode&&k.length!==4))return;if(!window.Peer)return alert('Connexion internet nécessaire.');save('me',name);go(name,k)}],['Retour',home,true]],withCode?[n,c]:[n])}
function host(name){mode='multi';players=[{id:0,name,token:'host'}];conns={};
  code=Array.from({length:4},()=>rnd([...'ABCDEFGHJKLMNPQRSTUVWXYZ'])).join('');
  screen('Création…','');const peer=new Peer(PREFIX+code);
  peer.on('open',()=>{menu();keepAwake()});
  peer.on('error',e=>e.type==='unavailable-id'?host(name):alert('Erreur réseau : '+e.type));
  peer.on('disconnected',()=>peer.reconnect());
  peer.on('connection',c=>{let id;c.on('data',m=>{
    if(m.join){let p=players.find(x=>x.token===m.token);
      if(!p){let nm=String(m.join).slice(0,16),k=2;while(players.some(x=>x.name===nm))nm=String(m.join).slice(0,16)+' '+k++;p={id:players.length,name:nm,token:m.token};players.push(p)}
      id=p.id;conns[id]=c;
      if(game&&!game.ids.includes(id))send(id,waiting);else deliver(id);
      if(step.title==='🎲 Salon'&&document.querySelector('h1').textContent==='🎲 Jeux')menu()}
    else if(id!==undefined&&!step.pub&&m.n===step.n)receive(id,m.v,step)})})}
function join(name,k){let token=load('token');if(!token){token=Math.random().toString(36).slice(2);save('token',token)}
  screen('Connexion…','',[['Annuler',()=>location.reload(),true]]);const peer=new Peer();
  const retry=()=>screen('Connexion perdue','Vérifie le code et que l’hôte a l’appli ouverte.',[['Réessayer',()=>{peer.destroy();join(name,k)}],['Quitter',()=>location.reload(),true]]);
  peer.on('error',retry);
  peer.on('open',()=>{const c=peer.connect(PREFIX+k,{reliable:true});
    c.on('open',()=>{c.send({join:name,token});keepAwake()});c.on('close',retry);
    c.on('data',m=>m.act?show(m,v=>{screen(waiting.title,waiting.text);c.send({v,n:m.n})}):screen(m.title,m.text))})}
function keepAwake(){navigator.wakeLock?.request('screen').catch(()=>{})}
function home(){game=null;screen('🎲 Soirée Jeux','Undercover et Loup-Garou',[['📱 Un seul téléphone',solo],['👑 Créer une partie (chacun le sien)',()=>askName('Créer',false,host)],['🔗 Rejoindre une partie',()=>askName('Rejoindre',true,join)]])}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
home();
