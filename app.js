/* ---------- Outils ---------- */
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let R=Math.random;/* tirages rejouables pendant une partie, pour pouvoir la reprendre */
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=(a,r=R)=>a[r()*a.length|0];
const shuffle=(a,r=R)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const plural=(n,w)=>n+' '+w+(n>1?'s':'');
function h(tag,props,...kids){const e=document.createElement(tag);
  for(const k in props||{}){const v=props[k];if(v==null||v===false)continue;
    if(k.startsWith('on'))e[k]=v;else if(k==='value')e.value=v;else e.setAttribute(k,v===true?'':v)}
  e.append(...kids.flat().filter(k=>k!=null&&k!==false).map(k=>typeof k==='string'?k.replace(/ ([:?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'):k));return e}
function icon(n){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','i');s.setAttribute('aria-hidden','true');s.innerHTML=ICONS[n]||'';return s}
const btn=(label,onclick,cls='')=>h('button',{class:'btn '+cls,onclick},label);
const link=(label,onclick)=>h('button',{class:'link',onclick},label);
const row=(label,o={})=>h(o.onclick?'button':'div',{class:'row'+(o.off?' off':''),onclick:o.onclick,...(o.attr||{})},
  o.n&&h('span',{class:'n'},String(o.n)),o.icon&&icon(o.icon),h('span',{class:'t'},label,o.sub&&h('small',{},o.sub)),o.right!=null&&(typeof o.right==='string'?h('span',{class:'r'},o.right):o.right));
const list=(...rows)=>h('div',{class:'list'},...rows.filter(Boolean));

/* ---------- Écran ---------- */
const $app=document.getElementById('app');let tick;
function screen({title,sub,pill,icon:ic,body=[],foot=[],left,right,center,night,keep}){
  clearInterval(tick);const y=scrollY;
  document.body.classList.toggle('night',!!night);
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).getPropertyValue('--bg').trim();
  const t=title&&h('h1',{tabindex:-1},title);
  $app.className=keep?'':'in';if(!keep){$app.className='';void $app.offsetWidth;$app.className='in'}
  $app.replaceChildren(h('nav',{},left||h('span'),right||h('span')),
    h('main',{class:center?'center':''},ic&&h('div',{class:'badge'},icon(ic)),pill&&h('div',{class:'pill e'+pill},EQ[pill]),t,sub&&h('p',{},sub),...body),
    ...(foot.filter(Boolean).length?[h('footer',{},...foot)]:[]));
  if(keep)scrollTo(0,y);else{scrollTo(0,0);t&&t.focus({preventScroll:true})}}
function sheet(title,content,actions=[['Fermer',null,'alt']]){
  const d=h('dialog',{onclick:e=>{if(e.target===d)d.close()},onclose:()=>d.remove()});
  d.append(h('div',{class:'c'},h('h1',{tabindex:-1,autofocus:true},title),...[content].flat().filter(Boolean).map(c=>typeof c==='string'?h('p',{},c):c),h('div',{class:'gap'},...actions.map(([l,f,c])=>btn(l,()=>{if(f?.()!==false)d.close()},c)))));
  document.body.append(d);d.showModal();return d}
const back=f=>h('button',{class:'nav',onclick:f,'aria-label':'Retour'},icon('gauche'),'Retour');

/* Carte secrète : visible seulement tant qu'on appuie */
function secretCard(s,seen){
  const c=h('div',{class:'secret',tabindex:0,role:'button','aria-label':'Maintenir pour révéler'},
    h('div',{class:'in1'},icon('cadenas'),'Maintiens appuyé pour révéler'),
    h('div',{class:'in2'},s.grille&&grid(s.grille),s.icon&&h('div',{class:'badge'},icon(s.icon)),s.big&&h('div',{class:'word'+(s.long?' long':'')},s.big),s.text&&h('p',{},s.text)));
  const open=()=>{c.classList.add('open');seen?.()},shut=()=>c.classList.remove('open');
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch{}open()};
  c.onpointerup=c.onpointercancel=c.onlostpointercapture=c.onblur=shut;c.oncontextmenu=e=>e.preventDefault();
  c.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();open()}};c.onkeyup=shut;return c}

/* ---------- État ---------- */
const S={mode:load('mode','solo'),game:'u',players:[],cur:null,run:0,log:[],replay:[],conns:{},code:null,peer:null,secrets:{},next:1};
let G=null;
const N=id=>G.names[id];
const live=id=>G.ids.includes(id)&&!G.dead.has(id);
const alive=()=>G.ids.filter(live);
const opts=ids=>ids.map(i=>({v:i,label:N(i)}));

/* Grille de mots */
function grid(cases,tap){return h('div',{class:'grid'},...cases.map((c,i)=>h(tap&&!c.on?'button':'div',{class:'case '+(c.c?'k'+c.c:'')+(c.on?' on':''),'aria-pressed':tap&&!c.on?'false':null,onclick:tap&&!c.on?()=>tap(i):null},c.m)))}
/* Cartes et tables de jeu */
const carte=(c,tap,cls='')=>h(tap?'button':'div',{class:'carte c-'+c.c+' '+cls,'aria-pressed':tap?'false':null,'aria-label':[c.l,c.nom,TEINTE[c.c]].filter(Boolean).join(' '),onclick:tap},c.l?h('b',{class:c.l.length>2?'petit':''},c.l):icon(c.ic),c.nom&&h('small',{},c.nom));
function tableCartes(t){return h('div',{class:'table'},
  h('div',{class:'joueurs'},...t.joueurs.map((j,i)=>[i>0&&h('i',{'aria-hidden':'true'},t.sens>0?'›':'‹'),h('span',{class:(j.tour?'tour':'')+(j.hors?' hors':'')},j.nom,h('b',{},j.hors?'éliminé':String(j.n)))]).flat()),
  h('div',{class:'centre'},h('div',{class:'carte dos'},h('b',{},String(t.pioche)),h('small',{},'Pioche')),carte(t.tas),
    (t.coul||t.dette>0)&&h('div',{class:'etat'},t.coul&&h('span',{class:'coul c-'+t.coul},TEINTE[t.coul]),t.dette>0&&h('span',{class:'dette'},'+'+t.dette))))}
const ton=v=>v==null?'cache':v<0?'n':v===0?'zero':v<5?'bas':v<9?'moyen':'haut';
const plateau=(p,tap)=>h('div',{class:'plateau'+(p.tour?' tour':'')},h('div',{class:'nom'},h('span',{},p.nom),h('span',{},String(p.total))),
  h('div',{class:'douze'},...p.cartes.map((c,i)=>c?h(tap?'button':'div',{class:'num '+ton(c.v),'aria-pressed':tap?'false':null,'aria-label':c.v==null?'Carte cachée':String(c.v),onclick:tap?()=>tap(i):null},c.v==null?'':String(c.v).replace('-','−')):h('div',{class:'num vide'}))));

/* Brouillon du formulaire en cours : conservé si l'écran se redessine */
let DRAFT={},hurry=null;
const stepperBox=(label,get,set,min,max,pas=1)=>{const b=h('b',{},String(get()));const f=d=>()=>{set(Math.min(max,Math.max(min,get()+d)));b.textContent=get()};
  return h('span',{class:'step'},h('button',{'aria-label':'Moins, '+label,onclick:f(-pas)},icon('moins')),b,h('button',{'aria-label':'Plus, '+label,onclick:f(pas)},icon('plus')))};

/* ---------- Dessin d'une vue (identique chez l'hôte et les invités) ---------- */
function draw(v,answer,o={}){
  const body=[],foot=[];let done=false;
  const go=x=>{if(done||!answer)return;done=true;answer(x)};let auto=null;hurry=null;
  if(v.left!=null){let end=Date.now()+v.left,t=h('div',{class:'time',role:'timer'});
    hurry=ms=>{end=Date.now()+ms};const upd=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));t.textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');
      if(!s&&!t.classList.contains('end')){t.classList.add('end');navigator.vibrate?.([200,100,200])}};
    upd();if(v.form)body.push(h('div',{class:'tete'},h('h1',{tabindex:-1,'aria-label':'Lettre '+v.lettre},v.lettre),t));else body.push(t);if(o.extend)body.push(h('div',{style:'text-align:center'},link('+ 1 minute',o.extend)));
    setTimeout(()=>{clearInterval(tick);if(t.isConnected)tick=setInterval(()=>{upd();if(auto&&Date.now()>=end)auto()},250)})}
  if(v.dire)body.push(h('div',{class:'dire'},h('small',{},'À lire à voix haute'),v.dire));
  if(v.list)body.push(h('div',{class:'gap'},list(...v.list.map((r,i)=>row(r.label,{...r,n:v.numbered&&i+1})))));
  let ready=[];
  if(v.secret){body.push(secretCard(v.secret,()=>ready.forEach(b=>b.disabled=false)))}
  if(v.pick){const n=v.pick.n||1;let sel=[];
    const ok=btn(v.pick.confirm||'Valider',()=>go(n===1?sel[0]:sel));ok.disabled=true;
    const rows=v.pick.options.map(p=>{const r=row(p.label,{sub:p.sub,right:h('span',{class:'dot'},icon('check')),attr:{'aria-pressed':'false'},onclick:()=>{
      sel=sel.includes(p.v)?sel.filter(x=>x!==p.v):[...sel,p.v].slice(-n);
      rows.forEach((e,i)=>e.setAttribute('aria-pressed',sel.includes(v.pick.options[i].v)));ok.disabled=sel.length!==n}});return r});
    if(rows.length){body.push(h('div',{class:'gap'},list(...rows)));foot.push(ok)}
    if(v.pick.none)foot.push(btn(v.pick.none,()=>go(null),'alt'))}
  if(v.input){const i=h('input',{class:'field',type:'text',maxlength:40,placeholder:v.input.placeholder,'aria-label':v.input.placeholder,autocomplete:'off'});
    const send=()=>i.value.trim()&&go(i.value.trim());i.onkeydown=e=>{if(e.key==='Enter')send()};body.push(i);foot.push(btn(v.input.confirm||'Valider',send))}
  if(v.form){if(DRAFT.key!==o.key)DRAFT={key:o.key,vals:v.form.map(()=>'')};const d=DRAFT.vals,ok=btn('Stop, j’ai fini !',()=>go([...d]));
    const maj=()=>ok.disabled=d.some(x=>!x.trim());maj();auto=()=>go([...d]);
    body.push(h('div',{class:'gap'},list(...v.form.map((c,k)=>{const i=h('input',{type:'text',maxlength:40,autocomplete:'off',autocapitalize:'sentences',enterkeyhint:'next',value:d[k],'aria-label':c});
      i.oninput=()=>{d[k]=i.value;maj()};i.onkeydown=e=>{if(e.key==='Enter'){const all=[...document.querySelectorAll('.champ input')];(all[k+1]||i).focus();if(!all[k+1])i.blur()}};
      return h('label',{class:'row champ'},h('small',{},c),i)}))),h('p',{class:'small'},'À la fin du temps, tes réponses partent toutes seules.'));foot.push(ok)}
  if(v.check){let sel=[...v.check.init];body.push(h('div',{class:'gap'},list(...v.check.options.map(p=>{const r=row(p.label,{sub:p.sub,right:h('span',{class:'dot'},icon('check')),attr:{'aria-pressed':String(sel.includes(p.v))},onclick:()=>{sel=sel.includes(p.v)?sel.filter(x=>x!==p.v):[...sel,p.v];r.setAttribute('aria-pressed',sel.includes(p.v))}});return r}))));foot.push(btn(v.check.confirm,()=>go(sel)))}
  if(v.points){const p=Object.fromEntries(v.points.map(x=>[x.v,0]));body.push(h('div',{class:'gap'},list(...v.points.map(x=>row(x.label,{right:stepperBox(x.label,()=>p[x.v],n=>p[x.v]=n,0,v.max,5)})))));foot.push(btn('Valider',()=>go(p)))}
  if(v.indice){let n=1;const i=h('input',{class:'field',type:'text',maxlength:24,placeholder:'Ton indice, en un mot','aria-label':'Ton indice, en un mot',autocomplete:'off'}),err=h('p',{class:'small err',role:'alert'});
    body.push(i,err,h('div',{style:'margin-top:12px'},list(row('Nombre de mots visés',{right:stepperBox('Nombre de mots visés',()=>n,x=>n=x,1,9)}))));
    foot.push(btn('Donner l’indice',()=>{const t=i.value.trim();if(!t)return i.focus();if(/\s/.test(t)){err.textContent='Un seul mot, sans espace.';return}if(v.indice.interdits.some(m=>plain(m)===plain(t))){err.textContent='Ce mot est dans la grille.';return}go({t,n})}))}
  if(v.grille){let sel=null;const ok=v.choix&&btn('Révéler ce mot',()=>go(sel));if(ok)ok.disabled=true;
    const g=grid(v.grille,v.choix&&answer?i=>{sel=i;[...g.children].forEach((e,k)=>{if(e.tagName==='BUTTON')e.setAttribute('aria-pressed',k===i)});ok.disabled=false;ok.textContent='Révéler '+v.grille[i].m}:null);
    if(v.indice)body.unshift(g);else body.push(g);if(ok&&answer){foot.push(ok);if(v.none)foot.push(btn(v.none,()=>go(null),'alt'))}}
  if(v.table)body.push(tableCartes(v.table));
  if(v.main){let sel=null,coul=null,cib=null,dit=false;const extra=h('div',{class:'extra'}),ok=v.cartes&&btn('Jouer',()=>{const x={k:sel.k};if(sel.coul)x.coul=coul;if(sel.cib)x.cible=cib;if(dit)x.dit=1;go(x)});
    const maj=()=>{ok.disabled=!sel||sel.coul&&!coul||sel.cib&&cib==null;
      extra.replaceChildren(...[sel?.coul&&h('div',{class:'choix'},...v.couleurs.map(c=>h('button',{class:'c-'+c,'aria-pressed':String(c===coul),onclick:()=>{coul=c;maj()}},TEINTE[c]))),
        sel?.cib&&h('div',{class:'choix cibles'},...v.cibles.map(c=>h('button',{'aria-pressed':String(c.v===cib),onclick:()=>{cib=c.v;maj()}},c.label))),
        sel?.reste===1&&h('div',{class:'list'},row('Annoncer « Plus qu’une ! »',{sub:'Sinon, tu pioches 2 cartes',right:h('span',{class:'sw'}),attr:{role:'switch','aria-checked':String(dit)},onclick:()=>{dit=!dit;maj()}}))].filter(Boolean))};
    const els=v.main.map(c=>carte(c,v.cartes&&c.ok&&answer?()=>{sel=c;dit=false;els.forEach((e,i)=>e.tagName==='BUTTON'&&e.setAttribute('aria-pressed',v.main[i]===c));maj()}:null,v.cartes&&!c.ok?'non':''));
    body.push(h('div',{class:'main'},...els));if(ok&&answer){maj();foot.push(extra);if(v.main.some(c=>c.ok))foot.push(ok);if(v.passe)foot.push(btn(v.passe,()=>go({p:1}),'alt'))}}
  if(v.plateaux){let sel=null,m='e';const moi=v.plateaux[0],ok=v.place&&btn('Remplacer',()=>go({i:sel,m}));
    if(v.tas!=null||v.tenue!=null)body.push(h('div',{class:'centre'},v.tenue!=null&&h('div',{class:'legende'},h('div',{class:'num grand '+ton(v.tenue)},String(v.tenue).replace('-','−')),'En main'),v.tas!=null&&h('div',{class:'legende'},h('div',{class:'num grand '+ton(v.tas)},String(v.tas).replace('-','−')),'Défausse')));
    let g;const etat=()=>{const c=moi.cartes[sel];ok.disabled=sel==null||m==='r'&&c.v!=null;ok.textContent=m==='e'?'Remplacer':'Défausser et retourner';if(modes)[...modes.children].forEach((b,i)=>b.setAttribute('aria-pressed',(i?'r':'e')===m));
      [...g.querySelectorAll('.num')].forEach((e,i)=>{if(e.tagName==='BUTTON'){e.setAttribute('aria-pressed',i===sel);e.classList.toggle('non',m==='r'&&moi.cartes[i].v!=null)}})};
    const modes=v.place?.libre&&answer&&h('div',{class:'seg gap'},...[['e','Remplacer'],['r','Retourner une carte']].map(([k,l])=>h('button',{onclick:()=>{m=k;etat()}},l)));
    if(modes)body.push(modes);g=plateau(moi,v.place&&answer?i=>{sel=i;etat()}:null);body.push(g,h('div',{class:'autres'},...v.plateaux.slice(1).map(p=>plateau(p))));
    if(ok&&answer){etat();foot.push(ok)}}
  for(const a of v.actions||[]){const b=btn(a.label,()=>go(a.v),a.cls||'');if(v.secret){b.disabled=true;ready.push(b)}foot.push(b)}
  if(v.note)body.push(h('p',{class:'small'},v.note));
  if(o.skip)foot.push(btn('Continuer sans attendre',o.skip,'alt'));
  screen({title:v.title,sub:v.text,pill:v.pill,icon:v.icon,body,foot,left:o.left,right:o.right,night:v.night,keep:o.keep,center:!v.list&&!v.pick&&!v.secret&&!v.input&&!v.dire&&!v.form&&!v.check&&!v.points&&!v.grille&&!v.table&&!v.main&&!v.plateaux})}

