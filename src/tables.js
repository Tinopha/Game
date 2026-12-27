/* Écrans de jeu de cartes : tapis, main en éventail, gestes et animations */
const UI={kind:null,main:null,tas:null,scroll:0,plateaux:{},tour:false};
const calme=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const cle=c=>c.c+c.l+c.nom;
function vole(el,cible,fin){const a=el.getBoundingClientRect(),b=cible?.getBoundingClientRect();if(!b||calme())return fin();
  const g=el.cloneNode(true);g.className+=' vole';Object.assign(g.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});document.body.append(g);el.style.visibility='hidden';
  const an=g.animate([{transform:el.dataset.dy?`translateY(${el.dataset.dy}px)`:'none'},{transform:`translate(${b.left-a.left+(b.width-a.width)/2}px,${b.top-a.top+(b.height-a.height)/2}px) scale(${b.width/a.width})`}],{duration:240,easing:'cubic-bezier(.2,.7,.2,1)'});
  an.onfinish=an.oncancel=()=>{setTimeout(()=>g.remove(),60);fin()}}
const barre=(v,o)=>h('span',{class:'barre'},o.skip&&h('button',{class:'nav',onclick:o.skip},'Passer'),h('button',{class:'nav',onclick:()=>rules(v.table?'p':'d',v.regles)},'Règles'));
const tete=v=>[h('h1',{tabindex:-1,class:'titre'},v.title),h('p',{class:'journal','aria-live':'polite'},v.text||(v.cartes?'Fais glisser ta main, puis lance une carte vers le haut pour la jouer.':''))];
function monTour(oui){if(oui&&!UI.tour)navigator.vibrate?.(40);UI.tour=!!oui}
function visible(z,el){if(z&&el)z.scrollLeft=el.offsetLeft-(z.clientWidth-el.offsetWidth)/2}
/* Glisser à la souris et à la molette sur ordinateur */
function glisse(z){let x=null,s=0;z.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){z.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
  z.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){x=e.clientX;s=z.scrollLeft}});
  z.addEventListener('pointermove',e=>{if(!e.buttons)x=null;if(x!=null)z.scrollLeft=s-(e.clientX-x)})}

