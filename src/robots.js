/* Robots : ils reçoivent la même vue qu'un joueur, rien de plus, et répondent comme lui */
const NOMS_ROBOTS=['Bip','Zig','Turbo','Pixel','Boulon','Radar','Puce','Vega','Écrou','Domo'];
const estBot=id=>!!G?.bots?.has(id),humains=()=>G.ids.filter(i=>!estBot(i)),seul=()=>humains().length===1;
const hz=Math.random,tire1=l=>l[hz()*l.length|0],meilleur=(l,f)=>{let b=null,m=-1/0;for(const x of l){const n=f(x)+hz()*.01;if(n>m){m=n;b=x}}return b};
const facile=()=>S.cfg?.niv==='facile';

/* ---- Plus qu'une ---- */
function robotCartes(v){const oks=v.main.filter(c=>c.ok);if(!oks.length)return{p:1};
  const nb={};for(const c of v.main)if(c.c!=='z')nb[c.c]=(nb[c.c]||0)+1;const J=v.table.joueurs,k=J.findIndex(j=>j.tour),vivants=J.filter(j=>!j.hors),suiv=(()=>{for(let n=1;n<=J.length;n++){const j=J[(k+n*v.table.sens+J.length*9)%J.length];if(!j.hors)return j}})(),danger=suiv&&suiv.n<=2;
  const coul=()=>{const l=v.couleurs.filter(c=>nb[c]);return l.length?meilleur(l,c=>nb[c]):tire1(v.couleurs)};
  const note=c=>{const special=!!c.nom,joker=c.coul||c.c==='z',attaque=/^\+/.test(c.l);let n=(nb[c.c]||0)*1.200;if(joker)n-=v.main.length>2?6:-3;if(special&&!joker)n+=danger?6:1.500;if(attaque&&danger)n+=5;if(/^\d$/.test(c.l))n+=+c.l/12;if(c.reste<v.main.length-1)n+=3;
    if(c.cib&&(c.l==='7'||c.nom==='Échange')){const mn=Math.min(...vivants.filter((j,q)=>!j.tour).map(j=>j.n));n+=v.main.length-1>mn?5:-7}if(c.l==='0'&&suiv&&v.regles==='pitie')n+=v.main.length>suiv.n?-2:2;return n+(facile()?hz()*9:0)};
  const c=meilleur(oks,note),taille=x=>+(/\((\d+)\)$/.exec(x.label)?.[1]||9),cible=c.cib?meilleur(v.cibles,x=>-taille(x)).v:undefined;
  return{k:c.k,...(c.coul?{coul:coul()}:{}),...(c.cib?{cible}:{}),...(hz()<(facile()?.6:.97)?{dit:1}:{})}}

/* ---- Douze ---- */
function robotDouze(v){const c=v.plateaux[0].cartes,cachees=c.filter(x=>x&&x.v==null).length,moi=v.plateaux[0].total+cachees*5,autres=Math.min(...v.plateaux.slice(1).map(p=>p.total+5*p.cartes.filter(x=>x&&x.v==null).length),99);
  /* Points gagnés en posant val à la place i, colonnes comprises */
  const gain=(val,i)=>{const x=c[i];if(!x)return-99;const col=[i%4,i%4+4,i%4+8].filter(k=>k!==i).map(k=>c[k]),memes=col.filter(k=>k?.v===val).length;let n=(x.v??5.200)-val;if(memes===2)n+=3*val;else if(memes===1&&col.some(k=>k&&k.v==null))n+=val*.35;
    if(x.v!=null&&col.filter(k=>k?.v===x.v).length&&x.v>2)n-=x.v*.35;if(x.v==null&&cachees===1&&moi-5+val>autres-1)n-=9;return n+(facile()?hz()*5:0)};
  const best=val=>{const i=meilleur(c.map((x,i)=>i).filter(i=>c[i]),i=>gain(val,i));return{i,n:gain(val,i)}};
  if(v.actions&&!v.place)return best(v.tas).n>=(v.tas<=3?1.500:3.200)?'d':'p';
  const b=best(v.tenue);if(v.place.libre&&b.n<1.300){const l=c.map((x,i)=>x&&x.v==null?i:-1).filter(i=>i>=0);if(l.length>1||l.length&&moi<=autres)return{i:meilleur(l,i=>c.filter((x,k)=>k%4===i%4&&x?.v!=null).length),m:'r'}}
  return{i:b.i,m:'e'}}