/* ---------- Moteur : show() = écran commun, ask() = réponses privées ---------- */
function settle(c,v){if(S.cur!==c||c.done)return;c.done=true;S.log.push(v??null);persist();c.res(v)}
/* En reprise, les réponses déjà données sont rejouées sans rien afficher */
function known(){if(!S.replay.length)return;const v=S.replay.shift();S.log.push(v);return{v}}
function open_(c){return new Promise(res=>{const p=S.part;S.part=null;S.cur={...c,res,key:S.seed+'-'+S.log.length};
  if(c.pub&&c.view.timer)S.cur.end=p?.end||Date.now()+c.view.timer*1000;
  if(c.limite)S.cur.end=p?.end?Math.max(p.end,Date.now()+20000):Date.now()+c.limite*1000;
  if(!c.pub){S.cur.ans={};if(p?.ans)for(const i of c.ids)if(i in p.ans&&valid(c.viewOf(i),p.ans[i]))S.cur.ans[i]=p.ans[i]}
  persist();push()})}
/* cache : ce que voient les invités quand l'écran est réservé au narrateur */
async function show(view,cache){const k=known();return k?k.v:open_({pub:true,view,cache})}
async function ask(ids,viewOf,idle,o){
  if(S.mode==='solo'){const a={};
    for(const id of ids){await show({icon:'user',title:N(id),text:'Passe le téléphone à '+N(id)+'.\nLes autres ne regardent pas.',actions:[{v:1,label:'Je suis '+N(id)}]});a[id]=await show(viewOf(id))}
    return a}
  if(!ids.length)return{};
  const k=known();return k?k.v:open_({ids,viewOf,idle,...o})}
