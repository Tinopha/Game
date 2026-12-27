const LEXIQUE='Aile,Aimant,Aiguille,Ampoule,Ancre,Ange,Antenne,Arc,Argent,Aube,Avocat,Balance,Baleine,Balle,Bande,Banc,Barre,Bassin,Bateau,Bâton,Berger,Botte,Bouche,Bouclier,Bougie,Boule,Bouton,Branche,Bras,Brique,Brosse,Bulle,Bureau,Cabane,Cadre,Caisse,Canal,Canon,Carotte,Carreau,Carte,Cascade,Casque,Cerf,Chaîne,Champ,Chapeau,Charbon,Château,Chef,Chemise,Chêne,Cheval,Cible,Cirque,Citron,Clé,Cloche,Clou,Cœur,Coffre,Colle,Colonne,Comète,Coq,Corde,Corne,Couche,Coude,Coupe,Courant,Couronne,Cousin,Crochet,Croix,Cuisine,Cygne,Dame,Danse,Désert,Diamant,Disque,Doigt,Dragon,Drapeau,Échelle,Éclair,Écran,Épée,Éponge,Équipe,Étoile,Facteur,Farine,Faucon,Fer,Feuille,Ficelle,Figure,Filet,Flamme,Flèche,Fleuve,Flûte,Fontaine,Forêt,Forge,Four,Fourmi,Fraise,Frein,Front,Fusée,Galerie,Gant,Garde,Géant,Glace,Gomme,Gorge,Goutte,Grain,Griffe,Grue,Guide,Herbe,Hiver,Horloge,Hôtel,Huile,Île,Jambe,Jardin,Jet,Jumelles,Jungle,Lac,Laine,Lampe,Langue,Lentille,Lettre,Levier,Ligne,Lion,Livre,Loupe,Lumière,Lune,Machine,Main,Manche,Marbre,Marche,Marteau,Masque,Mémoire,Menthe,Miel,Mine,Miroir,Momie,Montre,Moteur,Mouche,Moulin,Mousse,Neige,Nœud,Noyau,Nuage,Œil,Ombre,Oncle,Opéra,Orange,Orgue,Palais,Palme,Panier,Papier,Parc,Passe,Pâte,Patron,Peigne,Pêche,Perle,Phare,Piano,Pièce,Pied,Pigeon,Pile,Pilote,Pinceau,Pirate,Piste,Planche,Plateau,Plume,Poche,Poêle,Point,Poison,Pomme,Pompe,Pont,Port,Poulpe,Prince,Prise,Puce,Puits,Quartier,Queue,Radio,Raisin,Rame,Rayon,Recette,Règle,Reine,Requin,Ressort,Rideau,Robe,Robot,Roue,Ruche,Sable,Satellite,Sceau,Sel,Serpent,Siège,Sifflet,Sirène,Soldat,Sommet,Souris,Station,Tableau,Tambour,Tapis,Temple,Tente,Terre,Théâtre,Timbre,Toile,Toit,Tour,Train,Trèfle,Trésor,Trompe,Tuile,Tunnel,Usine,Vague,Vaisseau,Vase,Verre,Vipère,Vis,Voile,Volant,Volcan,Wagon,Zèbre'.split(',');
const EQ={b:'Bleus',r:'Rouges'};
async function motscodes(cfg){
  start('c',{});const eq=cfg.eq,de=t=>G.ids.filter(i=>eq[i]===t),chef={b:rnd(de('b')),r:rnd(de('r'))};
  const mots=shuffle(LEXIQUE).slice(0,25);let t=rnd(['b','r']);const autre=x=>x==='b'?'r':'b';
  const coul=shuffle([...Array(9).fill(t),...Array(8).fill(autre(t)),...Array(7).fill('n'),'x']),vu=new Set();
  const grille=cle=>mots.map((m,i)=>({m,c:cle||vu.has(i)?coul[i]:null,on:vu.has(i)})),estChef=i=>i===chef.b||i===chef.r;
  const reste=x=>coul.filter((c,i)=>c===x&&!vu.has(i)).length,etat=()=>'Reste : Bleus '+reste('b')+', Rouges '+reste('r')+'.';
  G.cle=()=>grille(true);G.chef=chef;let info='';
  const equipes=[...G.ids].sort((a,b)=>eq[a]<eq[b]?-1:1).map(i=>({label:N(i),sub:EQ[eq[i]]+(estChef(i)?', chef':''),icon:estChef(i)?'capitaine':'user'}));
  if(S.mode==='solo')await show({title:'Les équipes',text:'Chaque chef fait deviner ses mots à son équipe. Pour voir les couleurs, il prend le téléphone et touche « Clé », sans que les autres regardent.',list:equipes,actions:[{v:1,label:'Commencer'}]});
  else await ask(G.ids,i=>({pill:eq[i],title:estChef(i)?'Tu es chef':'Tu es agent',text:estChef(i)?'Tu vois la couleur de chaque mot. Fais deviner les tiens avec un seul mot et un nombre.':'Écoute l’indice de '+N(chef[eq[i]])+' et trouve les mots de ton équipe.',list:equipes,actions:[{v:1,label:'C’est parti'}]}));
  const fin=(g,txt)=>{const w=de(g);addScores('c',w,()=>1);return finish('c',cfg,{pill:g,title:'Les '+EQ[g]+' gagnent',text:txt,grille:grille(true)})};
  for(;;t=autre(t)){
    const c=chef[t],agents=de(t).filter(i=>i!==c),large={pill:t};let ind=null;
    if(S.mode==='multi'){
      const r=await ask([c],()=>({...large,title:'Donne un indice',text:info+etat(),grille:grille(true),indice:{interdits:mots.filter((m,i)=>!vu.has(i))}}),i=>({...large,title:N(c)+' cherche un indice',text:info+etat(),grille:grille(estChef(i))}));
      ind=r[c]||null;if(!ind){info='';continue}}
    const max=ind?ind.n+1:25;info='';
    for(let k=0;k<max;k++){
      const dit=(ind?'Indice : '+ind.t+', '+ind.n+'\n':k?'':'Le chef, '+N(c)+', donne un mot et un nombre.\n')+info+etat();
      const v={...large,title:'Aux '+EQ[t]+' de jouer',text:dit,choix:true,none:k?'Finir le tour':null,grille:grille(false)};
      let g;if(S.mode==='solo')g=await show(v);
      else{const r=await ask(agents,()=>v,i=>({...large,title:'Aux '+EQ[t]+' de jouer',text:dit,grille:grille(estChef(i))}),{premier:true});g=Object.values(r)[0]??null}
      if(g==null){info='';break}
      vu.add(g);const q=coul[g];info=mots[g]+' : '+(q==='x'?'mot piège':q==='n'?'neutre':'mot des '+EQ[q])+'. ';
      if(q==='x')return fin(autre(t),'Les '+EQ[t]+' ont touché le mot piège : '+mots[g]+'.');
      for(const x of[t,autre(t)])if(!reste(x))return fin(x,'Tous leurs mots sont trouvés.');
      if(q!==t)break}}}
