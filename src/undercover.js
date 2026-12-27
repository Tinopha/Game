const PTS={Civil:2,Undercover:10,'Mr White':6};
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/^(l['’]|le |la |les |un |une |des )/,'').replace(/[^a-z0-9]/g,'').replace(/[sx]$/,'');
function near(a,b){a=plain(a);b=plain(b);if(a===b)return true;if(Math.min(a.length,b.length)<5)return false;
  let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]<=1}
function pickPair(cfg){const mine=load('custom',[]);let all=[...cfg.cats.flatMap(c=>MOTS[c]||[]),...(cfg.custom?mine:[])];if(!all.length)all=Object.values(MOTS).flat();
  let used=load('used',[]),free=all.filter(p=>!used.includes(p.join('/')));if(!free.length){used=used.filter(u=>!all.some(p=>p.join('/')===u));free=all}
  const p=rnd(free,Math.random);save('used',[...used,p.join('/')]);return shuffle(p,Math.random)}
async function undercover(cfg){
  start('u',{});const mix=shuffle(G.ids),role=G.role={},[civ,und]=S.pair||(S.pair=pickPair(cfg));
  mix.forEach((id,i)=>role[id]=i<cfg.under?'Undercover':i<cfg.under+cfg.white?'Mr White':'Civil');
  for(const id of G.ids)S.secrets[id]=role[id]==='Mr White'?{nav:'Mon mot',big:'Mr White',icon:'agent',text:'Tu n’as pas de mot. Écoute les autres et fais semblant.'}:{nav:'Mon mot',big:role[id]==='Civil'?civ:und,text:'Retiens ton mot. Ne le montre à personne.'};
  await ask(G.ids,id=>({title:N(id),text:'Voici ta carte.',secret:S.secrets[id],actions:[{v:1,label:'C’est retenu'}]}));
  G.donne=true;
  const left=()=>{const a=alive(),c=r=>a.filter(i=>role[i]===r).length;return[plural(c('Civil'),'civil'),c('Undercover')&&plural(c('Undercover'),'undercover').replace('undercovers','undercover'),c('Mr White')&&c('Mr White')+' Mr White'].filter(Boolean).join(', ')};
  for(let tour=1;;tour++){
    let o=shuffle(alive());const k=o.findIndex(i=>role[i]!=='Mr White');o=[...o.slice(k),...o.slice(0,k)];
    await show({title:'Tour '+tour,text:'Chacun donne un seul mot en lien avec le sien, dans cet ordre.\nEn jeu : '+left()+'.',numbered:true,list:o.map(i=>({label:N(i),icon:'user'})),actions:[{v:1,label:'Tout le monde a parlé'}]});
    if(cfg.timer)await show({icon:'bulle',title:'Discussion',text:'Qui n’a pas le même mot que les autres ?',timer:cfg.timer,actions:[{v:1,label:'Passer au vote'}]});
    const out=await vote({title:'Vote',voters:alive(),targets:alive()});
    if(out==null){await show({icon:'egal',title:'Personne n’est éliminé',text:'On repart pour un tour d’indices.',actions:[{v:1,label:'Tour suivant'}]});continue}
    G.dead.add(out);const r=role[out];
    await show({icon:r==='Civil'?'user':'agent',title:N(out)+' était '+(r==='Civil'?'civil':r),text:r==='Mr White'?'Dernière chance : s’il devine le mot des civils, il gagne.':r==='Civil'?'Mauvaise pioche.':'Bien joué, un imposteur de moins.',actions:[{v:1,label:'Continuer'}]});
    if(r==='Mr White'){
      const view={icon:'agent',title:'Quel est le mot des civils ?',text:N(out)+', tu as un seul essai.',input:{placeholder:'Ta réponse',confirm:'Proposer'}};
      const g=S.mode==='solo'?await show(view):(await ask([out],()=>view,{icon:'agent',title:N(out)+' réfléchit…',text:'Il tente de deviner le mot des civils.'}))[out];
      if(g&&near(g,civ))return endU('Mr White gagne','Il a trouvé le mot : '+civ+'.',['Mr White'],[civ,und],cfg,[out]);
      await show({icon:'x',title:'Raté',text:g?N(out)+' a proposé « '+g+' ».':'Aucune réponse.',actions:[{v:1,label:'Continuer'}]})}
    const a=alive(),c=a.filter(i=>role[i]==='Civil').length;
    if(c===a.length)return endU('Les civils gagnent','Tous les imposteurs sont éliminés.',['Civil'],[civ,und],cfg);
    if(c<=1)return endU('Les imposteurs gagnent','Il ne reste plus assez de civils.',['Undercover','Mr White'],[civ,und],cfg,a.filter(i=>role[i]!=='Civil').length?null:[])}}
async function endU(title,text,win,[civ,und],cfg,only){
  const w=G.ids.filter(i=>win.includes(G.role[i])&&(!only||only.includes(i)));addScores('u',w,i=>PTS[G.role[i]]);
  finish('u',cfg,{title,text:text+'\nCivils : '+civ+'\nUndercover : '+und,list:G.ids.map(i=>({label:N(i),icon:'user',sub:G.role[i],right:w.includes(i)?'+'+PTS[G.role[i]]:''}))})}
function addScores(g,ids,pts){if(S.scored)return;S.scored=true;const s=load('points',{});s[g]??={};ids.filter(i=>!estBot(i)).forEach(i=>s[g][N(i)]=(s[g][N(i)]||0)+pts(i));save('points',s)}
async function finish(g,cfg,v){S.secrets={};
  const r=await show({icon:'trophee',...v,actions:[{v:'again',label:'Rejouer'},{v:'menu',label:'Changer les réglages',cls:'alt'}]});
  if(r==='again'&&canPlay(g))return launch(g);stop()}