const pause=ms=>{if(S.replay.length)return Promise.resolve();const r=S.run;return new Promise(res=>setTimeout(()=>{if(r===S.run)res()},ms))};
const timed=v=>S.cur.end?{...v,left:Math.max(0,S.cur.end-Date.now())}:v;
function packet(id){const c=S.cur;
  if(!G)return{view:{icon:'check',title:'Tu es dans la partie',text:'L’hôte va lancer '+JEUX[S.game].nom+'.',list:S.players.map(p=>({label:p.name,icon:'user'}))}};
  if(id===0&&G.mj&&c&&!c.pub){const l=c.ids.filter(i=>!(i in c.ans)).length;return{view:{icon:'tels',title:'Les joueurs répondent',text:'En attente de '+plural(l,'joueur')+'.',night:c.idle?.night}}}
  if(!G.ids.includes(id))return{view:{icon:'soleil',title:'Partie en cours',text:'Tu joueras à la prochaine.'}};
  const me=S.secrets[id];if(!c||c.done&&!c.pub)return{view:{title:'Un instant…'},me};
  if(c.pub&&c.cache)return{view:c.cache,me};
  if(c.pub){const{actions,pick,input,dire,check,points,choix,none,...v}=c.view;if(check)v.list=check.options.map(o=>({label:o.label,sub:o.sub}));return{view:timed({...v,note:'L’hôte fait avancer la partie.'}),me}}
  if(c.ids.includes(id)&&!(id in c.ans))return{view:timed(c.viewOf(id)),act:true,key:c.key,me};
  const left=c.ids.filter(i=>!(i in c.ans)).length;
  return{view:(typeof c.idle==='function'?c.idle(id):c.idle)||{icon:'check',title:'C’est noté',text:'En attente de '+plural(left,'joueur')+'.'},me}}