/* ---- Nouvelle Île ---- */
const chances=n=>n?6-Math.abs(7-n):0;
/* Tout ce qu'on peut déduire de la vue : sert aux robots et aux conseils de la partie guidée */
function analyse(v){const m=v.ile,I=ileDe(m.t.length),moi=v.moi,nr=v.main?v.main.length:5,prod=Array(nr).fill(0),miens=m.s.filter(s=>s[1]===moi),occ=new Set(m.s.map(s=>s[0])),mesR=new Set(m.r.filter(r=>r[1]===moi).map(r=>r[0])),pris=new Set([...m.r,...(m.x||[])].map(r=>r[0]));
  const bloq=new Set((m.d||[]).filter(d=>/alerte/.test(d[4])).map(d=>+d[0].slice(1))),terre=h=>m.t[h]<6||m.t[h]===7;
  for(const[s,,V]of miens)for(const h of I.som[s].h)if(m.t[h]<5)prod[m.t[h]]+=chances(m.n[h])*(V?2:1);
  const valeur=s=>{let n=0;const vu=new Set();for(const h of I.som[s].h){const t=m.t[h],c=chances(m.n[h]);if(t<5||t===7){n+=c*(bloq.has(h)?.2:1);if(t<5&&!vu.has(t)){vu.add(t);n+=prod[t]?.4:1.700}if(t===7)n+=1.500}}I.ports.forEach((e,k)=>{if(m.p[k]!=null&&[I.are[e].a,I.are[e].b].includes(s))n+=m.p[k]===5?1:prod[m.p[k]]>4?2.200:.7});return n};
  const libre=s=>!occ.has(s)&&!I.som[s].v.some(t=>occ.has(t))&&I.som[s].h.some(terre),places=I.som.map((_,s)=>s).filter(s=>libre(s)&&I.som[s].a.some(e=>mesR.has(e)));
  const mesS=new Set(miens.map(s=>s[0]));for(const e of mesR){mesS.add(I.are[e].a);mesS.add(I.are[e].b)}
  /* Intérêt d'une route : le meilleur carrefour libre qu'elle rapproche */
  const route=e=>{let b=0;for(const s of[I.are[e].a,I.are[e].b]){if(mesS.has(s))continue;if(libre(s))b=Math.max(b,valeur(s)+2);for(const t of I.som[s].v)if(!mesS.has(t)&&libre(t))b=Math.max(b,valeur(t))}return b};
  const C=v.couts,manque=c=>c.map((n,r)=>Math.max(0,n-(v.main?.[r]||0))),nm=c=>somme(manque(c)),R=v.reste||{},dec=v.regles.ext==='decouvreurs',buts=[];
  if(v.main){const vil=miens.filter(s=>!s[2]).length;if(vil&&(R.ville??1)>0)buts.push(['ville',(dec?2.400:3.300)/(nm(C.ville)+.8)]);if(places.length&&(R.village??1)>0)buts.push(['village',3.400/(nm(C.village)+.8)]);if((R.route??1)>0&&!dec)buts.push(['route',(places.length?.5:2.400)/(nm(C.route)+.8)]);if(!/chev|dec/.test(v.regles.ext)&&(R.dev??1)>0)buts.push(['dev',(v.regles.scen==='attaque'&&v.regles.ext==='marchands'&&(m.d||[]).filter(d=>d[1]==='pirate').length?3:1.300)/(nm(C.dev)+.8)])}
  const but=buts.sort((a,b)=>b[1]-a[1])[0]?.[0]||'route',cout=[...C[but]];while(cout.length<nr)cout.push(0);
  return{m,I,prod,miens,occ,valeur,places,route,but,cout,manque:manque(cout),bloq,terre}}
