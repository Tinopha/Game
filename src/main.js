const JEUX={u:{nom:'Undercover',min:3,unite:'point'},l:{nom:'Loup-Garou',min:5,unite:'victoire'},b:{nom:'Petit bac',min:2,unite:'point'},c:{nom:'Mots codés',min:4,unite:'victoire'},p:{nom:'Plus qu’une',min:2,max:10,unite:'victoire'},d:{nom:'Douze',min:2,max:8,unite:'victoire'},k:{nom:'Nouvelle Île',min:2,max:6,unite:'victoire'}};
const CFG={u:{under:1,white:0,timer:120,cats:Object.keys(MOTS),custom:true,auto:true,...load('cfg-u',{})},l:{loups:1,roles:[],timer:180,capitaine:true,voix:true,narrateur:'site',auto:true,...load('cfg-l',{})},
 b:{manches:3,timer:120,cats:CATS.slice(0,6),...load('cfg-b',{})},c:{...load('cfg-c',{})},p:{variante:'classique',manches:1,cumul:false,...load('cfg-p',{})},d:{fin:100,...load('cfg-d',{})},k:{points:10,route:true,armee:true,maitre:false,gentil:true,equilibre:true,coup:true,entre:true,evts:false,persos:false,...load('cfg-k',{})}};
const keepCfg=()=>{for(const g in CFG)save('cfg-'+g,CFG[g])};
const equipe=t=>S.players.filter(p=>p.eq===t);
function equipes(){for(const p of S.players)if(!p.eq)p.eq=equipe('b').length<=equipe('r').length?'b':'r'}
const mj=()=>CFG.l.narrateur==='joueur';
const nb=g=>S.players.length-(g==='l'&&S.mode==='multi'&&mj()?1:0);/* l'hôte narrateur ne joue pas */
function auto(){let n=nb('u');
  if(CFG.u.auto){CFG.u.under=n<7?1:n<11?2:3;CFG.u.white=n<5?0:n<13?1:2}
  n=nb('l');if(CFG.l.auto)Object.assign(CFG.l,conseil(n))}
const rolesOn=()=>CFG.l.roles.filter(r=>S.mode==='solo'||mj()||!ROLES[r].solo);
function problem(g){const n=nb(g);
  if(n<JEUX[g].min)return'Il faut au moins '+JEUX[g].min+' joueurs'+(g==='l'&&mj()?', sans le narrateur.':'.');
  if(JEUX[g].max&&n>JEUX[g].max)return'Pas plus de '+JEUX[g].max+' joueurs.';
  if('pdk'.includes(g))return'';
  if(g==='c')return equipe('b').length<2||equipe('r').length<2?'Il faut au moins 2 joueurs par équipe.':'';
  if(g==='b')return CFG.b.cats.length<2?'Choisis au moins 2 catégories.':'';
  if(g==='u'){const b=CFG.u.under+CFG.u.white;return b<1?'Ajoute au moins un imposteur.':b>=n/2?'Trop d’imposteurs pour '+n+' joueurs.':''}
  const w=CFG.l.loups+rolesOn().includes('blanc');
  return w>=n/2?'Trop de loups pour '+n+' joueurs.':CFG.l.loups+rolesOn().length>n?'Il y a plus de rôles que de joueurs.':''}
const canPlay=g=>!problem(g);
function launch(g){keepCfg();const cfg={...CFG[g]};if(g==='l')cfg.roles=rolesOn();if(g==='c')cfg.eq=Object.fromEntries(S.players.map(p=>[p.id,p.eq]));
  return begin(g,cfg,{seed:Math.random()*2**31|0,log:[],ids:S.players.map(p=>p.id).filter(i=>!(i===0&&nb(g)<S.players.length))})}