function push(){if(S.mode==='multi')for(const p of S.players)if(p.id)send(p.id,packet(p.id));drawHost()}
function send(id,m){const c=S.conns[id];if(c?.open)c.send(m)}
function drawHost(){const c=S.cur;if(!c)return;
  const o={left:h('button',{class:'nav',onclick:askQuit},'Quitter'),right:peek(),key:c.key};
  if(c.pub)return draw(timed(c.view),v=>settle(c,v),{...o,extend:c.end&&(()=>{c.end=Math.max(Date.now(),c.end)+60000;persist();push()})});
  const p=packet(0);
  draw(p.view,p.act?v=>receive(0,v,c.key):null,{...o,skip:!p.act&&(()=>sheet('Continuer sans attendre ?','Les joueurs qui n’ont pas répondu passent leur tour.',[['Continuer',()=>{settle(c,c.ans)}],['Attendre',null,'alt']]))})}
function valid(v,x){
  if(v.cartes){if(!x||typeof x!=='object')return false;if(x.p)return!!v.passe;const c=v.main.find(c=>c.k===x.k);return!!c&&c.ok&&(!c.coul||v.couleurs.includes(x.coul))&&(!c.cib||v.cibles.some(j=>j.v===x.cible))}
  if(v.place){const c=x&&v.plateaux[0].cartes[x.i];return!!c&&Number.isInteger(x.i)&&(x.m==='e'||x.m==='r'&&v.place.libre&&c.v==null)}
  if(v.form)return Array.isArray(x)&&x.length===v.form.length&&x.every(s=>typeof s==='string'&&s.length<=40);
  if(v.check)return Array.isArray(x)&&new Set(x).size===x.length&&x.every(i=>v.check.options.some(o=>o.v===i));
  if(v.points)return!!x&&v.points.every(p=>Number.isInteger(x[p.v])&&x[p.v]>=0&&x[p.v]<=v.max);
  if(v.indice)return!!x&&typeof x.t==='string'&&x.t.length>0&&x.t.length<=24&&Number.isInteger(x.n)&&x.n>0&&x.n<10;
  if(v.choix)return x===null?!!v.none:Number.isInteger(x)&&!!v.grille[x]&&!v.grille[x].on;
  if(v.pick){const ok=y=>v.pick.options.some(p=>p.v===y),n=v.pick.n||1;
    if(x===null)return!!v.pick.none;return n===1?ok(x):Array.isArray(x)&&x.length===n&&new Set(x).size===n&&x.every(ok)}
  if(v.input)return typeof x==='string'&&x.length<=40;return(v.actions||[]).some(a=>a.v===x)}
