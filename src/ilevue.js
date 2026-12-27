/* Plateau de Nouvelle Île : dessin SVG et actions */
const NS='http://www.w3.org/2000/svg',sv=(t,p,...k)=>{const e=document.createElementNS(NS,t);for(const a in p)a==='onclick'?e.onclick=p[a]:e.setAttribute(a,p[a]);e.append(...k.filter(x=>x!=null));return e};
const dessinIc=(n,x,y,t,c)=>{const g=sv('svg',{x:x-t/2,y:y-t/2,width:t,height:t,viewBox:'0 0 24 24',class:'ic '+(c||'')});g.innerHTML=ICONS[n];return g};
/* Le relief ne change jamais pendant une partie : dessiné une fois, puis réutilisé */
let FOND={};
function fondIle(m){const k=m.t+'|'+m.n+'|'+m.p;if(FOND.k===k)return FOND.g;const g=sv('g',{});
  ILE.ports.forEach((e,i)=>{const a=ILE.are[e],l=Math.hypot(a.x,a.y),x=a.x*(1+6.6/l),y=a.y*(1+6.6/l),t=m.p[i];for(const s of[a.a,a.b])g.append(sv('line',{x1:x,y1:y,x2:ILE.som[s].x,y2:ILE.som[s].y,class:'quai'}));
    g.append(sv('circle',{cx:x,cy:y,r:4.1,class:'port '+(t<5?'h'+t:'')}));t<5&&g.append(dessinIc(RI[t],x,y-1.1,3.4,'pi'));g.append(sv('text',{x,y:y+(t<5?2.9:1),class:'taux'},t<5?'2:1':'3:1'))});
  ILE.hex.forEach((h,i)=>{g.append(sv('polygon',{points:h.s.map(s=>ILE.som[s].x.toFixed(2)+','+ILE.som[s].y.toFixed(2)).join(' '),class:'hex h'+m.t[i]}));if(m.t[i]<5){g.append(dessinIc(RI[m.t[i]],h.x,h.y-4.6,5.4,'hi'));const f=m.n[i]===6||m.n[i]===8;
    g.append(sv('circle',{cx:h.x,cy:h.y+2.2,r:3.7,class:'jeton'}),sv('text',{x:h.x,y:h.y+3.3,class:'nb'+(f?' fort':'')},String(m.n[i])));const p=6-Math.abs(7-m.n[i]);for(let q=0;q<p;q++)g.append(sv('circle',{cx:h.x+(q-(p-1)/2)*1,cy:h.y+4.6,r:.34,class:'pip'+(f?' fort':'')}))}});
  FOND={k,g};return g}
const DE=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const de=n=>h('span',{class:'de'},...Array.from({length:9},(_,i)=>h('i',{class:DE[n-1].includes(i)?'o':''})));

