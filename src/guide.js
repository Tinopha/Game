/* Partie guidée de Nouvelle Île : un perroquet explique chaque étape au moment où elle arrive, puis conseille à chaque tour */
const GUIDE_EXT={
 iles:[['Tu joues avec Les îles. Un bateau se pose comme une route, mais en mer. Ton premier village sur une petite île rapporte 2 points de plus.']],
 chevaliers:[['Ici, une ville donne aussi des marchandises : du papier, du tissu ou de la monnaie. Elles servent à te développer, dans « Actions ».'],['Surveille la pastille avec le bateau, en haut à gauche. À 7, les barbares attaquent. Il faut autant de chevaliers actifs que de villes sur l’île, sinon les moins protégés perdent une ville.'],['Pour te protéger : pose un chevalier (1 laine, 1 minerai), puis active-le avec 1 blé.']],
 pecheurs:[['Un village au bord d’un banc de poissons, sur la côte, pêche quand son numéro sort. Le lac du milieu aussi, sur 2, 3, 11 et 12.'],['Dépense tes poissons dans « Actions » : une ressource pour 4, une route pour 5, une carte pour 7.']],
 rivieres:[['Construire au bord de l’eau rapporte de l’or. Un pont en rapporte 3, et il en faut un pour traverser.'],['Garde un peu d’or : le plus riche gagne 1 point, les plus pauvres en perdent 2. Sinon, 2 or achètent une ressource.']],
 caravanes:[['Quand quelqu’un fonde un village ou une ville, on mise de la laine et du blé en secret. La plus grosse mise place le chameau.'],['Un village entre deux chameaux vaut 1 point de plus : essaie de les attirer chez toi.']],
 attaque:[['Chaque village ou ville construit fait débarquer 3 barbares sur la côte. À 3 sur une case, elle ne rapporte plus rien.'],['Achète des cartes pour poser des chevaliers. À la fin de ton tour, amène-les autour d’une case occupée : il en faut plus que de barbares pour la libérer.']],
 chariots:[['Ton chariot rapporte des points. Dans « Actions », envoie-le chercher une marchandise au Château, à la Carrière ou à la Verrerie.'],['Porte-la ensuite dans la ville demandée : 1 point et de l’or. Le chariot va deux fois plus vite sur les routes.']],
 decouvreurs:[['Ton bateau transporte un colon. Dans « Actions », choisis « Naviguer » : dès qu’il touche une case « ? », elle se dévoile.'],['Trouve une terre, puis « Débarquer » pour y fonder un village. Pour un nouveau colon ou un équipage, ramène un bateau vide à côté d’un de tes ports.'],['Trois missions rapportent des points : repaires, poisson et épices. Le poisson et les épices se livrent à la case à la couronne.']]};
const NOMS_BUT={ville:'une ville',village:'un village',route:'une route',dev:'une carte'};
/* Les conseils à montrer, dans l'ordre ; chacun ne s'affiche qu'une fois par joueur */
function etapesGuide(v){const r=v.regles,p=v.peut,t=v.title||'',l=[],add=(k,x)=>l.push([k,x]),mode=r.ext==='marchands'?r.scen:r.ext,dec=mode==='decouvreurs';
  if(v.pose||p)add('but','Bienvenue ! Le but : être le premier à '+r.points+' points. '+(dec?'Un village vaut 1 point, un port 2.':'Un village vaut 1 point, une ville 2.')+' Je t’explique le reste au fur et à mesure.');
  if(v.pose&&/^Premier|premier port/.test(t))add('v1','Touche un coin entre plusieurs cases : tu récolteras ce qu’elles donnent. Plus il y a de points sous un numéro, plus il sort souvent. Les emplacements dorés sont les meilleurs.');
  if(v.pose==='route'&&/sa route/.test(t))add('r1','Une route part de ton village. Dirige-la vers un coin intéressant : ton prochain village devra être au bout de tes routes, à deux chemins au moins des autres.');
  if(v.pose&&/^Second|première ville|^Ton village/.test(t))add('v2','Ce second bâtiment te donne tout de suite ses ressources. Cherche des cases que tu n’as pas encore : il faut un peu de tout.');
  if(p?.des)add('des','À toi ! Lance les dés. Toutes les cases qui portent ce numéro donnent une ressource à ceux qui y ont un village.');
  if(v.jeter)add('jeter','Un 7 est sorti et tu as trop de cartes : tu dois en rendre la moitié. Garde celles qui servent à ta prochaine construction.');
  if(v.pose==='bandit')add('bandit','Place le bandit sur une case qui sert aux autres : elle ne rapportera plus rien, et tu voles une carte à un joueur autour.');
  if(v.recue)add('recue','On te propose un échange. Accepte s’il te rapproche d’une construction.');
  if(p?.fin&&!v.special){if(v.coup?.t!==7)add('recolte','Les cases entourées de blanc viennent de rapporter. Tes ressources sont en bas : les chiffres verts montrent ce que tu as gagné.');
    add('bati','« Construire » montre ce que coûte chaque chose. Au début, vise un nouveau village ou une ville : plus tu en as, plus tu récoltes.');
    if(p.taux)add('ech','Il te manque une ressource ? « Échanger » : la banque prend '+(dec?3:4)+' cartes identiques contre 1, moins si tu as un port. Tu peux aussi proposer aux autres joueurs.');
    (GUIDE_EXT[mode]||[]).forEach(([x],k)=>add('x'+k,x));
    if(v.dev?.length)add('cartes',mode==='chevaliers'?'Tu as une carte de progrès. Elle se joue dans « Cartes », après le lancer.':'Tu as une carte. Elle se joue dans « Cartes », à partir de ton prochain tour, une seule fois par tour.');
    if(v.joueurs[v.moi]?.pts>=r.points-2)add('fin','Tu y es presque ! Encore un ou deux points. Regarde aussi où en sont les autres, en haut.')}
  return l}
