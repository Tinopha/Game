/* Paires de questions proches : presque tous reçoivent l'une, l'intrus reçoit l'autre */
const QUESTIONS=`Combien d’heures dors-tu par nuit ?|Combien d’heures passes-tu sur ton téléphone par jour ?
Quel plat pourrais-tu manger tous les jours ?|Quel plat commandes-tu quand tu as la flemme de cuisiner ?
Dans quel pays aimerais-tu vivre ?|Dans quel pays aimerais-tu passer une semaine ?
Qui dans le groupe survivrait le plus longtemps sur une île déserte ?|Qui dans le groupe gagnerait une course à pied ?
Qui dans le groupe arrive toujours en retard ?|Qui dans le groupe oublie toujours quelque chose ?
Quel animal aimerais-tu avoir chez toi ?|Quel animal te fait le plus rire ?
Quel animal te fait peur ?|Quel animal trouves-tu le plus moche ?
Quel objet emporterais-tu sur une île déserte ?|Quel objet emportes-tu toujours en vacances ?
Quel super-pouvoir voudrais-tu avoir ?|Quel super-pouvoir serait le plus inutile ?
Combien dépenserais-tu pour un restaurant ?|Combien dépenserais-tu pour une paire de chaussures ?
À quel âge est-on vraiment adulte ?|À quel âge devrait-on partir de chez ses parents ?
Quel métier rêvais-tu de faire enfant ?|Quel métier ne ferais-tu jamais ?
Quel est le meilleur dessert ?|Quel est le meilleur goûter ?
Quel est ton film préféré ?|Quel film as-tu vu le plus de fois ?
Quelle célébrité inviterais-tu à dîner ?|Quelle célébrité voudrais-tu comme voisin ?
Que fais-tu en premier le matin ?|Que fais-tu juste avant de dormir ?
Combien de fois par semaine fais-tu du sport ?|Combien de fois par semaine manges-tu des pâtes ?
Quel aliment détestes-tu ?|Quel aliment ne mettrais-tu jamais sur une pizza ?
Quelle est la pire chose à oublier en vacances ?|Quelle est la pire chose à perdre dans la rue ?
Quel est le pire cadeau d’anniversaire ?|Quel est le pire cadeau à faire à ses beaux-parents ?
Quelle chanson chantes-tu sous la douche ?|Quelle chanson lance toujours une soirée ?
Quel bruit t’énerve le plus ?|Quel bruit te réveille la nuit ?
Quelle est la meilleure saison ?|Quelle est la saison la plus triste ?
Que ferais-tu si tu gagnais au loto ?|Que ferais-tu s’il te restait un seul jour de vacances ?
Quelle excuse donnes-tu quand tu es en retard ?|Quelle excuse donnes-tu pour annuler une soirée ?
Combien de temps mets-tu à te préparer ?|Combien de temps restes-tu sous la douche ?
Quel est le meilleur endroit pour un premier rendez-vous ?|Quel est le meilleur endroit pour fêter un anniversaire ?
Quelle qualité cherches-tu chez un ami ?|Quelle qualité cherches-tu chez un collègue ?
Quel défaut ne supportes-tu pas ?|Quel défaut as-tu ?
Qui dans le groupe ferait le meilleur président ?|Qui dans le groupe ferait le meilleur professeur ?
Qui dans le groupe serait le pire colocataire ?|Qui dans le groupe serait le pire conducteur ?
Quelle application utilises-tu le plus ?|Quelle application supprimerais-tu de tous les téléphones ?
Que trouve-t-on toujours dans ton frigo ?|Que trouve-t-on toujours dans ton sac ?
Quelle boisson commandes-tu au bar ?|Quelle boisson prends-tu le matin ?
Quel sport est le plus ennuyeux à regarder ?|Quel sport est le plus dur à pratiquer ?
Quelle matière aimais-tu à l’école ?|Quelle matière devrait être supprimée à l’école ?
Quel personnage de fiction voudrais-tu être ?|Quel personnage de fiction est le plus énervant ?
Quelle ville est la plus belle ?|Quelle ville est la plus surcotée ?
Combien d’enfants faut-il pour une famille idéale ?|Combien d’amis proches faut-il dans une vie ?
Quel prénom donnerais-tu à un chien ?|Quel prénom donnerais-tu à un perroquet ?
Quelle est la chose la plus romantique à faire ?|Quelle est la chose la plus gênante à faire en public ?
Que ferais-tu en premier si tu étais invisible ?|Que ferais-tu en premier si tu étais immortel ?
Quel objet de ta chambre sauverais-tu d’un incendie ?|Quel objet de ta chambre devrais-tu jeter ?
À quelle heure te couches-tu le week-end ?|À quelle heure devrait finir une bonne soirée ?
Quel jeu vidéo ou de société préfères-tu ?|Quel jeu crée le plus de disputes ?
Quelle sauce mets-tu partout ?|Quelle sauce ne goûterais-tu jamais ?
Quelle époque voudrais-tu visiter ?|Quelle époque aurait été la pire à vivre ?
Quel est le meilleur parfum de glace ?|Quel est le meilleur parfum de yaourt ?
Que dirais-tu à ton toi de 10 ans ?|Que dirais-tu à ton toi de 80 ans ?
Quelle tâche ménagère détestes-tu ?|Quelle tâche ménagère repousses-tu toujours ?
Combien de temps tiendrais-tu sans internet ?|Combien de temps tiendrais-tu sans parler ?
Quel moyen de transport préfères-tu ?|Quel moyen de transport te stresse le plus ?
Quelle couleur mettrais-tu dans ton salon ?|Quelle couleur ne porterais-tu jamais ?
Quel est le meilleur jour de la semaine ?|Quel est le jour de la semaine le plus long ?
Quelle émission regardes-tu en cachette ?|Quelle émission regardais-tu enfant ?
Qui dans le groupe pourrait devenir célèbre ?|Qui dans le groupe pourrait devenir riche ?
Quelle garniture est indispensable dans un burger ?|Quelle garniture est indispensable dans une raclette ?
Quel cadeau ferais-tu à ton meilleur ami ?|Quel cadeau ferais-tu à un inconnu ?
Quelle est la note d’un film moyen, sur 10 ?|Quelle note donnes-tu à ta cuisine, sur 10 ?
De quoi parles-tu avec un inconnu dans un ascenseur ?|De quoi parles-tu chez le coiffeur ?`.split('\n').map(l=>l.split('|'));
function pickQuestions(n){const all=[...QUESTIONS,...load('questions',[])];let used=load('used-q',[]);const out=[];
  while(out.length<n){let free=all.filter(q=>!used.includes(q[0])&&!out.some(o=>o.k===q[0]));if(!free.length){used=[];free=all.filter(q=>!out.some(o=>o.k===q[0]))}
    const q=rnd(free,Math.random);out.push({k:q[0],q:shuffle(q,Math.random)});used.push(q[0])}
  save('used-q',used);return out.map(o=>o.q)}
