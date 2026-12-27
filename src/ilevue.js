/* Plateau de Nouvelle Île : dessin SVG et actions */
const NS='http://www.w3.org/2000/svg',sv=(t,p,...k)=>{const e=document.createElementNS(NS,t);for(const a in p)a==='onclick'?e.onclick=p[a]:e.setAttribute(a,p[a]);e.append(...k.filter(x=>x!=null));return e};
const dessinIc=(n,x,y,t,c)=>{const g=sv('svg',{x:x-t/2,y:y-t/2,width:t,height:t,viewBox:'0 0 24 24',class:'ic '+(c||'')});g.innerHTML=ICONS[n];return g};
/* Le relief ne change jamais pendant une partie : dessiné une fois, puis réutilisé */
let FOND={};
function fondIle(m){const I=ileDe(m.t.length),k=m.t+'|'+m.n+'|'+m.p;if(FOND.k===k)return FOND.g;const g=sv('g',{});
  I.ports.forEach((e,i)=>{const a=I.are[e],l=Math.hypot(a.x,a.y),x=a.x*(1+6.6/l),y=a.y*(1+6.6/l),t=m.p[i];for(const s of[a.a,a.b])g.append(sv('line',{x1:x,y1:y,x2:I.som[s].x,y2:I.som[s].y,class:'quai'}));
    g.append(sv('circle',{cx:x,cy:y,r:4.1,class:'port '+(t<5?'h'+t:'')}));t<5&&g.append(dessinIc(RI[t],x,y-1.1,3.4,'pi'));g.append(sv('text',{x,y:y+(t<5?2.9:1),class:'taux'},t<5?'2:1':'3:1'))});
  const poly=(h,i)=>sv('polygon',{points:h.s.map(s=>I.som[s].x.toFixed(2)+','+I.som[s].y.toFixed(2)).join(' '),class:'hex h'+m.t[i]});
  /* La mer d'abord, sous les ports et les côtes */
  g.prepend(...I.hex.map((h,i)=>m.t[i]===6?poly(h,i):null).filter(Boolean));
  I.hex.forEach((h,i)=>{if(m.t[i]===6)return;g.append(poly(h,i));if(m.t[i]!==5){g.append(dessinIc(m.t[i]===7?'or':RI[m.t[i]],h.x,h.y-4.6,5.4,'hi'));const f=m.n[i]===6||m.n[i]===8;
    g.append(sv('circle',{cx:h.x,cy:h.y+2.2,r:3.7,class:'jeton'}),sv('text',{x:h.x,y:h.y+3.3,class:'nb'+(f?' fort':'')},String(m.n[i])));const p=6-Math.abs(7-m.n[i]);for(let q=0;q<p;q++)g.append(sv('circle',{cx:h.x+(q-(p-1)/2)*1,cy:h.y+4.6,r:.34,class:'pip'+(f?' fort':'')}))}});
  FOND={k,g};return g}
const DE=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const de=n=>h('span',{class:'de'},...Array.from({length:9},(_,i)=>h('i',{class:DE[n-1].includes(i)?'o':''})));