/* Le meilleur échange avec la banque pour atteindre le but, ou null */
function troc(v,A){const t=v.peut?.taux;if(!t)return null;const c=A.manque.findIndex((n,r)=>n>0&&v.stock[r]>0);if(c<0)return null;const l=v.main.map((n,r)=>r).filter(r=>r!==c&&v.main[r]-(A.cout[r]||0)>=t[r]);if(!l.length)return null;const r=l.sort((a,b)=>t[a]-t[b]||v.main[b]-v.main[a])[0],d=v.main.map(()=>0),g=v.main.map(()=>0);d[r]=t[r];g[c]=1;return{a:'banque',d,r:g}}
/* Accepter un échange ? Sans hasard : le jeu peut le recalculer à la reprise */
function robotAccepte(v){const{d,r}=v.recue;if(!r.every((n,q)=>v.main[q]>=n))return false;const A=analyse(v),de=v.joueurs.find(j=>j.tour);if(de&&de.pts>=v.regles.points-2)return false;const avant=somme(A.manque),apres=somme(A.cout.map((n,q)=>Math.max(0,n-(v.main[q]+d[q]-r[q]))));return apres<avant||apres===avant&&somme(d)>somme(r)}
let TOUR={k:null,n:0};
function robotIle(v){const A=analyse(v),{I,m}=A,r=v.regles,dec=r.ext==='decouvreurs',bruit=()=>facile()?hz()*7:hz()*.5,adverses=h=>somme(I.hex[h].s.map(s=>{const b=m.s.find(x=>x[0]===s);return!b?0:b[1]===v.moi?-9:(b[2]?2:1)*(1+v.joueurs[b[1]].pts/4)}));
  const parCle=x=>({s:I.som,e:I.are,h:I.hex})[x[0]][+x.slice(1)],barb=h=>+(m.d||[]).find(d=>d[1]==='pirate'&&d[0]==='h'+h)?.[3]||0;
  if(v.pick)return tire1(v.pick.options).v;
  if(v.libre)return{r:v.libre.map(n=>n>1&&hz()<.5?1:0)};
  if(v.jeter){const q=v.main.map(()=>0);for(let n=v.jeter;n;n--){const k=meilleur(q.map((_,k)=>k).filter(k=>q[k]<v.main[k]),k=>v.main[k]-q[k]-(A.cout[k]||0)*1.500);q[k]++}return{r:q}}
  if(v.prendre){const q=v.stock.map(()=>0);for(let n=v.prendre;n;n--){const k=meilleur(q.map((_,k)=>k).filter(k=>q[k]<v.stock[k]),k=>((A.manque[k]||0)>q[k]?20:0)-(A.prod[k]||0)-(v.main?.[k]||0)*2);q[k]++}return{r:q}}
  if(v.recue)return robotAccepte(v)&&v.choix?.length?v.choix[0].v:null;
  if(v.choix){const pts=c=>{const j=v.joueurs.find(j=>c.label.startsWith(j.nom));return j?j.pts+j.n/20:0};if(/Leurs/.test(v.title)){const o=v.choix.find(c=>/accepte$/.test(c.label));return o?o.v:null}
    if(/voler|prendre une carte|Quel adversaire|espionner|Chez qui|bott/i.test(v.title))return meilleur(v.choix,pts).v;if(/attelage|Jusqu/.test(v.title))return v.choix.at(-1).v==='n'?'n':v.choix[0].v;if(/Vendre|donnes-tu/.test(v.title))return meilleur(v.choix,c=>v.main[c.v]-(A.cout[c.v]||0)*2).v;return v.non&&hz()<.1?null:tire1(v.choix).v}
  if(v.pose){const L=v.lieux,B=v.lieuxB||[];
    if(v.pose==='village')return{s:meilleur(L,s=>A.valeur(s)+bruit())};
    if(v.pose==='route'){const f=e=>A.route(e)+bruit();const l=L.length?meilleur(L,f):null;return B.length&&(!L.length||hz()<.2)?{s:tire1(B),b:1}:{s:l}}
    if(v.pose==='bandit')return{s:meilleur(L,h=>m.t[h]===6?-1+hz()*3:adverses(h)*(1+chances(m.n[h])/2)+bruit())};
    const t=v.title,g=x=>+x.slice(1);
    if(dec){const x=robotMarin(v,A);if(x)return x}
    if(/chariot/.test(t)){const NOM={Château:'chateau',Carrière:'carriere',Verrerie:'sorciere'},k=Object.keys(NOM).find(n=>v.text?.includes(n)&&/^Livre/.test(v.text)),but=(m.d||[]).filter(d=>k?d[1]===NOM[k]:Object.values(NOM).includes(d[1])).map(d=>d[0]),ici=L.find(x=>but.includes(x));if(ici)return{s:ici};
      const D={},f=[];for(const b of but)for(const s of I.hex[g(b)].s){D[s]=0;f.push(s)}while(f.length){const s=f.shift();for(const u of I.som[s].v)if(D[u]==null){D[u]=D[s]+1;f.push(u)}}return{s:meilleur(L,x=>x[0]==='s'?-D[g(x)]:-50)}}
    if(/chevalier/.test(t)&&L[0]?.[0]==='e'){/* Tous les robots visent la même case : celle qui a déjà le plus de défenseurs */
      const pres=h=>(m.d||[]).filter(d=>d[1]==='salvateur'&&d[0][0]==='e'&&I.hex[h].a.includes(+d[0].slice(1))).length,cible=[...I.hex.keys()].filter(barb).sort((a,b)=>(pres(b)-barb(b))-(pres(a)-barb(a))||chances(m.n[b])-chances(m.n[a])||a-b)[0];
      if(cible==null)return v.non?{non:1}:{s:tire1(L)};const h=I.hex[cible],loin=e=>h.a.includes(e)?0:Math.hypot(I.are[e].x-h.x,I.are[e].y-h.y);
      if(/chevaliers$/.test(t)){const l=L.filter(x=>loin(g(x)));return l.length?{s:meilleur(l,x=>-loin(g(x)))}:{non:1}}return{s:meilleur(L,x=>-loin(g(x)))}}
    if(/pillée/.test(t))return{s:meilleur(L,x=>-A.valeur(g(x)))};if(/port/.test(t)||/ville|village/i.test(t))return{s:meilleur(L,x=>x[0]==='s'?A.valeur(g(x))+bruit():0)};
    if(/bandit/.test(t))return{s:meilleur(L,x=>adverses(g(x)))};if(/chameau/.test(t))return{s:meilleur(L,x=>[I.are[g(x)].a,I.are[g(x)].b].filter(s=>m.s.some(b=>b[0]===s&&b[1]===v.moi)).length+hz()*.5)};
    return{s:tire1(L)}}
  const p=v.peut;if(!p)return null;const n=v.coup?.n+'-'+v.moi+(v.special||'');if(TOUR.k!==n)TOUR={k:n,n:0,offre:0,fait:{}};
  const gene=m.b!=null&&m.b>=0&&I.hex[m.b].s.some(s=>m.s.some(b=>b[0]===s&&b[1]===v.moi));
  if(p.des)return p.cartes.includes('garde')&&gene&&!facile()?{a:'carte',t:'garde'}:p.cartes.includes('alchimiste')&&hz()<.4?{a:'carte',t:'alchimiste'}:{a:'des'};
  if(++TOUR.n>(facile()?9:22))return{a:'fin'};
  if(p.ville.length)return{a:'ville',s:meilleur(p.ville,A.valeur)};if(p.village.length)return{a:'village',s:meilleur(p.village,A.valeur)};
  const plus=(p.plus||[]).filter(a=>a.ok&&(!a.lieux||a.lieux.length)),fois=id=>TOUR.fait[id]||0,go=a=>{TOUR.fait[a.id]=fois(a.id)+1;return{a:'plus',id:a.id,...(a.lieux?{s:/^e/.test(a.lieux[0])&&a.id==='pont'?meilleur(a.lieux,x=>A.route(+x.slice(1))):tire1(a.lieux)}:{})}},ai=id=>plus.find(a=>a.id===id);
  if(dec){const x=robotMarin(v,A,go,ai,fois);if(x)return x}
  const mq=somme(A.manque),alerte=+(v.infos?.[0]?.t||'').split('/')[0]||0;
  const PR=[['p0',1],['p1',1],['p2',1],['botte',1],['pont',1],['p7',.9],['p5',A.but==='route'?.8:.2],['p4',mq?.7:.1],['char',fois('char')?0:1],['mieux',.6],['force',fois('force')?0:.7],['actif',alerte>2?.9:.35],['chev',alerte>1||hz()<.3?.6:.15],['promo',.3],['mur',.12],['agir',fois('agir')?0:.12],['achat',mq&&mq<4?.85:0]];
  if(r.scen==='pecheurs'&&r.ext==='marchands')PR.push(['p2',gene?1:0],['p3',.3]);
  for(const[id,pr]of PR){const a=ai(id);if(a&&hz()<pr*(facile()?.55:1)&&!(id==='p2'&&/poissons/.test(a.sub)&&!gene))return go(a)}
  if(p.cartes.length){const t=p.cartes.find(t=>t==='garde'?gene||hz()<.35:t==='recolte'?mq&&mq<=2:t==='routes'?A.places.length===0:t==='monopole'?mq&&hz()<.6:t==='escorte'?hz()<.4:hz()<.75);if(t)return{a:'carte',t}}
  const surplus=c=>c.every((x,q)=>v.main[q]-(A.cout[q]||0)>=x),rte=v.joueurs[v.moi];
  if(p.route.length&&(A.but==='route'||surplus(v.couts.route)||r.route&&!rte.route&&rte.long>=4&&hz()<.5)){const e=meilleur(p.route,A.route);if(A.route(e)>0||hz()<.3)return{a:'route',s:e}}
  if(p.bateau?.length&&(!A.places.length||surplus(v.couts.bateau))&&hz()<.6)return{a:'bateau',s:meilleur(p.bateau,e=>somme(I.are[e].h.map(h=>I.hex[h].z>0&&m.t[h]!==6?3:0))+hz()*2)};
  if(p.dev&&(A.but==='dev'||surplus(v.couts.dev)))return{a:'dev'};
  if(!facile()||hz()<.4){const x=troc(v,A);if(x)return x}
  if(p.offre&&!TOUR.offre&&mq&&mq<=2&&!facile()&&hz()<.3){TOUR.offre=1;const c=A.manque.findIndex(x=>x>0),l=v.main.map((x,q)=>q).filter(q=>q!==c&&v.main[q]>(A.cout[q]||0));if(l.length){const d=v.main.map(()=>0),g=v.main.map(()=>0);d[meilleur(l,q=>v.main[q])]=1;g[c]=1;return{a:'offre',d,r:g}}}
  return{a:'fin'}}