const ART={
u:()=>{let s='';for(let r=0;r<2;r++)for(let c=0;c<4;c++)s+=`<circle cx="${27+c*40}" cy="${128+r*40}" r="13" fill="${r===0&&c===2?'#0071e3':'currentColor'}" opacity="${r===0&&c===2?1:.13}"/>`;return s},
l:()=>'<circle cx="114" cy="158" r="54" fill="#f5f5f7"/><circle cx="94" cy="142" r="9" fill="#d9d9de"/><circle cx="128" cy="166" r="14" fill="#d9d9de"/><circle cx="122" cy="126" r="5" fill="#d9d9de"/>',
b:()=>'<g fill="none" stroke="currentColor" stroke-width="1.5" opacity=".2"><path d="M20 184h134M92 156h62M92 128h62"/></g><text x="18" y="172" font-size="78" font-weight="700" fill="#34c759" font-family="-apple-system,Segoe UI,Roboto,sans-serif">B</text>',
c:()=>{const k='bnrnnrbxrbnb';let s='';for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=k[r*4+c];s+=`<rect x="${20+c*34.5}" y="${108+r*26}" width="30" height="21" rx="6" fill="${{b:'#0071e3',r:'#e0383e'}[x]||'currentColor'}" opacity="${x==='n'?.13:x==='x'?.85:1}"/>`}return s}};
ART.p=()=>[['r','#e0383e',-24,'3'],['j','#f5b800',-8,'7'],['v','#2aa84a',8,'1'],['b','#0071e3',24,'+2']].map(([,c,a,t])=>`<g transform="translate(87 232) rotate(${a}) translate(0 -92)"><rect x="-23" y="-33" width="46" height="66" rx="10" fill="${c}" stroke="#fff" stroke-width="2"/><text y="8" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" font-family="-apple-system,Segoe UI,Roboto,sans-serif">${t}</text></g>`).join('');
ART.d=()=>[[0,'','currentColor'],[1,'−2','#5e5ce6'],[2,'','currentColor'],[3,'4','#1f9d6b']].map(([k,t,c])=>`<rect x="${20+k*34.5}" y="126" width="30" height="46" rx="8" fill="${c}" opacity="${t?1:.13}"/><text x="${35+k*34.5}" y="155" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="-apple-system,Segoe UI,Roboto,sans-serif">${t}</text>`).join('');
ART.k=()=>{const c=['#2f7d4f','#f2c14e','#b9d879','#c4643a','#8a93a3','#2f7d4f','#f2c14e'];let s='';[[186,48],[232,48],[278,48],[324,48],[209,88],[255,88],[301,88]].forEach(([x,y],i)=>{let p='';for(let k=0;k<6;k++){const t=(60*k-90)*Math.PI/180;p+=(x+25*Math.cos(t)).toFixed(1)+','+(y+25*Math.sin(t)).toFixed(1)+' '}s+=`<polygon points="${p}" fill="${c[i]}"/>`});return s+'<circle cx="255" cy="88" r="11" fill="#fff"/><text x="255" y="93.5" text-anchor="middle" font-size="15" font-weight="700" fill="#d70015" font-family="-apple-system,Segoe UI,Roboto,sans-serif">8</text>'};
function tile(g,sub){const b=h('button',{class:'tile '+g,onclick:()=>{S.game=g;setup();lobby()}},h('b',{},JEUX[g].nom),h('span',{},sub));
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox',g==='k'?'0 0 360 136':'0 0 174 200');s.setAttribute('preserveAspectRatio','xMidYMax meet');s.setAttribute('class','art');s.setAttribute('aria-hidden','true');s.innerHTML=ART[g]();b.append(s);return b}
const abandon=()=>{clearTimeout(attente);attente=0;save('partie',null);save('invite',null);home()};
function askResume(){const p=saved(),i=load('invite');
  if(p)sheet('Partie en cours',(p.jeu?JEUX[p.jeu.g].nom:'Salon '+p.code)+', '+plural(p.players.length,'joueur')+'. Tu peux reprendre exactement où vous en étiez.',[['Reprendre',()=>resume()],['Abandonner',abandon,'red']]);
  else if(i&&Date.now()-i.at<216e5)sheet('Partie en cours','Tu jouais dans la partie '+i.code+'.',[['Revenir dans la partie',()=>join(i.name,i.code)],['Quitter la partie',abandon,'red']])}
function home(){S.view='home';if(nouveau&&libre())return location.reload();const p=saved(),i=load('invite');
  screen({title:'Soirée Jeux',body:[h('div',{class:'bento'},tile('u','Dès 3 joueurs'),tile('l','Dès 5 joueurs'),tile('b','Dès 2 joueurs'),tile('c','Dès 4 joueurs'),tile('p','2 à 10 joueurs'),tile('d','2 à 8 joueurs'),tile('k','2 à 6 joueurs')),
    list((S.peer||p||i&&Date.now()-i.at<216e5)&&row('Reprendre la partie',{icon:'reprise',sub:p?(p.jeu?JEUX[p.jeu.g].nom:'Salon '+p.code):i?'Partie '+i.code:null,right:icon('droite'),onclick:()=>S.peer?setup():askResume()}),row('Rejoindre une partie',{icon:'tels',sub:S.code?null:'Avec le code de l’hôte',right:icon('droite'),onclick:()=>joinScreen()}),row('Scores',{icon:'trophee',right:icon('droite'),onclick:scores}))]})}
function scores(){const s=load('points',{}),part=g=>{const unit=JEUX[g].unite,e=Object.entries(s[g]||{}).sort((a,b)=>b[1]-a[1]);return e.length?[h('h2',{},JEUX[g].nom),list(...e.map(([n,p],i)=>row(n,{n:i+1,right:plural(p,unit)})))]:[]};
  const all=Object.keys(JEUX).flatMap(part);
  sheet('Scores',all.length?all:'Les scores apparaîtront après votre première partie.',[...(all.length?[['Remettre à zéro',()=>{save('points',{})},'red']]:[]),['Fermer',null,'alt']])}
function rules(g,version){
  if(g==='k'){const o=version||CFG.k,opt=[o.gentil&&row('Bandit gentil',{sub:'Il épargne les cases des joueurs qui ont 2 points ou moins.'}),o.equilibre&&row('Dés équilibrés',{sub:'Les 36 combinaisons sont tirées comme un paquet de cartes.'}),o.coup&&row('Coup de pouce',{sub:'Après 4 lancers de suite sans récolter, tu choisis 1 ressource au début de ton tour.'}),o.entre&&row('À 5 ou 6 joueurs',{sub:'Après chaque tour, les autres peuvent construire, sans échanger. On ne gagne que pendant son propre tour.'})].filter(Boolean),bonus=[o.route&&row('Plus longue route',{sub:'Au moins 5 routes à la suite.',right:'2 pts'}),o.armee&&row('Plus grande armée',{sub:'Au moins 3 gardes joués.',right:'2 pts'}),o.maitre&&row('Maître des ports',{sub:'Au moins 3 : un village sur un port compte 1, une ville compte 2.',right:'2 pts'})].filter(Boolean);
    return sheet('Nouvelle Île',['Développe ta colonie. Le premier à '+o.points+' points gagne, pendant son tour.\n\nÀ ton tour, lance les dés : chaque village au bord d’une case qui porte ce numéro récolte une ressource, chaque ville en récolte deux. Ensuite, échange et construis.',h('h2',{},'Construire'),list(...[['route','Route','Relie tes villages.'],['village','Village','1 point. Au bout d’une de tes routes, à deux arêtes au moins d’un autre.'],['ville','Ville','2 points. Remplace un village.'],['dev','Carte','Garde, Chantier, Récolte, Monopole ou Point.']].map(([k,n,t])=>row(n,{sub:t+' Coût : '+listeRes(COUTS[k])+'.'}))),h('h2',{},'À savoir'),list(row('Un 7',{sub:'Plus de 7 cartes : tu en défausses la moitié. Puis le lanceur déplace le bandit, qui bloque une case, et vole une carte.'}),row('Échanges',{sub:'Avec les joueurs, qui peuvent accepter ou faire une contre-offre. Avec la banque : 4 contre 1, 3 contre 1 ou 2 contre 1 si tu touches un port.'})),
      ...(bonus.length?[h('h2',{},'Bonus'),list(...bonus)]:[]),...(opt.length?[h('h2',{},'Règles activées'),list(...opt)]:[]),
      ...(o.persos?[h('h2',{},'Personnages'),list(...Object.values(PERSOS).map(([n,t])=>row(n,{sub:t})))]:[]),
      ...(o.evts?[h('h2',{},'Événements'),h('p',{class:'small'},'Un tour de table sur deux, un événement s’applique à tout le monde.'),h('div',{style:'margin-top:8px'},list(...Object.values(EVTS).map(([n,t])=>row(n,{sub:t.replace('de #','d’une ressource tirée au sort')}))))]:[])])}
  if(g==='d')return sheet('Douze',['Chacun a 12 cartes cachées, dont 2 retournées au départ. Le but : finir avec le plus petit total.\n\nÀ ton tour, prends la carte de la défausse pour remplacer une des tiennes, ou pioche. La carte piochée remplace une des tiennes, ou part à la défausse et tu retournes une carte cachée.',h('h2',{},'À savoir'),list(row('Trois cartes identiques en colonne',{sub:'La colonne disparaît.'}),row('Un joueur a tout découvert',{sub:'Les autres jouent un dernier tour. S’il n’a pas le plus petit total, son score est doublé.'}),row('Les cartes',{sub:'De −2 à 12.'}))]);
  if(g==='p'){const V=version||CFG.p.variante,L={classique:['saut','inv','+2','joker','j+4'],flip:['+1','saut','inv','flip','joker','j+2','+5','tous','jcoul'],pitie:['saut','tous','inv','tout','+2','+4','jinv','j+6','j+10','roulette'],joker:['joker','w-saut','w-saut2','w-inv','w+2','w+4','w-cible','w-ech']}[V],
    X={saut:'Le suivant passe son tour.',inv:'Le sens de jeu change.',tous:'Tout le monde passe, tu rejoues.',flip:'Tout le jeu se retourne sur l’autre face.',tout:'Tu te défausses de toutes tes cartes de cette couleur.',joker:V==='joker'?'Aucun effet.':'Tu choisis la couleur.',jcoul:'Le suivant pioche jusqu’à trouver la couleur choisie.',roulette:'Le suivant choisit une couleur et pioche jusqu’à la trouver.',jinv:'Le sens change, puis le suivant pioche 4 cartes. À deux, tu les pioches toi-même si tu ne peux pas surenchérir.','w-saut':'Le suivant passe son tour.','w-saut2':'Les deux suivants passent leur tour.','w-inv':'Le sens de jeu change.','w-cible':'Le joueur de ton choix pioche 2 cartes.','w-ech':'Tu échanges ton jeu avec le joueur de ton choix.'};
    return sheet('Plus qu’une : '+VERSIONS[V][0],[{classique:'Pose une carte de la même couleur ou du même symbole. Sinon, pioche. Le premier sans carte gagne.',flip:'Comme la version classique, mais chaque carte a deux faces. La carte Retourne fait passer tout le jeu d’un côté à l’autre.',pitie:'Si tu ne peux pas jouer, tu pioches jusqu’à pouvoir. Les cartes de pioche se cumulent : réponds par une carte égale ou plus forte, ou encaisse tout. À 25 cartes, tu es éliminé.\n\nUn 7 échange ton jeu avec un autre joueur. Un 0 fait tourner tous les jeux.',joker:'Toutes les cartes peuvent être posées à tout moment. Il n’y a pas de couleur à suivre.'}[V]+'\n\nQuand il ne te restera qu’une carte, annonce-le avant de jouer, sinon tu en pioches 2.',h('h2',{},'Les cartes'),list(...L.map(t=>row(TYPES[t][0]+(TYPES[t][2]?' '+TYPES[t][2]:''),{sub:X[t]||'Le suivant pioche '+plural(TYPES[t][3],'carte')+(V==='pitie'?', sauf s’il surenchérit.':' et passe son tour.')+(['j+2','j+4'].includes(t)?' Jouable seulement si tu n’as pas la couleur demandée.':'')})))])}
  if(g==='b')return sheet('Petit bac',['Une lettre est tirée au sort. Trouve un mot commençant par cette lettre dans chaque catégorie.\n\nLe premier qui remplit tout arrête la manche : les autres ont encore 10 secondes. Avec un seul téléphone, on écrit sur papier et l’appli gère la lettre, le temps et les points.',h('h2',{},'Les points'),list(row('Réponse unique',{right:'10 pts'}),row('Même réponse qu’un autre',{right:'5 pts'}),row('Réponse fausse ou vide',{right:'0 pt'}))]);
  if(g==='c')return sheet('Mots codés',['Deux équipes, 25 mots. Seuls les chefs connaissent la couleur de chaque mot.\n\nÀ son tour, le chef donne un seul mot et un nombre, par exemple « océan, 3 ». Son équipe révèle des mots un par un, au maximum un de plus que le nombre annoncé.',h('h2',{},'Quand un mot est révélé'),list(row('De ta couleur',{sub:'Vous pouvez continuer.'}),row('Neutre ou adverse',{sub:'Votre tour s’arrête.'}),row('Mot piège',{sub:'Vous perdez aussitôt.'})),h('p',{class:'small'},'La première équipe dont tous les mots sont trouvés gagne.')]);
  if(g==='u')return sheet('Undercover',['Presque tout le monde reçoit le même mot. L’Undercover en a un très proche, sans le savoir. Mr White n’en a pas.\n\nÀ chaque tour, donnez un indice, discutez, puis éliminez un joueur.',h('h2',{},'Qui gagne ?'),list(row('Civils',{sub:'Si tous les imposteurs sont éliminés.',right:'2 pts'}),row('Undercover',{sub:'S’il ne reste plus qu’un civil.',right:'10 pts'}),row('Mr White',{sub:'Comme l’Undercover, ou s’il devine le mot en étant éliminé.',right:'6 pts'}))]);
  sheet('Loup-Garou',['La nuit, les loups dévorent un villageois. Le jour, le village débat et élimine un suspect.\n\nL’appli peut mener le jeu, ou aider une personne qui joue le narrateur.',h('h2',{},'Les rôles'),list(...Object.keys(ROLES).map(r=>row(ROLES[r].nom,{icon:r,sub:ROLES[r].txt}))),h('h2',{},'Qui gagne ?'),h('p',{},'Le village, s’il élimine tous les loups. Les loups, dès qu’ils sont aussi nombreux que les villageois. Deux amoureux de camps opposés doivent finir seuls en vie.')])}

/* ---------- Réglages d'une partie ---------- */
const stepper=(label,val,min,max,set,o={})=>row(label,{...o,right:h('span',{class:'step'},h('button',{'aria-label':'Moins, '+label,disabled:val<=min,onclick:()=>set(val-1)},icon('moins')),h('b',{},String(val)),h('button',{'aria-label':'Plus, '+label,disabled:val>=max,onclick:()=>set(val+1)},icon('plus')))});
const toggle=(label,on,set,o={})=>row(label,{...o,right:h('span',{class:'sw'}),attr:{role:'switch','aria-checked':String(!!on),disabled:o.off},onclick:()=>set(!on)});
const seg=(items,val,set)=>h('div',{class:'seg'},...items.map(([v,l])=>h('button',{'aria-pressed':String(v===val),onclick:()=>v!==val&&set(v)},l)));
const TIMES=[[0,'Sans'],[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']];
function setup(keep){S.view='setup';const g=S.game,c=CFG[g],re=()=>{keepCfg();setup(true)},set=(k,v,man)=>{c[k]=v;if(man)c.auto=false;re()};
  if(S.mode==='solo'&&!S.players.length)S.players=load('names',[]).map((name,i)=>({id:i,name}));
  if(g==='c')equipes();auto();const body=[h('div',{class:'gap'},seg([['solo','Un seul téléphone'],['multi','Chacun le sien']],S.mode,m=>{if(S.mode==='multi')closeRoom();S.mode=m;save('mode',m);S.players=[];setup(true)}))];
  const room=S.mode==='solo'||S.peer;
  if(S.mode==='multi'&&!S.peer){
    const i=h('input',{class:'field',type:'text',maxlength:16,placeholder:'Ton prénom','aria-label':'Ton prénom',value:load('me',''),autocomplete:'off'});
    const ok=()=>i.value.trim()?openRoom(i.value.trim()):i.focus();i.onkeydown=e=>{if(e.key==='Enter')ok()};
    body.push(h('p',{class:'gap'},'Ton téléphone héberge la partie. Les autres la rejoignent avec un code, sans rien installer.'),i);
    return screen({title:JEUX[g].nom,body,keep,left:back(home),right:h('button',{class:'nav',onclick:()=>rules(g)},'Règles'),foot:[btn('Créer la partie',ok)]})}
  if(S.mode==='multi'){
    if(!S.code)body.push(h('div',{class:'share gap'},h('p',{},'Création de la partie…')));
    else{const qr=h('div',{class:'qr',role:'img','aria-label':'QR code pour rejoindre'}),dessine=()=>{const q=qrcode(0,'M');q.addData(url());q.make();qr.innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true})};
      window.qrcode?dessine():lib('qrcode.js','qrcode').then(dessine,()=>qr.remove());
      body.push(h('div',{class:'share gap'},h('p',{},'Code de la partie'),h('div',{class:'code'},S.code),qr,link('Partager le lien',async()=>{try{if(navigator.share)await navigator.share({title:'Soirée Jeux',url:url()});else{await navigator.clipboard.writeText(url());sheet('Lien copié','Envoie-le à tes amis.')}}catch{}})))}}
  body.push(h('h2',{},S.players.length?plural(S.players.length,'joueur'):'Joueurs'));
  const rows=S.players.map(p=>row(p.name,{icon:'user',sub:S.mode==='multi'?(p.id===0?(g==='l'&&mj()?'Hôte et narrateur, ne joue pas':'Hôte'):p.on?null:'Déconnecté'):null,right:h('span',{class:'fin'},g==='c'&&h('button',{class:'pill e'+p.eq,'aria-label':p.name+' : '+EQ[p.eq]+', changer d’équipe',onclick:()=>{p.eq=p.eq==='b'?'r':'b';persist();re()}},EQ[p.eq]),!(S.mode==='multi'&&p.id===0)&&h('button',{class:'x','aria-label':'Retirer '+p.name,onclick:()=>{if(S.mode==='multi')return kick(p.id);S.players=S.players.filter(x=>x!==p);saveNames();re()}},icon('x')))}));
  if(S.mode==='solo'){const i=h('input',{type:'text',maxlength:16,placeholder:'Ajouter un joueur','aria-label':'Ajouter un joueur',autocomplete:'off',enterkeyhint:'done'});
    const add=()=>{const v=i.value.trim();if(!v)return i.focus();if(S.players.some(p=>p.name.toLowerCase()===v.toLowerCase())){i.select();return}
      S.players.push({id:Math.max(-1,...S.players.map(p=>p.id))+1,name:v});saveNames();re();document.querySelector('.row input').focus({preventScroll:true})};
    i.onkeydown=e=>{if(e.key==='Enter')add()};rows.push(h('div',{class:'row'},icon('plus'),i,h('button',{class:'link',onclick:add},'Ajouter')))}
  body.push(list(...rows));
  const n=nb(g),cap=Math.max(1,Math.ceil(n/2)-1);
  const manches=()=>list(stepper('Manches',c.manches,1,10,v=>set('manches',v),{icon:'reprise'}));
  if(g==='p')body.push(h('h2',{},'Version'),list(...Object.entries(VERSIONS).map(([k,[n,t]])=>row(n,{sub:t,right:h('span',{class:'dot'},icon('check')),attr:{'aria-pressed':String(c.variante===k)},onclick:()=>set('variante',k)}))),
      h('h2',{},'Partie'),list(stepper('Manches',c.manches,1,10,v=>set('manches',v),{icon:'reprise'}),c.variante==='classique'&&toggle('Cumuler les +2 et +4',c.cumul,v=>set('cumul',v),{icon:'couches',sub:'Réponds à un +2 par un autre pour l’envoyer au suivant'})));
  else if(g==='k'){const t=(k,n,i,sub)=>toggle(n,c[k],v=>set(k,v),{icon:i,sub});
    body.push(h('h2',{},'Points pour gagner'),seg([[7,'7'],[8,'8'],[10,'10'],[12,'12']],c.points,v=>set('points',v)),h('p',{class:'small'},'10 pour une partie normale, 7 pour une partie courte.'+(n>4?' À '+n+' joueurs, l’île est plus grande.':'')),
      h('h2',{},'Bonus de 2 points'),list(t('route','Plus longue route','chemin','Au moins 5 routes à la suite'),t('armee','Plus grande armée','epees','Au moins 3 gardes joués'),t('maitre','Maître des ports','ancre','Au moins 3 : village 1, ville 2')),
      h('h2',{},'Règles'),list(t('gentil','Bandit gentil','fantome','Épargne les joueurs à 2 points ou moins'),t('equilibre','Dés équilibrés','des','Moins de malchance'),t('coup','Coup de pouce','cadeau','1 ressource après 4 lancers sans récolter'),n>4&&t('entre','Construire entre les tours','marteau','Moins d’attente à 5 ou 6')),
      h('h2',{},'Nouveautés'),list(t('evts','Événements','meteo','Tempête, grand marché, bonne récolte…'),t('persos','Personnages','perso','Chacun choisit un pouvoir au départ')))}
  else if(g==='d')body.push(h('h2',{},'Fin de la partie'),seg([[0,'1 manche'],[50,'50 points'],[100,'100 points']],c.fin,v=>set('fin',v)),h('p',{class:'small'},c.fin?'On joue des manches jusqu’à ce qu’un joueur atteigne '+c.fin+' points. Le plus petit total gagne.':'Une seule manche. Le plus petit total gagne.'));
  else if(g==='b'){const perso=load('cats',[]);body.push(h('h2',{},'Partie'),manches(),h('h2',{},'Catégories'),h('div',{class:'chips'},...[...CATS,...perso].map(k=>h('button',{'aria-pressed':String(c.cats.includes(k)),onclick:()=>set('cats',c.cats.includes(k)?c.cats.filter(x=>x!==k):[...c.cats,k])},k))),
      h('div',{style:'margin-top:12px'},list(row('Mes catégories',{icon:'crayon',sub:plural(perso.length,'catégorie'),right:icon('droite'),onclick:mesCats}))))}
  else if(g==='c')body.push(h('div',{class:'gap'},btn('Mélanger les équipes',()=>{shuffle(S.players,Math.random).forEach((p,i)=>p.eq=i%2?'r':'b');persist();re()},'alt')),h('p',{class:'small'},'Touche une équipe pour en changer. Les chefs sont tirés au sort à chaque partie.'));
  else if(g==='u'){
    body.push(h('h2',{},'Imposteurs'),list(stepper('Undercover',c.under,0,cap,v=>set('under',v,1),{icon:'agent'}),stepper('Mr White',c.white,0,cap,v=>set('white',v,1),{icon:'aide'})),
      h('p',{class:'small'},c.auto?'Réglage conseillé selon le nombre de joueurs.':link('Revenir au réglage conseillé',()=>set('auto',true))),
      h('h2',{},'Mots'),h('div',{class:'chips'},...Object.keys(MOTS).map(k=>h('button',{'aria-pressed':String(c.cats.includes(k)),onclick:()=>set('cats',c.cats.includes(k)?c.cats.filter(x=>x!==k):[...c.cats,k])},k))),
      h('div',{style:'margin-top:12px'},list(row('Mes mots',{icon:'crayon',sub:plural(load('custom',[]).length,'paire'),right:icon('droite'),onclick:()=>mesPaires('custom','Mes mots','Soleil / Lune\nPrénom / Surnom',30)}))))}
  else{const sp=rolesOn();
    body.push(h('h2',{},'Narrateur'),seg([['site','L’appli'],['joueur','Une personne']],c.narrateur,v=>set('narrateur',v)),
      h('p',{class:'small'},!mj()?'L’appli mène la nuit et tout le monde joue.':S.mode==='multi'?'L’hôte raconte et ne joue pas. La nuit, les joueurs lui montrent leur choix du doigt et il le saisit. Les votes se font sur chaque téléphone.':'Le narrateur garde le téléphone et ne joue pas : ne l’ajoute pas aux joueurs. L’appli lui donne les phrases à lire et retient tout.'));
    body.push(h('h2',{},'Rôles'),list(stepper('Loups-Garous',c.loups,1,Math.max(1,cap),v=>set('loups',v,1),{icon:'loup'}),
      ...SPECIAUX.map(r=>{const off=ROLES[r].solo&&S.mode==='multi'&&!mj();return toggle(ROLES[r].nom,sp.includes(r),v=>{if(!off)set('roles',v?[...c.roles,r]:c.roles.filter(x=>x!==r),1)},{icon:r,off,sub:off?'Avec un seul téléphone ou un vrai narrateur':null})}),
      row('Villageois',{icon:'villageois',right:String(Math.max(0,n-c.loups-sp.length))})),
      h('p',{class:'small'},c.auto?'Composition conseillée selon le nombre de joueurs.':link('Revenir à la composition conseillée',()=>set('auto',true))),
      h('h2',{},'Options'),list(toggle('Capitaine',c.capitaine,v=>set('capitaine',v),{icon:'capitaine',sub:'Élu le premier jour, sa voix compte double'}),!mj()&&toggle('Voix du narrateur',c.voix,v=>set('voix',v),{icon:'bulle',sub:'L’appli annonce la nuit à voix haute'})))}
  if(!'cpdk'.includes(g))body.push(h('h2',{},g==='b'?'Temps pour écrire':'Temps de discussion'),seg(g==='b'?TIMES.slice(1):TIMES,c.timer,v=>set('timer',v)));
  if(S.mode==='multi')body.push(h('div',{class:'gap'},btn('Fermer la partie',()=>{closeRoom();setup()},'red')));
  const pb=problem(g),go=btn('Commencer',()=>launch(g));go.disabled=!!pb||(S.mode==='multi'&&!S.code);
  screen({title:JEUX[g].nom,body,keep,left:back(home),right:h('button',{class:'nav',onclick:()=>rules(g)},'Règles'),foot:[pb&&h('p',{style:'text-align:center;font-size:15px'},pb),go]})}
const saveNames=()=>save('names',S.players.map(p=>p.name));
function mesPaires(cle,titre,ex,max){const t=h('textarea',{class:'field','aria-label':titre,placeholder:ex});t.value=load(cle,[]).map(p=>p.join(' / ')).join('\n');
  sheet(titre,['Une paire par ligne, séparée par une barre oblique.',t],[['Enregistrer',()=>{save(cle,t.value.split('\n').map(l=>l.split('/').map(s=>s.trim().slice(0,max))).filter(p=>p.length===2&&p[0]&&p[1]&&plain(p[0])!==plain(p[1])));setup(true)}],['Annuler',null,'alt']])}
function mesCats(){const t=h('textarea',{class:'field','aria-label':'Mes catégories',placeholder:'Personnage de dessin animé\nMot anglais'});const av=load('cats',[]);t.value=av.join('\n');
  sheet('Mes catégories',['Une catégorie par ligne.',t],[['Enregistrer',()=>{const n=[...new Set(t.value.split('\n').map(s=>s.trim().slice(0,30)).filter(s=>s&&!CATS.includes(s)))];save('cats',n);CFG.b.cats=[...CFG.b.cats.filter(c=>!av.includes(c)||n.includes(c)),...n.filter(c=>!av.includes(c))];keepCfg();setup(true)}],['Annuler',null,'alt']])}
function joinScreen(code=''){S.view='join';if(S.peer)closeRoom();
  const n=h('input',{class:'field',type:'text',maxlength:16,placeholder:'Ton prénom','aria-label':'Ton prénom',value:load('me',''),autocomplete:'off'}),c=h('input',{class:'field',type:'text',maxlength:4,placeholder:'Code à 4 lettres','aria-label':'Code à 4 lettres',value:code,autocapitalize:'characters',autocomplete:'off',style:'text-transform:uppercase'});
  const ok=()=>{const a=n.value.trim(),k=c.value.trim().toUpperCase();if(!a)return n.focus();if(k.length!==4)return c.focus();join(a,k)};
  n.onkeydown=c.onkeydown=e=>{if(e.key==='Enter')ok()};
  screen({title:'Rejoindre une partie',sub:'Demande le code à l’hôte.',body:[h('div',{class:'gap'},n,c)],left:back(()=>{history.replaceState(null,'',location.pathname);home()}),foot:[btn('Rejoindre',ok)]})}

/* Démarrage depuis le cache, mise à jour en fond ; on ne recharge jamais pendant une partie */
const sw=navigator.serviceWorker;let nouveau=false;
const libre=()=>!G&&!guest&&!S.peer&&S.view==='home'&&!document.querySelector('dialog');
const recharge=async()=>{try{await(await sw?.getRegistration())?.update()}catch{}setTimeout(()=>location.reload(),800)};
if(sw){const avant=!!sw.controller;sw.addEventListener('controllerchange',()=>{if(!avant)return;nouveau=true;if(libre())location.reload()});
  addEventListener('load',()=>sw.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!G)r.update().catch(()=>{})})).catch(()=>{}))}
const invite=(new URLSearchParams(location.search).get('code')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
['cfg-i','questions','used-q'].forEach(k=>{try{localStorage.removeItem(k)}catch{}});
if(invite)joinScreen(invite);else{home();askResume()}