function receive(id,x,key){const c=S.cur;
  if(!c||c.pub||c.done||c.key!==key||!c.ids.includes(id)||id in c.ans||!valid(c.viewOf(id),x))return;
  c.ans[id]=x;if(c.premier||c.ids.every(i=>i in c.ans))return settle(c,c.ans);
  if(c.limite&&Object.keys(c.ans).length===1&&c.end-Date.now()>10000){c.end=Date.now()+10000;for(const i of c.ids)if(i&&!(i in c.ans))send(i,{hurry:10000,key:c.key});if(!(0 in c.ans))hurry?.(10000)}
  persist();
  for(const p of S.players)if(p.id&&(p.id===id||p.id in c.ans))send(p.id,packet(p.id));
  if(id===0||0 in c.ans||G.mj||!c.ids.includes(0))drawHost()}

/* Fin du temps : on laisse 3 s aux réponses pour arriver, puis on continue */
setInterval(()=>{const c=S.cur;if(c?.limite&&!c.done&&Date.now()>c.end+3000)settle(c,c.ans)},500);

/* Revoir son mot / son rôle */
function peek(){if(G?.game==='c'&&S.mode==='solo'&&G.cle)return h('button',{class:'nav',onclick:()=>sheet('Clé des chefs',['Seuls '+N(G.chef.b)+' et '+N(G.chef.r)+' regardent.',secretCard({grille:G.cle()})])},'Clé');
  if(!G||!Object.keys(S.secrets).length)return;
  if(G.mj)return G.donne&&h('button',{class:'nav',onclick:()=>sheet('Tous les rôles',list(...G.ids.map(i=>row(N(i),{icon:G.role[i],off:!live(i),sub:[nom(i),!live(i)&&'mort',G.lovers?.includes(i)&&'amoureux',G.captain===i&&'Capitaine'].filter(Boolean).join(', ')}))))},'Rôles');
  if(S.mode==='solo'&&!G.donne)return;
  if(S.mode==='multi')return S.secrets[0]&&h('button',{class:'nav',onclick:()=>sheet(S.secrets[0].nav,secretCard(S.secrets[0]))},S.secrets[0].nav);
  return h('button',{class:'nav',onclick:()=>{const d=sheet('Qui veut revoir sa carte ?',list(...alive().map(i=>row(N(i),{icon:'user',right:icon('droite'),onclick:()=>{d.close();sheet(N(i),secretCard(S.secrets[i]))}}))))}},'Revoir')}