/* Pirates et découvreurs : chaque bateau vise ce que réclame sa cale */
let NAVIRE=null;
function robotMarin(v,A,go,ai,fois){const{I,m}=A,dehors=h=>h<22||h>=38,touche=e=>[...new Set([I.are[e].a,I.are[e].b].flatMap(s=>I.som[s].h))],cases=f=>new Set((m.d||[]).filter(f).map(d=>+d[0].slice(1))),conseil=[...cases(d=>d[1]==='capitaine')][0],rep=cases(d=>d[4]==='bas'&&d[1]==='pirate'),ep=cases(d=>d[1]==='epice'),po=cases(d=>d[1]==='poisson'),nav=(m.d||[]).filter(d=>/^nav/.test(d[4])&&d[2]===v.moi);
  const vise=c=>e=>c.includes('poisson')||c.includes('epice')?touche(e).includes(conseil):c.includes('user')?[I.are[e].a,I.are[e].b].some(s=>!m.s.some(x=>x[0]===s||I.som[s].v.includes(x[0]))&&I.som[s].h.some(h=>m.t[h]<5&&dehors(h))):c.includes('tels')?touche(e).some(h=>rep.has(h)||ep.has(h)):touche(e).some(h=>po.has(h))||[I.are[e].a,I.are[e].b].some(s=>m.s.some(x=>x[0]===s&&x[1]===v.moi&&x[2]));
  const dist=f=>{const d={},q=[];I.are.forEach((_,e)=>{if(f(e)){d[e]=0;q.push(e)}});while(q.length){const e=q.shift();for(const s of[I.are[e].a,I.are[e].b])for(const x of I.som[s].a)if(d[x]==null&&(I.are[x].h.length<2||I.are[x].h.some(dehors))){d[x]=d[e]+1;q.push(x)}}return d},inconnu=()=>dist(e=>touche(e).some(h=>m.t[h]===9));
  if(v.title==='Où va ton bateau ?'){const b=nav.find(b=>b[0]===NAVIRE)||nav[0],c=b?.[5]||[];let d=dist(vise(c));if(!Object.keys(d).length||!c.some(x=>/poi|epi/.test(x))&&hz()<.35)d=inconnu();const l=v.lieux.filter(x=>d[x.slice(1)]!=null);return{s:l.length?meilleur(l,x=>-d[x.slice(1)]):tire1(v.lieux)}}
  if(v.pose)return null;if(!v.peut?.plus)return null;
  for(const id of['cale','colon','equipage','navire']){const a=ai(id);if(a&&fois(id)<4)return go(a)}
  const n=ai('nav');if(n&&fois('nav')<6){const x=go(n);NAVIRE=x.s;return x}const c=ai('chasse');if(c&&!fois('chasse'))return go(c);for(const[id,p]of[['change',.4],['achat',.6]]){const a=ai(id);if(a&&hz()<p)return go(a)}
  const t=troc(v,A);return t||{a:'fin'}}