const classement=(ids,pts,gain)=>[...ids].sort((a,b)=>pts[b]-pts[a]).map(i=>({label:N(i),sub:gain?'+'+(gain[i]||0):null,right:plural(pts[i],'point')}));
function gagnants(pts){const m=Math.max(...G.ids.map(i=>pts[i])),w=G.ids.filter(i=>pts[i]===m);return{w,titre:w.length>1?'Égalité':N(w[0])+' gagne'}}
async function intrus(cfg){
  start('i',{});const pts=G.pts=Object.fromEntries(G.ids.map(i=>[i,0]));if(!S.pair)S.pair=pickQuestions(cfg.manches);
  for(let m=1;m<=cfg.manches;m++){
    const [com,aut]=S.pair[m-1],x=rnd(G.ids);G.donne=false;G.intrus=x;
    for(const i of G.ids)S.secrets[i]={nav:'Ma question',long:1,big:i===x?aut:com};
    const a=await ask(G.ids,i=>({title:i===x?aut:com,text:'Manche '+m+' sur '+cfg.manches+'. Réponds en quelques mots.',input:{placeholder:'Ta réponse',confirm:'Envoyer'}}));G.donne=true;
    await show({title:'Les réponses',text:cfg.reveler?'La question était : « '+com+' »\nUn joueur en a reçu une autre.':'Un joueur a reçu une autre question. Qui ?',list:G.ids.map(i=>({label:a[i]||'Sans réponse',sub:N(i)})),timer:cfg.timer||undefined,actions:[{v:1,label:'Passer au vote'}]});
    const gain={};let pris,votes=null;
    if(S.mode==='solo'){const v=await show({icon:'vote',title:'Qui est l’intrus ?',text:'Comptez jusqu’à trois et pointez quelqu’un du doigt. Qui a le plus de voix ?',pick:{options:opts(G.ids),confirm:'Désigner',none:'Égalité'}});
      pris=v===x;if(pris)G.ids.forEach(i=>{if(i!==x)gain[i]=2})}
    else{votes=await ask(G.ids,i=>({icon:'vote',title:'Qui est l’intrus ?',pick:{options:G.ids.filter(j=>j!==i).map(j=>({v:j,label:N(j),sub:a[j]||'Sans réponse'})),confirm:'Voter',none:'Voter blanc'}}));
      const c={};for(const i in votes)if(votes[i]!=null)c[votes[i]]=(c[votes[i]]||0)+1;const mx=Math.max(0,...Object.values(c));
      pris=!!mx&&c[x]===mx&&Object.values(c).filter(n=>n===mx).length===1;G.ids.forEach(i=>{if(i!==x&&votes[i]===x)gain[i]=2})}
    if(!pris)gain[x]=3;G.ids.forEach(i=>pts[i]+=gain[i]||0);
    await show({icon:pris?'check':'agent',title:'L’intrus était '+N(x),text:(pris?'Il est démasqué.':'Il s’en sort sans être démasqué.')+'\nQuestion commune : '+com+'\nSa question : '+aut,
      list:G.ids.map(i=>({label:N(i),sub:votes?(votes[i]!=null?'A voté '+N(votes[i]):'Vote blanc'):null,right:'+'+(gain[i]||0)})),actions:[{v:1,label:'Voir le classement'}]});
    if(m<cfg.manches)await show({icon:'trophee',title:'Classement',text:'Après '+plural(m,'manche')+' sur '+cfg.manches+'.',list:classement(G.ids,pts),actions:[{v:1,label:'Manche suivante'}]})}
  const{w,titre}=gagnants(pts);addScores('i',G.ids.filter(i=>pts[i]),i=>pts[i]);
  return finish('i',cfg,{title:titre,text:w.length>1?w.map(N).join(' et ')+' finissent ensemble.':'',list:classement(G.ids,pts)})}