function askQuit(){sheet('Quitter la partie ?','La manche en cours sera perdue.',[['Quitter',stop,'red'],['Continuer à jouer',null,'alt']])}
function stop(){S.run++;G=null;S.cur=null;S.secrets={};S.log=[];S.replay=[];S.part=null;R=Math.random;window.speechSynthesis?.cancel();persist();setup();lobby()}
function lobby(){if(S.mode==='multi')for(const p of S.players)if(p.id)send(p.id,packet(p.id))}
function start(game,extra){S.run++;S.secrets={};
  G={game,ids:[...S.ids],names:Object.fromEntries(S.players.map(p=>[p.id,p.name])),dead:new Set(),...extra};awake()}

/* ---------- Sauvegarde et reprise ---------- */
const VERSION=4;
function persist(){if(S.replay.length)return;
  if(!G&&(S.mode==='solo'||!S.code))return save('partie',null);
  const c=S.cur;save('partie',{version:VERSION,at:Date.now(),mode:S.mode,game:S.game,code:S.code,next:S.next,players:S.players.map(({id,name,token,eq})=>({id,name,token,eq})),
    jeu:G&&{g:G.game,cfg:S.cfg,seed:S.seed,ids:S.ids,log:S.log,pair:S.pair,scored:S.scored,part:c&&!c.done?{ans:c.ans,end:c.end}:null}})}