/* Réponse permise tirée au hasard : le filet de sécurité */
function auHasard(v){const q=()=>hz();if(v.pick){const l=shuffle(v.pick.options,hz).slice(0,v.pick.n||1).map(x=>x.v);return(v.pick.n||1)===1?l[0]??null:l}
  if(v.ile){if(v.choix)return v.choix.length&&!v.recue?tire1(v.choix).v:null;if(v.libre)return{r:v.libre.map(()=>0)};if(v.pose)return v.lieux.length?{s:tire1(v.lieux)}:v.lieuxB?.length?{s:tire1(v.lieuxB),b:1}:{non:1};if(v.jeter||v.prendre){const b=v.jeter?v.main:v.stock,r=b.map(()=>0);for(let n=v.jeter||v.prendre;n;){const k=q()*b.length|0;if(r[k]<b[k]){r[k]++;n--}}return{r}}return v.peut?.des?{a:'des'}:{a:'fin'}}
  if(v.cartes){const l=v.main.filter(c=>c.ok);if(!l.length)return{p:1};const c=tire1(l);return{k:c.k,coul:c.coul?tire1(v.couleurs):undefined,cible:c.cib?tire1(v.cibles).v:undefined}}
  if(v.place){const i=v.plateaux[0].cartes.findIndex(c=>c&&c.v==null);return i>=0?{i,m:'e'}:{i:v.plateaux[0].cartes.findIndex(c=>c),m:'e'}}
  return v.actions?.[0]?.v??null}