function drawIle(v,answer,o){
  const m=v.ile,meme=UI.kind==='ile',av=meme?UI.ile:null;let fini=false,mode=null;const envoie=x=>{if(fini||!answer)return;fini=true;answer(x)};monTour(answer&&(v.peut||v.pose||v.jeter||v.choix));
  const pions=sv('g',{}),spots=sv('g',{});
  for(const[e,c]of m.r){const a=ILE.are[e],p=ILE.som[a.a],q=ILE.som[a.b],f=.2,pt={x1:p.x+(q.x-p.x)*f,y1:p.y+(q.y-p.y)*f,x2:q.x+(p.x-q.x)*f,y2:q.y+(p.y-q.y)*f},n=av&&!av.includes('r'+e)?' neuf':'';pions.append(sv('line',{...pt,class:'route b'}),sv('line',{...pt,class:'route j'+c+n}))}
  for(const[s,c,ville]of m.s){const p=ILE.som[s],n=av&&!av.includes('s'+s+ville)?' neuf':'';pions.append(sv('path',{d:ville?'M-3.2 2.6V-1L-1.2-3.4L.8-1V-.6H3.2V2.6Z':'M-2.1 2.1V-.5L0-2.7L2.1-.5V2.1Z',transform:`translate(${p.x} ${p.y})`,class:'bat j'+c+n}))}
  const b=ILE.hex[m.b];pions.append(sv('circle',{cx:b.x+(m.t[m.b]<5?5:0),cy:b.y+(m.t[m.b]<5?-1.5:0),r:2.9,class:'bandit'}),dessinIc('fantome',b.x+(m.t[m.b]<5?5:0),b.y+(m.t[m.b]<5?-1.5:0),3.8,'bi'));
  const svg=sv('svg',{viewBox:'-55 -49 110 98',class:'ile',role:'img','aria-label':'Plateau'},fondIle(m),pions,spots);
  const vise=(quoi,lieux,f)=>{const T=quoi==='route'?ILE.are:quoi==='bandit'?ILE.hex:ILE.som;spots.replaceChildren(...lieux.map(s=>sv('g',{class:'spot '+quoi,role:'button',tabindex:0,'aria-label':'Emplacement '+s,'data-s':s,onclick:()=>f(s)},sv('circle',{cx:T[s].x,cy:T[s].y,r:quoi==='bandit'?8:4.6,class:'zone-tap'}),sv('circle',{cx:T[s].x,cy:T[s].y,r:quoi==='bandit'?5.5:2.5,class:'cercle'}))))};
  const joueurs=h('div',{class:'adversaires'},...v.joueurs.map(j=>h('div',{class:'joueur colon'+(j.tour?' tour':'')},h('span',{},h('i',{class:'pastille j'+j.c}),j.nom,h('strong',{},String(j.pts))),h('b',{},plural(j.n,'carte')+(j.dev?', '+j.dev+' dév.':'')+(j.route?', route '+j.long:'')+(j.armee?', armée '+j.gardes:'')))));
  const foot=[],zone=h('div',{class:'boutons'});
  /* Main : compteurs de ressources, réglables pour défausser ou prendre */
  let sel=[0,0,0,0,0];const regle=answer&&(v.jeter||v.prendre),borne=v.jeter?v.main:v.stock;
  const caisses=v.main?h('div',{class:'caisses'}):null;const majC=()=>caisses&&caisses.replaceChildren(...v.main.map((n,r)=>h(regle?'button':'div',{class:'caisse h'+r+(regle&&sel[r]?' pris':'')+(!regle&&!n?' vide':''),'aria-label':RES[r]+' : '+n,onclick:regle?()=>{const t=somme(sel);if(sel[r]>=borne[r]||t>=regle)sel[r]=0;else sel[r]++;majC()}:null},icon(RI[r]),h('b',{},regle?(v.jeter?sel[r]+'/'+n:'+'+sel[r]):String(n)),h('small',{},RES[r]))));
  let okR;if(regle){okR=btn('Valider',()=>envoie({r:sel}));const m0=majC;zone.append(okR);const maj=()=>{okR.disabled=somme(sel)!==regle;okR.textContent=somme(sel)===regle?(v.jeter?'Défausser':'Prendre'):'Choisis : '+somme(sel)+' sur '+regle};caisses.addEventListener('click',maj);m0();maj()}else majC();
  if(v.pose&&answer)vise(v.pose,v.lieux,s=>envoie({s}));
  const p=answer&&v.peut;
  function principal(){mode=null;spots.replaceChildren();zone.classList.remove('grille');
    if(p.des)zone.replaceChildren(...[btn('Lancer les dés',()=>envoie({a:'des'})),v.dev.length&&btn('Cartes ('+v.dev.length+')',mesCartes,'alt')].filter(Boolean));
    else zone.replaceChildren(btn('Construire',construire,'alt'),btn('Échanger',echanger,'alt'),...(v.dev.length?[btn('Cartes',mesCartes,'alt')]:[]),btn('Finir',()=>envoie({a:'fin'})))}
  function construire(){zone.classList.add('grille');const t=(k,nom,suite)=>{const ok=k==='dev'?p.dev:p[k].length;return h('button',{class:'cout',disabled:!ok,'data-k':k,onclick:suite},h('b',{},nom),h('span',{},...COUTS[k].flatMap((n,r)=>Array.from({length:n},()=>h('i',{class:'h'+r},icon(RI[r]))))),h('small',{},v.reste[k]+' restant'+(v.reste[k]>1?'s':'')))};
    const pl=(k,nom)=>t(k,nom,()=>{mode=k;vise(k,p[k],s=>envoie({a:k,s}));zone.classList.remove('grille');zone.replaceChildren(h('p',{class:'aide'},'Touche un emplacement sur l’île.'),btn('Annuler',principal,'alt'))});
    zone.replaceChildren(pl('route','Route'),pl('village','Village'),pl('ville','Ville'),t('dev','Carte',()=>envoie({a:'dev'})),btn('Retour',principal,'alt'))}
  function echanger(){const d=[0,0,0,0,0],r=[0,0,0,0,0],bq=btn('Avec la banque',()=>{dl.close();envoie({a:'banque',d,r})}),of=btn('Proposer aux joueurs',()=>{dl.close();envoie({a:'offre',d,r})},'alt');
    const maj=()=>{bq.disabled=!banqueOk(d,r,p.taux,v.main,v.stock);of.disabled=!p.offre||!offreOk(d,r,v.main)};
    const lig=(t,mx,sub)=>list(...RES.map((n,k)=>row(n,{icon:RI[k],sub:sub(k),right:h('span',{onclick:maj},stepperBox(n,()=>t[k],x=>t[k]=x,0,mx(k)))})));
    const dl=sheet('Échanger',[h('h2',{},'Je donne'),lig(d,k=>v.main[k],k=>'Tu en as '+v.main[k]+'. Banque : '+p.taux[k]+' contre 1'),h('h2',{},'Je reçois'),lig(r,()=>9,()=>null),h('div',{class:'gap'},bq,of)],[['Annuler',null,'alt']]);maj()}
  function mesCartes(){const c={};v.dev.forEach(t=>c[t]=(c[t]||0)+1);const dl=sheet('Mes cartes',[list(...Object.entries(c).map(([t,n])=>row(DEV[t][0]+(n>1?' × '+n:''),{sub:DEV[t][1],right:t!=='point'&&h('button',{class:'jouer',disabled:!p?.cartes.includes(t),onclick:()=>{dl.close();envoie({a:'carte',t})}},'Jouer')}))),h('p',{class:'small'},'Une seule carte par tour, et jamais le tour où tu l’achètes.')])}
  if(p)principal();
  if(v.choix&&answer){zone.classList.toggle('grille',v.choix.length>2);zone.append(...v.choix.map(c=>btn(c.label+(c.sub?' ('+c.sub+')':''),()=>envoie(c.v))));if(v.non)zone.append(btn(v.non,()=>envoie(null),'alt'))}
  if(caisses)foot.push(caisses);foot.push(zone);
  const mer=h('div',{class:'mer'},svg,v.des&&h('div',{class:'des'+(meme&&UI.des!==String(v.des)?' roule':''),'aria-label':'Dés : '+(v.des[0]+v.des[1])},de(v.des[0]),de(v.des[1])),v.left!=null&&h('span',{class:'chrono'},Math.ceil(v.left/1000)+' s'));
  screen({cls:'ile-jeu',kind:'ile',keep:meme,left:o.left,right:h('span',{class:'barre'},o.skip&&h('button',{class:'nav',onclick:o.skip},'Passer'),h('button',{class:'nav',onclick:()=>rules('k')},'Règles')),body:[...tete({...v,text:v.text||(v.pose?'Touche un emplacement sur l’île.':'')}),joueurs,mer],foot});
  visible(joueurs,joueurs.querySelector('.tour'));
  UI.ile=[...m.r.map(r=>'r'+r[0]),...m.s.map(s=>'s'+s[0]+s[2])];UI.des=v.des?String(v.des):null}