const saved=()=>{const p=load('partie');return p&&p.version===VERSION&&JEUX[p.game]&&(!p.jeu||JEUX[p.jeu.g])&&Date.now()-p.at<864e5?p:null};
function begin(g,cfg,o){S.cur=null;S.cfg=cfg;S.seed=o.seed;S.ids=o.ids;S.log=[];S.replay=[...o.log];S.part=o.part||null;S.pair=o.pair||null;S.scored=!!o.scored;R=seeded(S.seed);
  return{u:undercover,l:loupgarou,b:petitbac,c:motscodes,p:plusquune,d:douze}[g](cfg)}
function resume(){const p=saved();if(!p)return home();
  S.mode=p.mode;save('mode',p.mode);S.game=p.game;S.players=p.players.map(x=>({...x,on:x.id===0}));S.next=p.next;S.conns={};S.code=p.code;S.view='setup';
  if(p.mode==='multi'){if(!window.Peer)return sheet('Pas de connexion','Internet est nécessaire pour reprendre cette partie.');connectHost()}
  if(!p.jeu)return setup();
  begin(p.jeu.g,p.jeu.cfg,p.jeu).catch(e=>{console.error(e);stop()})}

/* Vote commun aux deux jeux. voix : poids du vote de chacun */
async function vote({title,text,voters,targets,voix=()=>1,interdit=()=>[]}){
  if(S.mode==='solo')return show({icon:'vote',title,text:text||'Comptez jusqu’à trois et pointez quelqu’un du doigt. Qui a le plus de voix ?',pick:{options:opts(targets),confirm:'Éliminer',none:'Égalité, personne'}});
  for(let tour=1;;tour++){
    const a=await ask(voters,id=>({icon:'vote',title:tour>1?'Second vote':title,text:tour>1?'Départagez les ex æquo.':text||'Qui veux-tu éliminer ?',pick:{options:opts(targets.filter(t=>t!==id&&!interdit(id).includes(t))),confirm:'Voter',none:'Voter blanc'}}));
    const sum={};for(const i in a)if(a[i]!=null)sum[a[i]]=(sum[a[i]]||0)+voix(+i);
    const max=Math.max(0,...Object.values(sum)),top=Object.keys(sum).filter(k=>sum[k]===max).map(Number);
    const tie=top.length>1;
    await show({icon:tie?'egal':'vote',title:!top.length?'Aucun vote':tie?'Égalité':N(top[0])+' est désigné',text:tie?(tour===1?'Un second vote va départager '+top.map(N).join(' et ')+'.':'Toujours à égalité : personne n’est éliminé.'):'',
      list:voters.map(i=>({label:N(i)+(voix(i)>1?' (voix double)':''),right:a[i]!=null?N(a[i]):'Blanc'})),actions:[{v:1,label:'Continuer'}]});
    if(!tie)return top[0]??null;if(tour>1)return null;targets=top}}

/* ---------- Réseau (le téléphone de l'hôte fait serveur) ---------- */
const PREFIX='soireejeux-v2-';
const url=()=>location.origin+location.pathname+'?code='+S.code;
function openRoom(name){if(!window.Peer)return sheet('Pas de connexion','Internet est nécessaire pour jouer à plusieurs téléphones.');
  save('me',name);S.players=[{id:0,name,on:true}];S.conns={};S.next=1;S.code=null;connectHost();setup()}
function connectHost(){const code=S.code||Array.from({length:4},()=>rnd([...'ABCDEFGHJKLMNPQRSTUVWXYZ'])).join('');
  const peer=S.peer=new Peer(PREFIX+code);
  peer.on('open',()=>{S.code=code;awake();persist();if(!G&&S.view==='setup')setup(true)});
  peer.on('error',e=>{if(peer!==S.peer)return;if(e.type==='unavailable-id'&&!S.code){peer.destroy();connectHost()}
    else if(S.code)setTimeout(()=>{if(peer!==S.peer||peer.open)return;peer.destroy();connectHost()},2500);
    else{closeRoom();setup();sheet('Connexion impossible','Vérifie ta connexion internet, puis réessaie.')}});
  peer.on('disconnected',()=>setTimeout(()=>{if(peer===S.peer&&!peer.destroyed)peer.reconnect()},1500));
  peer.on('connection',c=>{let id;
    c.on('data',m=>{if(!m||typeof m!=='object')return;
      if(typeof m.join==='string'&&typeof m.token==='string'){
        let p=S.players.find(x=>x.token===m.token);
        if(!p){const base=m.join.trim().slice(0,16)||'Joueur';let nm=base,k=2;while(S.players.some(x=>x.name.toLowerCase()===nm.toLowerCase()))nm=base+' '+k++;p={id:S.next++,name:nm,token:m.token};S.players.push(p);persist()}
        id=p.id;p.on=true;S.conns[id]=c;if(!G){lobby();if(S.view==='setup')setup(true)}else send(id,packet(id))}
      else if(id!==undefined)receive(id,m.v,m.key)});
    c.on('close',()=>{const p=S.players.find(x=>x.id===id);if(p&&S.conns[id]===c){p.on=false;if(!G&&S.view==='setup')setup(true)}})})}