function drawIle(v,answer,o){
  document.querySelectorAll('dialog.echange').forEach(d=>d.close());
  const m=v.ile,I=ileDe(m.t.length),meme=UI.kind==='ile',av=meme?UI.ile:null;let fini=false,mode=null;const envoie=x=>{if(fini||!answer)return;fini=true;answer(x)};monTour(answer&&(v.peut||v.pose||v.jeter||v.choix));
  const pions=sv('g',{}),spots=sv('g',{});
  for(const[e,c]of m.r){const a=I.are[e],p=I.som[a.a],q=I.som[a.b],f=.2,pt={x1:p.x+(q.x-p.x)*f,y1:p.y+(q.y-p.y)*f,x2:q.x+(p.x-q.x)*f,y2:q.y+(p.y-q.y)*f},n=av&&!av.includes('r'+e)?' neuf':'';pions.append(sv('line',{...pt,class:'route b'}),sv('line',{...pt,class:'route j'+c+n}))}
  for(const[e,c]of m.x||[]){const a=I.are[e],p=I.som[a.a],q=I.som[a.b],n=av&&!av.includes('x'+e)?' neuf':'';pions.append(sv('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,class:'sillage j'+c}),sv('path',{d:'M-3 .5H3L1.9 2.5H-1.9ZM-.3-.1V-3.4L2.4-.1ZM-.9-.1V-2.6L-2.5-.1Z',transform:`translate(${a.x} ${a.y})`,class:'bat j'+c+n}))}
  for(const[s,c,ville]of m.s){const p=I.som[s],n=av&&!av.includes('s'+s+ville)?' neuf':'';pions.append(sv('path',{d:ville?'M-3.2 2.6V-1L-1.2-3.4L.8-1V-.6H3.2V2.6Z':'M-2.1 2.1V-.5L0-2.7L2.1-.5V2.1Z',transform:`translate(${p.x} ${p.y})`,class:'bat j'+c+n}))}
  if(m.pi!=null){const q=I.hex[m.pi];pions.append(sv('circle',{cx:q.x,cy:q.y,r:4,class:'bandit'}),dessinIc('pirate',q.x,q.y,5,'bi'))}
  const b=I.hex[m.b];pions.append(sv('circle',{cx:b.x+(m.t[m.b]!==5?5:0),cy:b.y+(m.t[m.b]!==5?-1.5:0),r:2.9,class:'bandit'}),dessinIc('fantome',b.x+(m.t[m.b]!==5?5:0),b.y+(m.t[m.b]!==5?-1.5:0),3.8,'bi'));
  const svg=sv('svg',{viewBox:{19:'-55 -49 110 98',30:'-64 -63.5 128 127',49:'-53 -71 106 142',60:'-64 -86 128 172'}[m.t.length],class:'ile',role:'img','aria-label':'Plateau'},fondIle(m),pions,spots);
  /* Avec la loupe, amène un emplacement à l'écran si aucun n'est visible */
  const montre=()=>{if(!UI.loupe||!svg.isConnected)return;const c=plan.getBoundingClientRect(),l=[...spots.children].map(s=>s.lastChild.getBoundingClientRect()).map(r=>[r.left+r.width/2-c.left,r.top+r.height/2-c.top]);if(!l.length||l.some(([x,y])=>x>12&&y>12&&x<c.width-12&&y<c.height-12))return;UI.plan=[(l[0][0]+plan.scrollLeft)/plan.scrollWidth,(l[0][1]+plan.scrollTop)/plan.scrollHeight];cadre()};
  const vise=(quoi,lieux,f)=>{setTimeout(montre,150);const T=quoi==='route'?I.are:quoi==='bandit'?I.hex:I.som;spots.replaceChildren(...lieux.map(s=>sv('g',{class:'spot '+quoi,role:'button',tabindex:0,'aria-label':'Emplacement '+s,'data-s':s,onclick:()=>f(s)},sv('circle',{cx:T[s].x,cy:T[s].y,r:quoi==='bandit'?8:4.6,class:'zone-tap'}),sv('circle',{cx:T[s].x,cy:T[s].y,r:quoi==='bandit'?5.5:2.5,class:'cercle'}))))};
  const joueurs=h('div',{class:'adversaires'},...v.joueurs.map(j=>h('button',{class:'joueur colon'+(j.tour?' tour':''),onclick:()=>fiche(j)},h('span',{},h('i',{class:'pastille j'+j.c}),j.nom,h('strong',{},String(j.pts))),h('b',{},plural(j.n,'carte')+(j.dev?', '+j.dev+' dév.':'')+(j.route?', route '+j.long:'')+(j.armee?', armée '+j.gardes:'')+(j.maitre?', ports '+j.ports:'')))));
  function fiche(j){sheet(j.nom,[j.perso&&h('p',{},PERSOS[j.perso][0]+' : '+nav(PERSOS[j.perso][1],v.regles.iles)),list(row('Points visibles',{right:String(j.pts)}),row('Cartes en main',{right:String(j.n)}),row('Cartes développement',{right:String(j.dev)}),row('Plus longue suite de routes',{right:String(j.long),sub:j.route?'Bonus de 2 points':null}),row('Gardes joués',{right:String(j.gardes),sub:j.armee?'Bonus de 2 points':null}),v.regles.iles&&row('Îles découvertes',{right:String(j.iles),sub:j.iles?'Bonus de '+2*j.iles+' points':'2 points pour ton premier village sur chaque petite île'}),v.regles.maitre&&row('Ports',{right:String(j.ports),sub:j.maitre?'Bonus de 2 points':'Un village compte 1, une ville compte 2'}))].filter(Boolean))}
  const foot=[],zone=h('div',{class:'boutons'});
  /* Main : compteurs de ressources, réglables pour défausser ou prendre */
  let sel=[0,0,0,0,0];const regle=answer&&(v.jeter||v.prendre),borne=v.jeter?v.main:v.stock;
  const caisses=v.main?h('div',{class:'caisses'}):null;const majC=()=>caisses&&caisses.replaceChildren(...v.main.map((n,r)=>h(regle?'button':'div',{class:'caisse h'+r+(regle&&sel[r]?' pris':'')+(!regle&&!n?' vide':''),'aria-label':RES[r]+' : '+n,onclick:regle?()=>{const t=somme(sel);if(sel[r]>=borne[r]||t>=regle)sel[r]=0;else sel[r]++;majC()}:null},icon(RI[r]),h('b',{},regle?(v.jeter?sel[r]+'/'+n:'+'+sel[r]):String(n)),h('small',{},RES[r]))));
  let okR;if(regle){okR=btn('Valider',()=>envoie({r:sel}));const m0=majC;zone.append(okR);const maj=()=>{okR.disabled=somme(sel)!==regle;okR.textContent=somme(sel)===regle?(v.jeter?'Défausser':'Prendre'):'Choisis : '+somme(sel)+' sur '+regle};caisses.addEventListener('click',maj);m0();maj()}else majC();
  if(v.pose&&answer){const R=v.lieux,X=v.lieuxB||[];if(R.length&&X.length){let mer=false;const b1=h('button',{onclick:()=>va(false)},'Route'),b2=h('button',{onclick:()=>va(true)},'Bateau'),va=x=>{mer=x;b1.setAttribute('aria-pressed',!mer);b2.setAttribute('aria-pressed',mer);vise('route',mer?X:R,s=>envoie(mer?{s,b:1}:{s}))};zone.append(h('div',{class:'seg'},b1,b2));va(false)}
    else vise(v.pose,R.length?R:X,s=>envoie(R.length?{s}:{s,b:1}))}
  const p=answer&&v.peut;
  function principal(){mode=null;spots.replaceChildren();zone.classList.remove('grille');
    if(p.des)zone.replaceChildren(...[btn('Lancer les dés',()=>envoie({a:'des'})),v.dev.length&&btn('Cartes ('+v.dev.length+')',mesCartes,'alt')].filter(Boolean));
    else zone.replaceChildren(btn('Construire',construire,'alt'),...(p.taux?[btn('Échanger',echanger,'alt')]:[]),...(v.dev.length?[btn('Cartes',mesCartes,'alt')]:[]),btn(v.special?'Passer':'Finir',()=>envoie({a:'fin'})))}
  function construire(){zone.classList.add('grille');const t=(k,nom,suite)=>{const ok=k==='dev'?p.dev:p[k].length;return h('button',{class:'cout',disabled:!ok,'data-k':k,onclick:suite},h('b',{},nom),h('span',{},...v.couts[k].flatMap((n,r)=>Array.from({length:n},()=>h('i',{class:'h'+r},icon(RI[r]))))),h('small',{},v.reste[k]+' restant'+(v.reste[k]>1?'s':'')))};
    const pl=(k,nom)=>t(k,nom,()=>{mode=k;vise(k==='bateau'?'route':k,p[k],s=>envoie({a:k,s}));zone.classList.remove('grille');zone.replaceChildren(h('p',{class:'aide'},'Touche un emplacement sur l’île.'),btn('Annuler',principal,'alt'))});
    const aide=t=>{zone.classList.remove('grille');zone.replaceChildren(h('p',{class:'aide'},t),btn('Annuler',principal,'alt'))};
    const dep=()=>{aide('Touche le bateau à déplacer.');vise('route',p.bouge.map(m=>m[0]),f=>{aide('Touche sa nouvelle place.');vise('route',p.bouge.find(m=>m[0]===f)[1],v=>envoie({a:'bouge',s:f,v}))})};
    zone.replaceChildren(...[pl('route','Route'),v.regles.iles&&pl('bateau','Bateau'),pl('village','Village'),pl('ville','Ville'),t('dev','Carte',()=>envoie({a:'dev'})),v.regles.iles&&h('button',{class:'cout',disabled:!p.bouge?.length,'data-k':'bouge',onclick:dep},h('b',{},'Déplacer'),h('span',{},'Un bateau'),h('small',{},'Une fois par tour')),btn('Retour',principal,'alt')].filter(Boolean))}
  function echanger(){const d=[0,0,0,0,0],r=[0,0,0,0,0],bq=btn('Avec la banque',()=>{dl.close();envoie({a:'banque',d,r})}),of=btn('Proposer aux joueurs',()=>{dl.close();envoie({a:'offre',d,r})},'alt');
    const maj=()=>{bq.disabled=!banqueOk(d,r,p.taux,v.main,v.stock);of.disabled=!p.offre||!offreOk(d,r,v.main)};
    const lig=(t,mx,sub)=>list(...RES.map((n,k)=>row(n,{icon:RI[k],sub:sub(k),right:h('span',{onclick:maj},stepperBox(n,()=>t[k],x=>t[k]=x,0,mx(k)))})));
    const dl=sheet('Échanger',[h('h2',{},'Je donne'),lig(d,k=>v.main[k],k=>'Tu en as '+v.main[k]+'. Banque : '+p.taux[k]+' contre 1'),h('h2',{},'Je reçois'),lig(r,()=>9,()=>null),h('div',{class:'gap'},bq,of)],[['Annuler',null,'alt']]);dl.classList.add('echange');maj()}
  /* Contre-offre : on part de la proposition reçue */
  function contre(){const d=v.recue.r.map((n,k)=>Math.min(n,v.main[k])),r=[...v.recue.d],ok=btn('Envoyer',()=>{dl.close();envoie({d:r,r:d})}),maj=()=>ok.disabled=!offreOk(d,r,v.main);
    const lig=(t,mx,sub)=>list(...RES.map((n,k)=>row(n,{icon:RI[k],sub:sub(k),right:h('span',{onclick:maj},stepperBox(n,()=>t[k],x=>t[k]=x,0,mx(k)))})));
    const dl=sheet('Contre-offre',[h('p',{},v.text),h('h2',{},'Je donne'),lig(d,k=>v.main[k],k=>'Tu en as '+v.main[k]),h('h2',{},'Je reçois'),lig(r,()=>9,()=>null),h('div',{class:'gap'},ok)],[['Annuler',null,'alt']]);dl.classList.add('echange');maj()}
  function mesCartes(){const c={};v.dev.forEach(t=>c[t]=(c[t]||0)+1);const dl=sheet('Mes cartes',[list(...Object.entries(c).map(([t,n])=>row(DEV[t][0]+(n>1?' × '+n:''),{sub:DEV[t][1],right:t!=='point'&&h('button',{class:'jouer',disabled:!p?.cartes.includes(t),onclick:()=>{dl.close();envoie({a:'carte',t})}},'Jouer')}))),h('p',{class:'small'},'Une seule carte par tour, et jamais le tour où tu l’achètes.')])}
  if(p)principal();
  if(v.choix&&answer){const col=v.choix.some(c=>c.sub?.length>14);zone.classList.toggle('colonne',col);zone.classList.toggle('grille',!col&&v.choix.length>2);zone.append(...v.choix.map(c=>{const b=btn(c.label+(c.sub&&!col?' ('+c.sub+')':''),()=>envoie(c.v));if(col&&c.sub)b.append(h('small',{},c.sub));return b}));if(v.contre)zone.append(btn('Contre-offre',contre,'alt'));if(v.non)zone.append(btn(v.non,()=>envoie(null),'alt'))}
  if(caisses)foot.push(caisses);foot.push(zone);
  const fin=Date.now()+(v.left||0),chrono=v.left!=null&&h('span',{class:'chrono',role:'timer'}),maj=()=>chrono.textContent=Math.max(0,Math.ceil((fin-Date.now())/1000))+' s';if(chrono)maj();
  /* Loupe : l'île agrandie se déplace au doigt */
  if(!meme)UI.loupe=false;const grand=m.t.length>19,plan=h('div',{class:'plan'+(grand&&UI.loupe?' loupe':'')},svg),lb=grand&&h('button',{class:'nav','aria-label':'Agrandir ou réduire l’île',onclick:()=>{UI.loupe=!UI.loupe;plan.classList.toggle('loupe',UI.loupe);lb.replaceChildren(icon(UI.loupe?'loupeM':'loupe'));UI.plan=[.5,.5];cadre()}},icon(UI.loupe?'loupeM':'loupe'));
  /* On retient le centre de la vue, pour le retrouver au tour suivant */
  let pret=false;const cadre=()=>{if(!UI.loupe)return;const[x,y]=UI.plan||[.5,.5];pret=false;plan.scrollLeft=x*plan.scrollWidth-plan.clientWidth/2;plan.scrollTop=y*plan.scrollHeight-plan.clientHeight/2;setTimeout(()=>pret=true,80)};
  plan.onscroll=()=>{if(pret)UI.plan=[(plan.scrollLeft+plan.clientWidth/2)/plan.scrollWidth,(plan.scrollTop+plan.clientHeight/2)/plan.scrollHeight]};
  const mer=h('div',{class:'mer'},plan,v.des&&h('div',{class:'des'+(meme&&UI.des!==String(v.des)?' roule':''),'aria-label':'Dés : '+(v.des[0]+v.des[1])},de(v.des[0]),de(v.des[1])),h('div',{class:'coin-g'},v.evt&&h('button',{class:'evt'+(UI.evt!==v.evt.k+v.evt.r?' neuf':''),onclick:()=>sheet(EVTS[v.evt.k][0],[evtTxt(v.evt,v.regles.iles)+'\n\nValable jusqu’à la fin de ce tour de table.'])},icon('meteo'),EVTS[v.evt.k][0]),chrono));
  screen({cls:'ile-jeu',kind:'ile',keep:meme,left:o.left,right:h('span',{class:'barre'},lb,o.skip&&h('button',{class:'nav',onclick:o.skip},'Passer'),h('button',{class:'nav',onclick:()=>rules('k',v.regles)},'Règles')),body:[...tete({...v,text:v.text||(v.pose?'Touche un emplacement sur l’île.':'')}),joueurs,mer],foot});
  visible(joueurs,joueurs.querySelector('.tour'));
  /* Petit écran : loupe activée d'office si les emplacements seraient trop petits */
  if(!meme&&grand&&Math.min(plan.clientWidth/svg.viewBox.baseVal.width,plan.clientHeight/svg.viewBox.baseVal.height)<1.9)lb.click();
  cadre();if(grand&&window.ResizeObserver)new ResizeObserver(cadre).observe(plan);
  if(chrono)tick=setInterval(maj,500);UI.evt=v.evt?v.evt.k+v.evt.r:null;
  UI.ile=[...m.r.map(r=>'r'+r[0]),...m.s.map(s=>'s'+s[0]+s[2]),...(m.x||[]).map(x=>'x'+x[0])];UI.des=v.des?String(v.des):null}
