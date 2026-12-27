const JEUX={u:{nom:'Undercover',min:3},l:{nom:'Loup-Garou',min:5}};
const CFG={u:{under:1,white:0,timer:120,cats:Object.keys(MOTS),custom:true,auto:true,...load('cfg-u',{})},l:{loups:1,roles:[],timer:180,capitaine:true,voix:true,narrateur:'site',auto:true,...load('cfg-l',{})}};
const keepCfg=()=>{save('cfg-u',CFG.u);save('cfg-l',CFG.l)};
const mj=()=>CFG.l.narrateur==='joueur';
const nb=g=>S.players.length-(g==='l'&&S.mode==='multi'&&mj()?1:0);/* l'hôte narrateur ne joue pas */
function auto(){let n=nb('u');
  if(CFG.u.auto){CFG.u.under=n<7?1:n<11?2:3;CFG.u.white=n<5?0:n<13?1:2}
  n=nb('l');if(CFG.l.auto)Object.assign(CFG.l,conseil(n))}
const rolesOn=()=>CFG.l.roles.filter(r=>S.mode==='solo'||mj()||!ROLES[r].solo);
function problem(g){const n=nb(g);
  if(n<JEUX[g].min)return'Il faut au moins '+JEUX[g].min+' joueurs'+(g==='l'&&mj()?', sans le narrateur.':'.');
  if(g==='u'){const b=CFG.u.under+CFG.u.white;return b<1?'Ajoute au moins un imposteur.':b>=n/2?'Trop d’imposteurs pour '+n+' joueurs.':''}
  const w=CFG.l.loups+rolesOn().includes('blanc');
  return w>=n/2?'Trop de loups pour '+n+' joueurs.':CFG.l.loups+rolesOn().length>n?'Il y a plus de rôles que de joueurs.':''}
const canPlay=g=>!problem(g);
function launch(g){keepCfg();const cfg=g==='u'?{...CFG.u}:{...CFG.l,roles:rolesOn()};
  return begin(g,cfg,{seed:Math.random()*2**31|0,log:[],ids:S.players.map(p=>p.id).filter(i=>!(i===0&&nb(g)<S.players.length))})}