function closeRoom(){const p=S.peer;S.peer=null;S.code=null;S.conns={};S.players=[];save('partie',null);p?.destroy()}
setInterval(()=>{if(S.peer)for(const id in S.conns)send(id,{ping:1})},3000);
function kick(id){send(id,{kick:1});const c=S.conns[id];delete S.conns[id];S.players=S.players.filter(p=>p.id!==id);persist();setTimeout(()=>c?.close(),300);lobby();setup(true)}

let guest=null;
function join(name,code){if(!window.Peer)return sheet('Pas de connexion','Internet est nécessaire pour rejoindre une partie.');save('me',name);save('invite',{code,name,at:Date.now()});
  let token=load('token');if(!token){token=Math.random().toString(36).slice(2)+Date.now().toString(36);save('token',token)}
  const g=guest={tries:0,ok:false};let last;
  const quit=h('button',{class:'nav',onclick:()=>sheet('Quitter la partie ?','Tu pourras revenir avec le même code.',[['Quitter',()=>leave(),'red'],['Rester',null,'alt']])},'Quitter');
  const leave=()=>{guest=null;clearInterval(g.w);save('invite',null);g.peer?.destroy();history.replaceState(null,'',location.pathname);home()};
  const wait=()=>screen({center:true,icon:'tels',title:g.ok?'Reconnexion…':'Connexion…',sub:g.ok?'L’hôte va revenir. Garde l’appli ouverte.':'Partie '+code,left:quit});
  const fail=()=>screen({center:true,icon:'wifi',title:'Partie introuvable',sub:'Vérifie le code et que l’hôte a bien l’appli ouverte à l’écran.',left:quit,foot:[btn('Réessayer',()=>{g.tries=0;go()}),btn('Changer de code',()=>{leave();joinScreen()},'alt')]});
  const again=()=>{if(guest!==g||g.t)return;g.peer?.destroy();if(++g.tries>(g.ok?200:3))return fail();if(!g.w8){g.w8=1;wait()}g.t=setTimeout(()=>{g.t=0;go()},1500)};
  function go(){if(guest!==g)return;if(!g.w8){g.w8=1;wait()}const peer=g.peer=new Peer();const mine=f=>(...a)=>{if(guest===g&&g.peer===peer)f(...a)};
    const to=setTimeout(mine(again),12000);
    peer.on('error',mine(()=>{clearTimeout(to);again()}));
    peer.on('open',mine(()=>{const c=peer.connect(PREFIX+code,{reliable:true});
      c.on('open',mine(()=>{clearTimeout(to);g.ok=true;g.tries=0;g.vu=Date.now();c.send({join:name,token});awake()}));
      c.on('close',mine(again));
      c.on('data',mine(m=>{g.vu=Date.now();if(m.ping)return;if(m.hurry){if(DRAFT.key===m.key)hurry?.(m.hurry);return}g.w8=0;if(m.kick){leave();return sheet('Partie quittée','L’hôte t’a retiré de la partie.')}
        document.querySelectorAll('dialog').forEach(d=>d.close());
        const keep=last===m.view.title&&!m.act;last=m.view.title;
        const right=m.me&&h('button',{class:'nav',onclick:()=>sheet(m.me.nav,secretCard(m.me))},m.me.nav);
        draw(m.view,m.act?v=>{screen({center:true,icon:'check',title:'C’est noté',left:quit,right,night:m.view.night});c.send({v,key:m.key})}:null,{left:quit,right,keep,key:m.key})}))}))}
  g.w=setInterval(()=>{if(guest===g&&g.vu&&!g.t&&Date.now()-g.vu>10000){g.vu=0;again()}},2000);
  go()}
let lock;async function awake(){try{lock=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;if(G||guest||S.peer)awake();if(S.peer?.disconnected&&!S.peer.destroyed)S.peer.reconnect()});