function drawTable(v,answer,o){
  const t=v.table,meme=UI.kind==='tapis',jouable=v.cartes&&answer;let sel=null,dit=false,fini=false;
  const envoie=x=>{if(fini||!answer)return;fini=true;answer(x)};monTour(answer&&(v.cartes||v.pick));
  const joueurs=h('div',{class:'adversaires'},...t.joueurs.map((j,i)=>[i>0&&h('i',{'aria-hidden':'true'},t.sens>0?'›':'‹'),h('div',{class:'joueur'+(j.tour?' tour':'')+(j.hors?' hors':'')+(j.n===1&&!j.hors?' un':'')},avatar(j.nom),h('span',{},j.nom),h('b',{},j.hors?'Éliminé':plural(j.n,'carte')))]).flat());
  const tas=carte(t.tas,null,'tas');if(meme&&UI.tas&&UI.tas!==cle(t.tas)+t.joueurs.map(j=>j.n))tas.classList.add('pose');
  const peutPiocher=jouable&&v.passe&&/^Piocher/.test(v.passe);
  const pile=h(peutPiocher?'button':'div',{class:'carte dos pile'+(peutPiocher?' active':''),onclick:peutPiocher?()=>envoie({p:1}):null,'aria-label':'Pioche, '+t.pioche+' cartes'},h('b',{},t.dette?'+'+t.dette:String(t.pioche)),h('small',{},peutPiocher?'Piocher':'Pioche'));
  const fleches=h('div',{class:'sens'+(t.sens<0?' inv':''),'aria-hidden':'true'});fleches.innerHTML='<svg viewBox="0 0 200 200"><path d="M38 62A72 72 0 0 1 162 62M162 138A72 72 0 0 1 38 138"/><path class="pte" d="M168 44l-3 22-20-10zM32 156l3-22 20 10z"/></svg>';
  const centre=h('div',{class:'milieu'},pile,tas),tapis=h('div',{class:'tapis '+(t.coul?'c-'+t.coul:'')},t.coul&&h('span',{class:'nomcoul'},TEINTE[t.coul]),fleches,centre);
  const choix=(titre,...b)=>{tapis.querySelector('.choisir')?.remove();tapis.append(h('div',{class:'choisir'},h('p',{},titre),...b,v.pick?null:link('Annuler',()=>tapis.querySelector('.choisir').remove())))};
  const roue=(cs,f)=>h('div',{class:'roue'},...cs.map(c=>h('button',{class:'c-'+c,onclick:()=>f(c)},symbole(c,'mini'),TEINTE[c])));
  const foot=[],b=jouable&&btn('Jouer',()=>joue(sel));
  /* Jouer : couleur ou cible si besoin, puis la carte s'envole vers le tas */
  function joue(c,x={}){if(!c||fini)return;choisit(c);
    if(c.cib&&x.cible==null)return choix(c.l==='7'||c.nom==='Échange'?'Échanger ton jeu avec':'Faire piocher',h('div',{class:'cibles'},...v.cibles.map(j=>h('button',{onclick:()=>joue(c,{...x,cible:j.v})},j.label))));
    if(c.coul&&!x.coul)return choix('Choisis la couleur',roue(v.couleurs,k=>joue(c,{...x,coul:k})));
    tapis.querySelector('.choisir')?.remove();fini=true;vole(els[v.main.indexOf(c)],tas,()=>answer({k:c.k,...x,...(dit?{dit:1}:{})}))}
  const annonce=h('button',{class:'annonce',hidden:true,'aria-pressed':'false',onclick:()=>{dit=!dit;annonce.setAttribute('aria-pressed',dit);annonce.textContent=dit?'Annoncé : plus qu’une !':'Annoncer « Plus qu’une ! »'}},'Annoncer « Plus qu’une ! »');
  function choisit(c){sel=c;els.forEach((e,i)=>e.setAttribute('aria-pressed',v.main[i]===c));if(b)b.disabled=!c;annonce.hidden=!(c?.reste===1||jouable&&v.main.length===2)}
  let els=[],main=null;
  if(v.main){const avant=meme&&UI.main?[...UI.main]:null;
    els=v.main.map(c=>{const e=carte(c,()=>{},(jouable&&!c.ok?'non':'')+(jouable&&c.ok?' ok':''));e.prepend(h('span',{class:'coin','aria-hidden':'true'},c.l||icon(c.ic),SCENE.sym[c.c]&&symbole(c.c,'mini')));
      if(avant){const i=avant.indexOf(cle(c));if(i<0)e.classList.add('neuve');else avant.splice(i,1)}
      let y=null,x=0,bouge=false;
      e.onclick=()=>{if(bouge){bouge=false;return}if(!jouable)return;if(!c.ok){e.classList.remove('refus');void e.offsetWidth;e.classList.add('refus');return}
        if(sel===c)joue(c);else{tapis.querySelector('.choisir')?.remove();choisit(c)}};
      e.onpointerdown=p=>{y=p.clientY;x=p.clientX;bouge=false};
      e.onpointermove=p=>{if(y==null||!p.buttons&&p.pointerType==='mouse')return;const dy=p.clientY-y,dx=p.clientX-x;if(Math.abs(dx)>8||Math.abs(dy)>8)bouge=true;
        if(jouable&&c.ok&&dy<-8&&-dy>Math.abs(dx)){try{e.setPointerCapture(p.pointerId)}catch{}e.dataset.dy=Math.max(dy,-150);e.style.transform=`translateY(${e.dataset.dy}px)`;e.classList.add('tiree')}};
      const lache=p=>{const dy=+(e.dataset.dy||0);y=null;e.classList.remove('tiree');if(p.type==='pointerup'&&dy<-55){joue(c);if(!fini&&tapis.querySelector('.choisir')){e.style.transform='';delete e.dataset.dy}}else{e.style.transform='';delete e.dataset.dy}};
      e.onpointerup=lache;e.onpointercancel=lache;return e});
    main=h('div',{class:'eventail',role:'group','aria-label':'Ta main'},...els);glisse(main);main.onscroll=()=>UI.scroll=main.scrollLeft}
  if(v.pick)choix(v.title,roue(v.pick.options.map(p=>p.v),k=>envoie(k)));
  if(main)foot.push(main);
  const boutons=[...(v.actions||[]).map(a=>btn(a.label,()=>envoie(a.v)))];
  if(jouable){if(v.passe)boutons.push(btn(v.passe,()=>envoie({p:1}),'alt'));if(v.main.some(c=>c.ok))boutons.push(b);b.disabled=true;foot.push(annonce);choisit(v.main.filter(c=>c.ok).length===1&&v.main.length>1&&!v.passe?v.main.find(c=>c.ok):null)}
  foot.push(h('div',{class:'boutons'},...boutons));
  screen({cls:'tapis-jeu',kind:'tapis',keep:meme,night:v.night,left:o.left,right:barre(v,o),body:[...tete(v),joueurs,tapis],foot});
  visible(joueurs,joueurs.querySelector('.tour'));
  if(main){const n=els.length,l=els[0]?.offsetWidth||84,place=main.clientWidth-40,pas=n>1?Math.min(l+6,Math.max(l*.6,(place-l)/(n-1))):0;main.style.setProperty('--m',(pas-l)+'px');
    main.scrollLeft=meme?UI.scroll:0;const nv=els.find(e=>e.classList.contains('neuve'));if(nv&&jouable)visible(main,nv);UI.scroll=main.scrollLeft}
  UI.main=v.main?v.main.map(cle):null;UI.tas=cle(t.tas)+t.joueurs.map(j=>j.n)}

