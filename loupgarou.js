const ROLES={
 villageois:{nom:'Villageois',txt:'Aucun pouvoir, sauf ta parole et ton vote. Démasque les loups.'},
 loup:{nom:'Loup-Garou',txt:'Chaque nuit, dévore un villageois avec ta meute.'},
 blanc:{nom:'Loup Blanc',txt:'Tu chasses avec les loups, mais tu dois finir seul en vie. Une nuit sur deux, tu peux tuer un loup.',camp:'Solitaire'},
 voyante:{nom:'Voyante',txt:'Chaque nuit, découvre le rôle d’un joueur.'},
 sorciere:{nom:'Sorcière',txt:'Une potion pour sauver la victime des loups, une autre pour tuer. Une seule fois chacune.'},
 chasseur:{nom:'Chasseur',txt:'En mourant, tu emportes un joueur avec toi.'},
 cupidon:{nom:'Cupidon',txt:'La première nuit, désigne deux amoureux. Si l’un meurt, l’autre aussi.'},
 salvateur:{nom:'Salvateur',txt:'Chaque nuit, protège un joueur des loups. Jamais le même deux fois de suite.'},
 ancien:{nom:'Ancien',txt:'Tu survis à la première attaque des loups. Si le village t’élimine, il perd ses pouvoirs.'},
 idiot:{nom:'Idiot du village',txt:'Si le village te condamne, tu es gracié, mais tu ne votes plus.'},
 fille:{nom:'Petite Fille',txt:'Tu peux entrouvrir les yeux pendant le tour des loups. Ne te fais pas prendre.',solo:true}};