const ART={
u:()=>{let s='';for(let r=0;r<2;r++)for(let c=0;c<6;c++)s+=`<circle cx="${40+c*56}" cy="${132+r*52}" r="17" fill="${r===0&&c===4?'#0071e3':'currentColor'}" opacity="${r===0&&c===4?1:.13}"/>`;return s},
l:()=>'<circle cx="262" cy="158" r="78" fill="#f5f5f7"/><circle cx="234" cy="138" r="13" fill="#d9d9de"/><circle cx="284" cy="176" r="20" fill="#d9d9de"/><circle cx="276" cy="118" r="8" fill="#d9d9de"/>'};
function tile(g,sub){const b=h('button',{class:'tile '+g,onclick:()=>{S.game=g;setup();lobby()}},h('b',{},JEUX[g].nom),h('span',{},sub));
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 360 218');s.setAttribute('preserveAspectRatio','xMidYMid slice');s.setAttribute('class','art');s.setAttribute('aria-hidden','true');s.innerHTML=ART[g]();b.append(s);return b}
const abandon=()=>{save('partie',null);save('invite',null);home()};
function askResume(){const p=saved(),i=load('invite');
  if(p)sheet('Partie en cours',(p.jeu?JEUX[p.jeu.g].nom:'Salon '+p.code)+', '+plural(p.players.length,'joueur')+'. Tu peux reprendre exactement où vous en étiez.',[['Reprendre',()=>resume()],['Abandonner',abandon,'red']]);
  else if(i&&Date.now()-i.at<216e5)sheet('Partie en cours','Tu jouais dans la partie '+i.code+'.',[['Revenir dans la partie',()=>join(i.name,i.code)],['Quitter la partie',abandon,'red']])}
function home(){S.view='home';const p=saved(),i=load('invite');
  screen({title:'Soirée Jeux',body:[h('div',{class:'gap'},tile('u','Trouve l’imposteur. Dès 3 joueurs.'),tile('l','Survis à la nuit. Dès 5 joueurs.')),
    list((S.peer||p||i&&Date.now()-i.at<216e5)&&row('Reprendre la partie',{icon:'reprise',sub:p?(p.jeu?JEUX[p.jeu.g].nom:'Salon '+p.code):i?'Partie '+i.code:null,right:icon('droite'),onclick:()=>S.peer?setup():askResume()}),row('Rejoindre une partie',{icon:'tels',sub:S.code?null:'Avec le code de l’hôte',right:icon('droite'),onclick:()=>joinScreen()}),row('Scores',{icon:'trophee',right:icon('droite'),onclick:scores}))]})}
function scores(){const s=load('points',{u:{},l:{}}),part=(g,unit)=>{const e=Object.entries(s[g]).sort((a,b)=>b[1]-a[1]);return e.length?[h('h2',{},JEUX[g].nom),list(...e.map(([n,p],i)=>row(n,{n:i+1,right:plural(p,unit)})))]:[]};
  const all=[...part('u','point'),...part('l','victoire')];
  sheet('Scores',all.length?all:'Les scores apparaîtront après votre première partie.',[...(all.length?[['Remettre à zéro',()=>{save('points',{u:{},l:{}})},'red']]:[]),['Fermer',null,'alt']])}
function rules(g){
  if(g==='u')return sheet('Undercover',['Presque tout le monde reçoit le même mot. L’Undercover en a un très proche, sans le savoir. Mr White n’en a pas.\n\nÀ chaque tour, donnez un indice, discutez, puis éliminez un joueur.',h('h2',{},'Qui gagne ?'),list(row('Civils',{sub:'Si tous les imposteurs sont éliminés.',right:'2 pts'}),row('Undercover',{sub:'S’il ne reste plus qu’un civil.',right:'10 pts'}),row('Mr White',{sub:'Comme l’Undercover, ou s’il devine le mot en étant éliminé.',right:'6 pts'}))]);
  sheet('Loup-Garou',['La nuit, les loups dévorent un villageois. Le jour, le village débat et élimine un suspect.\n\nL’appli peut mener le jeu, ou aider une personne qui joue le narrateur.',h('h2',{},'Les rôles'),list(...Object.keys(ROLES).map(r=>row(ROLES[r].nom,{icon:r,sub:ROLES[r].txt}))),h('h2',{},'Qui gagne ?'),h('p',{},'Le village, s’il élimine tous les loups. Les loups, dès qu’ils sont aussi nombreux que les villageois. Deux amoureux de camps opposés doivent finir seuls en vie.')])}

/* ---------- Réglages d'une partie ---------- */
const stepper=(label,val,min,max,set,o={})=>row(label,{...o,right:h('span',{class:'step'},h('button',{'aria-label':'Moins, '+label,disabled:val<=min,onclick:()=>set(val-1)},icon('moins')),h('b',{},String(val)),h('button',{'aria-label':'Plus, '+label,disabled:val>=max,onclick:()=>set(val+1)},icon('plus')))});
const toggle=(label,on,set,o={})=>row(label,{...o,right:h('span',{class:'sw'}),attr:{role:'switch','aria-checked':String(!!on),disabled:o.off},onclick:()=>set(!on)});
const seg=(items,val,set)=>h('div',{class:'seg'},...items.map(([v,l])=>h('button',{'aria-pressed':String(v===val),onclick:()=>v!==val&&set(v)},l)));
const TIMES=[[0,'Sans'],[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']];
function setup(keep){S.view='setup';const g=S.game,c=CFG[g],re=()=>{keepCfg();setup(true)},set=(k,v,man)=>{c[k]=v;if(man)c.auto=false;re()};
  if(S.mode==='solo'&&!S.players.length)S.players=load('names',[]).map((name,i)=>({id:i,name}));
  auto();const body=[h('div',{class:'gap'},seg([['solo','Un seul téléphone'],['multi','Chacun le sien']],S.mode,m=>{if(S.mode==='multi')closeRoom();S.mode=m;save('mode',m);S.players=[];setup(true)}))];
  const room=S.mode==='solo'||S.peer;
  if(S.mode==='multi'&&!S.peer){
    const i=h('input',{class:'field',type:'text',maxlength:16,placeholder:'Ton prénom','aria-label':'Ton prénom',value:load('me',''),autocomplete:'off'});
    const ok=()=>i.value.trim()?openRoom(i.value.trim()):i.focus();i.onkeydown=e=>{if(e.key==='Enter')ok()};
    body.push(h('p',{class:'gap'},'Ton téléphone héberge la partie. Les autres la rejoignent avec un code, sans rien installer.'),i);
    return screen({title:JEUX[g].nom,body,keep,left:back(home),right:h('button',{class:'nav',onclick:()=>rules(g)},'Règles'),foot:[btn('Créer la partie',ok)]})}
  if(S.mode==='multi'){
    if(!S.code)body.push(h('div',{class:'share gap'},h('p',{},'Création de la partie…')));
    else{const q=qrcode(0,'M');q.addData(url());q.make();const qr=h('div',{class:'qr',role:'img','aria-label':'QR code pour rejoindre'});qr.innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});
      body.push(h('div',{class:'share gap'},h('p',{},'Code de la partie'),h('div',{class:'code'},S.code),qr,link('Partager le lien',async()=>{try{if(navigator.share)await navigator.share({title:'Soirée Jeux',url:url()});else{await navigator.clipboard.writeText(url());sheet('Lien copié','Envoie-le à tes amis.')}}catch{}})))}}
  body.push(h('h2',{},S.players.length?plural(S.players.length,'joueur'):'Joueurs'));
  const rows=S.players.map(p=>row(p.name,{icon:'user',sub:S.mode==='multi'?(p.id===0?(g==='l'&&mj()?'Hôte et narrateur, ne joue pas':'Hôte'):p.on?null:'Déconnecté'):null,right:!(S.mode==='multi'&&p.id===0)&&h('button',{class:'x','aria-label':'Retirer '+p.name,onclick:()=>{if(S.mode==='multi')return kick(p.id);S.players=S.players.filter(x=>x!==p);saveNames();re()}},icon('x'))}));
  if(S.mode==='solo'){const i=h('input',{type:'text',maxlength:16,placeholder:'Ajouter un joueur','aria-label':'Ajouter un joueur',autocomplete:'off',enterkeyhint:'done'});
    const add=()=>{const v=i.value.trim();if(!v)return i.focus();if(S.players.some(p=>p.name.toLowerCase()===v.toLowerCase())){i.select();return}
      S.players.push({id:Math.max(-1,...S.players.map(p=>p.id))+1,name:v});saveNames();re();document.querySelector('.row input').focus({preventScroll:true})};
    i.onkeydown=e=>{if(e.key==='Enter')add()};rows.push(h('div',{class:'row'},icon('plus'),i,h('button',{class:'link',onclick:add},'Ajouter')))}
  body.push(list(...rows));
  const n=nb(g),cap=Math.max(1,Math.ceil(n/2)-1);
  if(g==='u'){
    body.push(h('h2',{},'Imposteurs'),list(stepper('Undercover',c.under,0,cap,v=>set('under',v,1),{icon:'agent'}),stepper('Mr White',c.white,0,cap,v=>set('white',v,1),{icon:'aide'})),
      h('p',{class:'small'},c.auto?'Réglage conseillé selon le nombre de joueurs.':link('Revenir au réglage conseillé',()=>set('auto',true))),
      h('h2',{},'Mots'),h('div',{class:'chips'},...Object.keys(MOTS).map(k=>h('button',{'aria-pressed':String(c.cats.includes(k)),onclick:()=>set('cats',c.cats.includes(k)?c.cats.filter(x=>x!==k):[...c.cats,k])},k))),
      h('div',{style:'margin-top:12px'},list(row('Mes mots',{icon:'crayon',sub:plural(load('custom',[]).length,'paire'),right:icon('droite'),onclick:mesMots}))))}
  else{const sp=rolesOn();
    body.push(h('h2',{},'Narrateur'),seg([['site','L’appli'],['joueur','Une personne']],c.narrateur,v=>set('narrateur',v)),
      h('p',{class:'small'},!mj()?'L’appli mène la nuit et tout le monde joue.':S.mode==='multi'?'L’hôte raconte et ne joue pas. La nuit, les joueurs lui montrent leur choix du doigt et il le saisit. Les votes se font sur chaque téléphone.':'Le narrateur garde le téléphone et ne joue pas : ne l’ajoute pas aux joueurs. L’appli lui donne les phrases à lire et retient tout.'));
    body.push(h('h2',{},'Rôles'),list(stepper('Loups-Garous',c.loups,1,Math.max(1,cap),v=>set('loups',v,1),{icon:'loup'}),
      ...SPECIAUX.map(r=>{const off=ROLES[r].solo&&S.mode==='multi'&&!mj();return toggle(ROLES[r].nom,sp.includes(r),v=>{if(!off)set('roles',v?[...c.roles,r]:c.roles.filter(x=>x!==r),1)},{icon:r,off,sub:off?'Avec un seul téléphone ou un vrai narrateur':null})}),
      row('Villageois',{icon:'villageois',right:String(Math.max(0,n-c.loups-sp.length))})),
      h('p',{class:'small'},c.auto?'Composition conseillée selon le nombre de joueurs.':link('Revenir à la composition conseillée',()=>set('auto',true))),
      h('h2',{},'Options'),list(toggle('Capitaine',c.capitaine,v=>set('capitaine',v),{icon:'capitaine',sub:'Élu le premier jour, sa voix compte double'}),!mj()&&toggle('Voix du narrateur',c.voix,v=>set('voix',v),{icon:'bulle',sub:'L’appli annonce la nuit à voix haute'})))}
  body.push(h('h2',{},'Temps de discussion'),seg(TIMES,c.timer,v=>set('timer',v)));
  if(S.mode==='multi')body.push(h('div',{class:'gap'},btn('Fermer la partie',()=>{closeRoom();setup()},'red')));
  const pb=problem(g),go=btn('Commencer',()=>launch(g));go.disabled=!!pb||(S.mode==='multi'&&!S.code);
  screen({title:JEUX[g].nom,body,keep,left:back(home),right:h('button',{class:'nav',onclick:()=>rules(g)},'Règles'),foot:[pb&&h('p',{style:'text-align:center;font-size:15px'},pb),go]})}
const saveNames=()=>save('names',S.players.map(p=>p.name));
function mesMots(){const t=h('textarea',{class:'field','aria-label':'Mes paires de mots',placeholder:'Soleil / Lune\nPrénom / Surnom'});t.value=load('custom',[]).map(p=>p.join(' / ')).join('\n');
  sheet('Mes mots',['Une paire par ligne, séparée par une barre oblique.',t],[['Enregistrer',()=>{save('custom',t.value.split('\n').map(l=>l.split('/').map(s=>s.trim().slice(0,30))).filter(p=>p.length===2&&p[0]&&p[1]&&plain(p[0])!==plain(p[1])));setup(true)}],['Annuler',null,'alt']])}
function joinScreen(code=''){S.view='join';if(S.peer)closeRoom();
  const n=h('input',{class:'field',type:'text',maxlength:16,placeholder:'Ton prénom','aria-label':'Ton prénom',value:load('me',''),autocomplete:'off'}),c=h('input',{class:'field',type:'text',maxlength:4,placeholder:'Code à 4 lettres','aria-label':'Code à 4 lettres',value:code,autocapitalize:'characters',autocomplete:'off',style:'text-transform:uppercase'});
  const ok=()=>{const a=n.value.trim(),k=c.value.trim().toUpperCase();if(!a)return n.focus();if(k.length!==4)return c.focus();join(a,k)};
  n.onkeydown=c.onkeydown=e=>{if(e.key==='Enter')ok()};
  screen({title:'Rejoindre une partie',sub:'Demande le code à l’hôte.',body:[h('div',{class:'gap'},n,c)],left:back(()=>{history.replaceState(null,'',location.pathname);home()}),foot:[btn('Rejoindre',ok)]})}

if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const invite=(new URLSearchParams(location.search).get('code')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
if(invite)joinScreen(invite);else{home();askResume()}