function drawDouze(v,answer,o){
  const meme=UI.kind==='douze',moi=v.plateaux[0],A=answer&&v.actions,choisir=A&&v.actions.some(a=>a.v==='d'),place=answer&&v.place;let fini=false,jette=false;
  const envoie=x=>{if(fini||!answer)return;fini=true;answer(x)};monTour(choisir||place);
  const neuf=p=>{const a=meme&&UI.plateaux[p.nom];return i=>!!a&&JSON.stringify(a[i])!==JSON.stringify(p.cartes[i])};
  const dessine=(p,tap)=>{const e=plateau(p,tap),n=neuf(p);[...e.querySelectorAll('.num')].forEach((c,i)=>n(i)&&c.classList.add('tourne'));return e};
  const info=h('p',{class:'consigne'}),dit=()=>info.textContent=choisir?'Touche la pioche ou la défausse.':place?(jette?'Touche une carte cachée pour la retourner.':v.place.libre?'Touche une carte, ou jette sur la défausse.':'Touche la carte à remplacer.'):'';
  const case_=(val,nom,tap,cls='')=>h(tap?'button':'div',{class:'poste '+cls+(tap?' active':''),onclick:tap},h('span',{class:'num grand '+(val==null?'cache':ton(val))},...(val==null?[]:[symbole(climat(val),'ombrage'),h('span',{},moins(val))])),h('span',{},nom));
  const def=case_(v.tas,v.place?.libre&&place?'Jeter':choisir?'Prendre':'Défausse',choisir?()=>envoie('d'):place&&v.place.libre?()=>{jette=!jette;maj()}:null);
  const tenue=v.tenue!=null&&case_(v.tenue,'En main',null,'tenue');
  const milieu=h('div',{class:'postes'},case_(null,choisir?'Piocher':'Pioche',choisir?()=>envoie('p'):null),tenue,def);
  const g=dessine(moi,place?i=>{if(jette&&moi.cartes[i].v!=null)return;const c=g.querySelectorAll('.num')[i];if(fini)return;if(jette)return envoie({i,m:'r'});fini=true;vole(tenue.firstChild,c,()=>answer({i,m:'e'}))}:null);
  function maj(){def.classList.toggle('choisi',jette);tenue&&tenue.classList.toggle('jetee',jette);if(place)[...g.querySelectorAll('.num')].forEach((e,i)=>e.classList.toggle('non',jette&&moi.cartes[i]?.v!=null));dit()}
  const autres=h('div',{class:'bande'},...v.plateaux.slice(1).map(p=>dessine(p)));glisse(autres);maj();
  screen({cls:'douze-jeu',kind:'douze',keep:meme,left:o.left,right:barre(v,o),body:[...tete(v),autres,(v.tas!=null||v.tenue!=null)&&h('div',{class:'zone'},milieu,info),h('div',{class:'mien'},g),v.note&&h('p',{class:'small'},v.note)],
    foot:choisir?[]:(answer&&v.actions||[]).map(a=>btn(a.label,()=>envoie(a.v)))});
  visible(autres,autres.querySelector('.tour'));
  UI.plateaux=Object.fromEntries(v.plateaux.map(p=>[p.nom,p.cartes]))}