const SPECIAUX=['voyante','sorciere','chasseur','cupidon','salvateur','ancien','idiot','fille','blanc'];
const conseil=n=>({loups:n<8?1:n<12?2:n<16?3:n<20?4:5,roles:['voyante',n>=6&&'sorciere',n>=7&&'chasseur',n>=8&&'cupidon',n>=10&&'ancien',n>=11&&'salvateur',n>=13&&'idiot'].filter(Boolean)});
const isWolf=i=>G.role[i]==='loup'||G.role[i]==='blanc';
const who=r=>alive().find(i=>G.role[i]===r);
const nom=i=>ROLES[G.role[i]].nom;
const le=r=>({ancien:'l’Ancien',idiot:'l’Idiot du village',cupidon:'Cupidon',voyante:'la Voyante',sorciere:'la Sorcière',fille:'la Petite Fille'})[r]||'le '+ROLES[r].nom;
const Cap=s=>s[0].toUpperCase()+s.slice(1);
function speak(t){if(!G?.voix||G.mj||S.replay.length||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=.95;speechSynthesis.speak(u)}
const OK=(label='Continuer')=>[{v:1,label}];

/* Qui mène ? L'appli (téléphone au centre ou chacun le sien) ou un narrateur, qui touche tout lui-même */
const pilote=()=>S.mode==='solo'||G.mj;
const dort=t=>({night:true,icon:'lune',title:'Le village dort',text:t});
async function wake(call,plur,ids,view,after,mj){
  const rev=call+(plur?' se réveillent.':' se réveille.'),v={night:true,...view};speak(rev);
  if(G.mj){
    const r=await show({...v,title:mj.titre,text:ids.map(N).join(', '),dire:'« '+rev+' '+mj.dire+' »'},dort(rev));
    if(after)await show({night:true,...after(r),text:'C’est le rôle de '+N(r)+'. Montre l’écran à '+ids.map(N).join(', ')+'.'},dort(rev));return r}
  if(S.mode==='solo'){
    await show({night:true,icon:view.icon,title:rev.slice(0,-1),text:'Les autres gardent les yeux fermés.',actions:OK(plur?'Nous sommes réveillés':'Je suis réveillé')});
    const r=await show(v);if(after)await show({night:true,...after(r)});return r}
  const a=await ask(ids,()=>v,dort(rev)),r=a[ids[0]]??null;
  if(after&&r!=null)await ask(ids,()=>({night:true,...after(r)}),dort(rev));return r}
async function sleepAgain(call,plur){const t=call+(plur?' se rendorment.':' se rendort.');speak(t);
  if(G.mj)return show({night:true,icon:'lune',title:t.slice(0,-1),dire:'« '+t+' »',actions:OK()},dort(t));
  if(S.mode==='solo'){if(!S.replay.length){S.cur=null;screen({center:true,night:true,icon:'lune',title:'Ferme'+(plur?'z':'')+' les yeux',sub:t,left:h('button',{class:'nav',onclick:askQuit},'Quitter')})}await pause(3500)}}

async function loupgarou(cfg){
  start('l',{lovers:null,captain:null,lost:false,hit:false,vie:true,mort:true,last:null,muet:null,voix:cfg.voix,mj:cfg.narrateur==='joueur'});
  const n=G.ids.length,sp=cfg.roles,deck=[...Array(cfg.loups).fill('loup'),...sp];while(deck.length<n)deck.push('villageois');
  const d=shuffle(deck);G.role={};G.ids.forEach((id,i)=>G.role[id]=d[i]);
  const pack=G.ids.filter(isWolf);
  for(const i of G.ids){const r=ROLES[G.role[i]];S.secrets[i]={nav:'Mon rôle',big:r.nom,icon:G.role[i],text:r.txt+(isWolf(i)&&pack.length>1?'\nTa meute : '+pack.filter(x=>x!==i).map(N).join(', ')+'.':'')}}
  await ask(G.ids,id=>({title:N(id),text:'Voici ta carte.',secret:S.secrets[id],actions:OK('C’est retenu')}));
  G.donne=true;
  if(G.mj&&S.mode==='solo')await show({icon:'user',title:'Au narrateur',text:'Rendez-lui le téléphone. À partir d’ici, lui seul regarde l’écran.',actions:OK('Je suis le narrateur')});
  for(let nuit=1;;nuit++){
    const morts=await night(nuit);
    speak('Le jour se lève. Le village se réveille.');
    await show({icon:'soleil',title:'Le jour se lève',text:morts.length?'Le village découvre '+(morts.length>1?plural(morts.length,'victime')+'.':'une victime.'):'Personne n’est mort cette nuit.',dire:G.mj&&'« Le jour se lève, le village se réveille. »',actions:OK()});
    await die(morts);if(over())return endL(cfg);
    if(cfg.capitaine&&nuit===1&&G.captain==null)await elect();
    await show({icon:'bulle',title:'Débat',text:'Qui sont les loups ?'+(G.captain!=null?'\nCapitaine : '+N(G.captain)+'.':''),timer:cfg.timer||undefined,list:alive().map(i=>({label:N(i),icon:i===G.captain?'capitaine':'user'})),actions:OK('Passer au vote')});
    const out=await vote({title:'Vote du village',text:S.mode==='solo'?'Votez à main levée.'+(G.captain!=null?' La voix du Capitaine compte double.':'')+(G.muet!=null&&live(G.muet)?' '+N(G.muet)+' ne vote pas.':''):'',voters:alive().filter(i=>i!==G.muet),targets:alive(),voix:i=>i===G.captain?2:1,interdit:i=>G.lovers?.includes(i)?G.lovers:[]});
    if(out==null)await show({icon:'egal',title:'Personne n’est éliminé',text:'Le village n’a pas réussi à se décider.',actions:OK()});
    else if(G.role[out]==='idiot'&&!G.lost&&G.muet==null){G.muet=out;if(G.captain===out)G.captain=null;
      await show({icon:'idiot',title:N(out)+' est l’Idiot du village',text:'Le village le gracie. Il reste en vie, mais ne vote plus.',actions:OK()})}
    else await die([{id:out,how:'vote'}]);
    if(over())return endL(cfg)}}

async function night(nuit){
  speak('La nuit tombe. Tout le village ferme les yeux.');
  await show({night:true,icon:'lune',title:'Nuit '+nuit,text:G.mj?'Tout le monde ferme les yeux.':S.mode==='solo'?'Pose le téléphone au centre de la table. Tout le monde ferme les yeux.':'Tout le monde baisse les yeux sur son téléphone.',dire:G.mj&&'« La nuit tombe. Tout le village s’endort. »',actions:OK('Commencer la nuit')});
  const a=alive();let x;
  if(nuit===1&&(x=who('cupidon'))!==undefined){
    const l=await wake('Cupidon',false,[x],{icon:'cupidon',title:'Choisis deux amoureux',text:'Tu peux te choisir toi-même.',pick:{options:opts(a),n:2,confirm:'Unir'}},null,{titre:'Qui Cupidon unit-il ?',dire:'Il désigne deux amoureux.'});
    await sleepAgain('Cupidon');G.lovers=l;
    if(l){const v=i=>{const o=l.find(j=>j!==i);return l.includes(i)?{big:'Amoureux',icon:'cupidon',text:'Tu aimes '+N(o)+' ('+nom(o)+').\nSi l’un meurt, l’autre aussi. Si vos camps s’opposent, gagnez à deux.'}:{big:'Pas amoureux',icon:'user',text:'Cupidon ne t’a pas choisi.'}};
      if(pilote()&&G.mj&&S.mode==='solo')await show({night:true,icon:'cupidon',title:l.map(N).join(' et '),text:'Touche-leur l’épaule sans bruit.',dire:'« Je touche les amoureux. Ils ouvrent les yeux, se reconnaissent, puis se rendorment. »',actions:OK()});
      else{
      if(S.mode==='solo')await show({night:true,icon:'cupidon',title:'Ouvrez les yeux',text:'Faites tourner le téléphone : chacun découvre s’il est amoureux.',actions:OK()});
      await ask(a,i=>({night:true,title:N(i),text:'Cupidon a tiré ses flèches.',secret:v(i),actions:OK('C’est vu')}),dort('Chacun découvre s’il est amoureux.'))}
      for(const i of l)S.secrets[i]={...S.secrets[i],text:S.secrets[i].text+'\nAmoureux : '+N(l.find(j=>j!==i))+'.'};
      if(S.mode==='solo'&&!G.mj)await show({night:true,icon:'lune',title:'La nuit continue',text:'Repose le téléphone au centre et fermez tous les yeux.',actions:OK()})}}
  let prot=null;
  if(!G.lost&&(x=who('salvateur'))!==undefined){
    prot=await wake('Le Salvateur',false,[x],{icon:'salvateur',title:'Qui protèges-tu ?',text:G.last!=null&&live(G.last)?'Pas '+N(G.last)+' deux nuits de suite.':'',pick:{options:opts(a.filter(i=>i!==G.last)),confirm:'Protéger'}},null,{titre:'Qui le Salvateur protège-t-il ?',dire:'Il désigne un joueur à protéger.'});G.last=prot;await sleepAgain('Le Salvateur')}
  if(!G.lost&&(x=who('voyante'))!==undefined){
    await wake('La Voyante',false,[x],{icon:'voyante',title:'Qui veux-tu sonder ?',pick:{options:opts(a.filter(i=>i!==x)),confirm:'Sonder'}},i=>({icon:G.role[i],title:nom(i),text:'C’est le rôle de '+N(i)+'.',actions:OK('C’est vu')}),{titre:'Qui la Voyante sonde-t-elle ?',dire:'Elle désigne un joueur dont elle veut connaître le rôle.'});await sleepAgain('La Voyante')}
  const wolves=a.filter(isWolf),prey=a.filter(i=>!isWolf(i));let victim=null;
  if(prey.length){victim=await hunt(wolves,prey);await sleepAgain('Les loups',true)}
  let blanc=null;
  if(nuit%2===0&&(x=who('blanc'))!==undefined&&wolves.length>1){
    blanc=await wake('Le Loup Blanc',false,[x],{icon:'blanc',title:'Tuer un loup ?',text:'Tu dois finir seul en vie.',pick:{options:opts(wolves.filter(i=>i!==x)),confirm:'Tuer',none:'Épargner la meute'}},null,{titre:'Le Loup Blanc tue-t-il un loup ?',dire:'Il peut éliminer un loup de sa meute.'});await sleepAgain('Le Loup Blanc')}
  let saved=false,poison=null;
  if(!G.lost&&(G.vie||G.mort)&&(x=who('sorciere'))!==undefined){
    speak('La Sorcière se réveille.');
    if(S.mode==='solo'&&!G.mj)await show({night:true,icon:'sorciere',title:'La Sorcière se réveille',text:'Les autres gardent les yeux fermés.',actions:OK('Je suis réveillée')});
    const one=async(v,mj)=>G.mj?show({night:true,...v,text:N(x),...mj},dort('La Sorcière se réveille.')):S.mode==='solo'?show({night:true,...v}):(await ask([x],()=>({night:true,...v}),{night:true,icon:'lune',title:'Le village dort',text:'La Sorcière se réveille.'}))[x]??null;
    if(G.vie){
      if(victim!=null){saved=await one({icon:'sorciere',title:N(victim)+' va mourir',text:'Utiliser ta potion de vie ?',actions:[{v:'oui',label:'Sauver '+N(victim)},{v:'non',label:'Ne rien faire',cls:'alt'}]},{title:'Sauver '+N(victim)+' ?',dire:'« La Sorcière se réveille. Voici la victime des loups. Veux-tu la sauver ? »'})==='oui';if(saved)G.vie=false}
      else await one({icon:'sorciere',title:'Aucune victime',text:'Les loups n’ont tué personne.',actions:OK()},{dire:'« La Sorcière se réveille. Cette nuit, il n’y a pas de victime. »'})}
    if(G.mort){poison=await one({icon:'sorciere',title:'Utiliser ta potion de mort ?',pick:{options:opts(a.filter(i=>i!==x)),confirm:'Empoisonner',none:'Garder la potion'}},{title:'Qui la Sorcière empoisonne-t-elle ?',dire:'« Veux-tu utiliser ta potion de mort ? »'});if(poison!=null)G.mort=false}
    await sleepAgain('La Sorcière')}
  const d=[];
  if(victim!=null&&!saved&&victim!==prot){if(G.role[victim]==='ancien'&&!G.hit&&!G.lost)G.hit=true;else d.push({id:victim,how:'loups'})}
  if(blanc!=null&&blanc!==prot)d.push({id:blanc,how:'loups'});
  if(poison!=null&&!d.some(k=>k.id===poison))d.push({id:poison,how:'potion'});
  return shuffle(d)}

async function hunt(wolves,prey){
  const v=(t)=>({icon:'loup',title:'Qui dévorer ?',text:t,pick:{options:opts(prey),confirm:'Dévorer'}});
  if(pilote()||wolves.length===1)return wake('Les loups',true,wolves,v(S.mode==='solo'?'Mettez-vous d’accord en silence.'+(who('fille')!==undefined&&!G.lost?' La Petite Fille espionne peut-être.':''):'Tu chasses seul.'),null,{titre:'Qui les loups dévorent-ils ?',dire:'Ils désignent leur victime.'});
  speak('Les loups se réveillent.');const idle={night:true,icon:'lune',title:'Le village dort',text:'Les loups sont réveillés.'};let a={};
  for(let t=1;t<=2;t++){const old=a;
    a=await ask(wolves,i=>({night:true,...v(t===1?'Ta meute : '+wolves.filter(j=>j!==i).map(N).join(', ')+'.':'Pas d’accord. '+wolves.filter(j=>old[j]!=null).map(j=>N(j)+' vise '+N(old[j])).join(', ')+'.')}),idle);
    if(new Set(Object.values(a)).size<=1)break}
  const c={};Object.values(a).forEach(k=>c[k]=(c[k]||0)+1);const m=Math.max(0,...Object.values(c));const top=Object.keys(c).filter(k=>c[k]===m).map(Number);return top.length?rnd(top):null}

/* Morts en chaîne : amoureux, chasseur, capitaine */
async function die(list){let q=[...list];
  while(q.length){const lot=[];
    for(const d of q){if(!live(d.id))continue;G.dead.add(d.id);lot.push(d);
      if(G.role[d.id]==='ancien'&&d.how!=='loups'&&d.how!=='amour')G.lost=true;
      if(G.lovers?.includes(d.id)){const o=G.lovers.find(i=>i!==d.id);if(live(o)&&!q.some(k=>k.id===o))q.push({id:o,how:'amour'})}}
    if(!lot.length)break;
    const how={loups:'Mort dans la nuit',potion:'Mort dans la nuit',amour:'Mort de chagrin',vote:'Éliminé par le village',chasseur:'Abattu par le Chasseur'};
    await show({icon:'croix',title:lot.length>1?plural(lot.length,'mort'):N(lot[0].id)+' est mort',text:G.lost&&lot.some(d=>G.role[d.id]==='ancien')?'L’Ancien a été tué par les siens : le village perd tous ses pouvoirs.':'',list:lot.map(d=>({label:N(d.id)+', '+nom(d.id),sub:how[d.how],icon:G.role[d.id]})),actions:OK()});
    q=[];
    for(const d of lot)if(G.role[d.id]==='chasseur'&&!G.lost&&alive().length){
      const v={icon:'chasseur',title:N(d.id)+', tire une dernière fois',text:'Qui emportes-tu avec toi ?',pick:{options:opts(alive()),confirm:'Tirer'}};
      const t=pilote()?await show(v):(await ask([d.id],()=>v,{icon:'chasseur',title:'Le Chasseur vise…',text:N(d.id)+' choisit sa cible.'}))[d.id];
      if(t!=null&&!q.some(k=>k.id===t))q.push({id:t,how:'chasseur'})}}
  if(G.captain!=null&&!live(G.captain)&&!over()){const c=G.captain;
    const v={icon:'capitaine',title:N(c)+', nomme ton successeur',pick:{options:opts(alive().filter(i=>i!==G.muet)),confirm:'Nommer'}};
    G.captain=(pilote()?await show(v):(await ask([c],()=>v,{icon:'capitaine',title:'Le Capitaine est mort',text:N(c)+' choisit son successeur.'}))[c])??null;
    if(G.captain!=null)await show({icon:'capitaine',title:N(G.captain)+' devient Capitaine',text:'Sa voix compte double.',actions:OK()})}}

async function elect(){
  if(S.mode==='solo')G.captain=await show({icon:'capitaine',title:'Élisez un Capitaine',text:'Sa voix comptera double. Votez à main levée.',pick:{options:opts(alive()),confirm:'Élire'}});
  else{const a=await ask(alive(),()=>({icon:'capitaine',title:'Élis un Capitaine',text:'Sa voix comptera double.',pick:{options:opts(alive()),confirm:'Voter',none:'Voter blanc'}}));
    const c={};Object.values(a).forEach(k=>{if(k!=null)c[k]=(c[k]||0)+1});const m=Math.max(0,...Object.values(c));const top=Object.keys(c).filter(k=>c[k]===m).map(Number);G.captain=top.length?rnd(top):null}
  if(G.captain!=null)await show({icon:'capitaine',title:N(G.captain)+' est Capitaine',text:'Sa voix compte double.',actions:OK()})}

/* Qui a gagné ? */
function over(){const a=alive(),w=a.filter(isWolf),v=a.length-w.length,L=G.lovers;
  if(!a.length)return{t:'Personne ne gagne',s:'Le village est désert.',ids:[]};
  const mixte=L&&isWolf(L[0])!==isWolf(L[1]);
  if(mixte&&a.length===2&&L.every(live))return{t:'Les amoureux gagnent',s:'Ils ont survécu à tous les autres.',ids:L};
  if(a.length===1&&G.role[a[0]]==='blanc')return{t:'Le Loup Blanc gagne',s:N(a[0])+' est le dernier survivant.',ids:a};
  if(!w.length)return{t:'Le village gagne',s:'Tous les loups sont éliminés.',ids:G.ids.filter(i=>!isWolf(i)&&!(mixte&&L.includes(i)))};
  if(who('blanc')===undefined&&(v===0||w.length>=v&&!(mixte&&L.every(live))))return{t:'Les loups gagnent',s:'Le village ne peut plus leur résister.',ids:G.ids.filter(i=>G.role[i]==='loup'&&!(mixte&&L.includes(i)))};
  return null}
function endL(cfg){const r=over();speak(r.t+'.');addScores('l',r.ids,()=>1);
  return finish('l',cfg,{title:r.t,text:r.s,list:G.ids.map(i=>({label:N(i),sub:nom(i)+(G.lovers?.includes(i)?', amoureux':''),icon:G.role[i],right:r.ids.includes(i)?'Gagnant':''}))})}