function conseilTour(v){const p=v.peut;if(!p?.fin||v.special)return null;
  if(p.ville.length)return v.regles.ext==='decouvreurs'?'Tu peux bâtir un port, dans « Construire » : 1 point de plus.':'Tu peux bâtir une ville, dans « Construire » : 1 point de plus et une double récolte.';if(p.village.length)return'Tu peux fonder un village, dans « Construire » : 1 point de plus.';
  const A=analyse(v),mq=somme(A.manque);const utile=(p.plus||[]).find(a=>a.ok&&(!a.lieux||a.lieux.length)&&/^(cale|colon|char|pont|p[0-2]|equipage|nav)$/.test(a.id)&&!(a.id==='p2'&&/poissons/.test(a.sub)));if(utile)return'Dans « Actions », essaie « '+utile.label+' ».';
  if(!mq&&A.but==='route'&&p.route.length)return'Tu peux construire une route pour atteindre un nouvel emplacement.';if(!mq&&A.but==='dev'&&p.dev)return'Tu peux acheter une carte, dans « Construire ».';
  const x=troc(v,A);if(x)return'Vise '+NOMS_BUT[A.but]+' : échange '+listeRes(x.d)+' contre '+listeRes(x.r)+' avec la banque.';
  return mq?'Vise '+NOMS_BUT[A.but]+'. Il te manque '+listeRes(A.manque)+'. Propose un échange, ou finis ton tour.':'Rien de pressé : tu peux finir ton tour.'}
const GUIDE={id:null,vus:new Set(),off:false,tu:null};
function bulleGuide(v,cle,montre){if(!v.regles?.guide)return null;const id=(cle||'').split('-')[0];if(id&&GUIDE.id!==id){GUIDE.id=id;GUIDE.vus=new Set();GUIDE.off=false;GUIDE.tu=null}if(GUIDE.off)return null;
  const box=h('div',{class:'guide',role:'status'}),k=x=>v.moi+':'+x,tour=v.coup?.n+'-'+v.moi;
  const dessine=()=>{const e=etapesGuide(v).find(([c])=>!GUIDE.vus.has(k(c))),c=!e&&GUIDE.tu!==tour&&conseilTour(v);box.hidden=!e&&!c;montre(!!e);if(box.hidden)return;
    box.className='guide'+(e?'':' court');box.replaceChildren(vig('guide'),h('div',{},h('p',{},e?e[1]:c),h('div',{class:'ligne'},h('button',{class:'jouer',onclick:()=>{if(e)GUIDE.vus.add(k(e[0]));else GUIDE.tu=tour;dessine()}},e?'Compris':'OK'),e&&h('button',{class:'link',onclick:()=>{GUIDE.off=true;box.hidden=true;montre(false);document.querySelectorAll('.conseille').forEach(x=>x.classList.remove('conseille'))}},'Couper le guide'))))};
  dessine();return box}
/* Les trois meilleurs emplacements, en doré */
function dores(v,quoi,lieux){if(!v.regles?.guide||GUIDE.off||lieux.length<4)return[];const A=analyse(v),lib=typeof lieux[0]==='string';if(lib&&lieux[0][0]!=='s'||quoi==='bandit'||quoi==='libre'&&!/port|village|ville/i.test(v.title))return[];const f=quoi==='route'?A.route:A.valeur;return[...lieux].sort((a,b)=>f(lib?+b.slice(1):b)-f(lib?+a.slice(1):a)).slice(0,3)}