function decide(v){let x;try{x=v.ile?robotIle(v):v.pick&&v.table?meilleur(v.pick.options,p=>v.main.filter(c=>c.c===p.v).length).v:v.cartes?robotCartes(v):v.plateaux?robotDouze(v):auHasard(v)}catch(e){console.error('robot',e)}return x!==undefined&&valid(v,x)?x:auHasard(v)}
let VU_LANCER=null;const delaiBot=v=>{if(v.ile){const n=v.coup?v.coup.n+'-'+v.coup.t:null,lance=n!==VU_LANCER&&v.peut?.fin;if(lance)VU_LANCER=n;return lance?2200:v.pose||v.choix||v.jeter||v.prendre?700:950}return v.plateaux?1300:1250};
/* Un seul téléphone : le robot joue à l'écran, sans passer l'appareil */
async function joueBot(id,view,idle){const k=known();if(k)return k.v;const x=decide(view);if(!idle){S.log.push(x??null);persist();return x}
  const j=seul()?humains()[0]:null,v=typeof idle==='function'?idle(j):idle;return open_({pub:true,view:v,bot:{x,d:delaiBot(view)}})}
function reveilleBots(c){if(c.bot)return void setTimeout(()=>settle(c,c.bot.x),c.bot.d);if(!c.pub&&G)for(const i of c.ids)if(estBot(i)&&!(i in c.ans)){const v=c.viewOf(i);setTimeout(()=>{if(S.cur===c&&!c.done&&!(i in c.ans))receive(i,decide(c.viewOf(i)),c.key)},delaiBot(v)+hz()*300)}}
