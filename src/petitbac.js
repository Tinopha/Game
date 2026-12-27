const classement=(ids,pts,gain)=>[...ids].sort((a,b)=>pts[b]-pts[a]).map(i=>({label:N(i),icon:'user',sub:gain?'+'+(gain[i]||0):null,right:plural(pts[i],'point')}));
function gagnants(pts){const m=Math.max(...G.ids.map(i=>pts[i])),w=G.ids.filter(i=>pts[i]===m);return{w,titre:w.length>1?'Égalité':N(w[0])+' gagne'}}
const CATS=['Prénom','Animal','Pays','Ville','Métier','Fruit ou légume','Objet','Plat','Marque','Célébrité','Film ou série','Sport','Vêtement','Chanson','Partie du corps'];
const brut=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').trim();
const bonneLettre=(s,L)=>{const b=brut(s),l=L.toLowerCase();return b.replace(/^[^a-z0-9]+/,'')[0]===l||b.replace(/^(l['’]|d['’]|le |la |les |un |une |des )/,'')[0]===l};
async function petitbac(cfg){
  start('b',{});const pts=G.pts=Object.fromEntries(G.ids.map(i=>[i,0])),L=shuffle([...'ABCDEFGHIJLMNOPRSTV']);
  for(let m=1;m<=cfg.manches;m++){const l=L[(m-1)%L.length],gain=Object.fromEntries(G.ids.map(i=>[i,0]));
    await show({icon:'crayon',title:'Manche '+m+' sur '+cfg.manches,text:S.mode==='solo'?'Prenez chacun une feuille et notez les catégories :\n'+cfg.cats.join(', ')+'.':'Préparez-vous à écrire. Le premier qui remplit tout arrête les autres.',actions:[{v:1,label:'Révéler la lettre'}]});
    if(S.mode==='solo'){
      await show({icon:'lettre_'+l,title:'Lettre '+l,timer:cfg.timer,list:cfg.cats.map(c=>({label:c,icon:catIc(c)})),numbered:true,actions:[{v:1,label:'Stop !'}]});
      const p=await show({icon:'crayon',title:'Points de la manche',text:'10 points par réponse unique, 5 si quelqu’un a la même, 0 si elle est fausse ou vide.',points:G.ids.map(i=>({v:i,label:N(i)})),max:cfg.cats.length*10});
      G.ids.forEach(i=>gain[i]=p[i]||0)}
    else{
      const a=await ask(G.ids,()=>({lettre:l,form:cfg.cats}),null,{limite:cfg.timer,presse:true});
      for(let k=0;k<cfg.cats.length;k++){
        const r=G.ids.filter(i=>a[i]?.[k]?.trim());if(!r.length)continue;
        const ok=await show({icon:catIc(cfg.cats[k]),title:cfg.cats[k],text:'Lettre '+l+'. Discutez, puis l’hôte décoche les réponses refusées.',check:{init:r.filter(i=>bonneLettre(a[i][k],l)),options:r.map(i=>({v:i,label:a[i][k].trim(),qui:N(i),sub:N(i)+(bonneLettre(a[i][k],l)?'':', mauvaise lettre')})),confirm:k<cfg.cats.length-1?'Catégorie suivante':'Compter les points'}});
        for(const i of ok)gain[i]+=ok.some(j=>j!==i&&near(a[i][k],a[j][k]))?5:10}}
    G.ids.forEach(i=>pts[i]+=gain[i]);
    if(m<cfg.manches)await show({icon:'trophee',title:'Classement',text:'Après '+plural(m,'manche')+' sur '+cfg.manches+'.',list:classement(G.ids,pts,gain),actions:[{v:1,label:'Manche suivante'}]})}
  const{w,titre}=gagnants(pts);addScores('b',G.ids.filter(i=>pts[i]),i=>pts[i]);
  return finish('b',cfg,{title:titre,text:w.length>1?w.map(N).join(' et ')+' finissent ensemble.':'',list:classement(G.ids,pts)})}
