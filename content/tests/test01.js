// Mock Test 1 (free). Practice items written for TEF Prep Canada in the structure of the TEF Canada;
// not official TEF Canada items.
// Each question: [prompt, CORRECT, wrong, wrong, wrong, explanation]
// A { part, title, help } entry starts a new exam part.
module.exports = {
  reading: [
    { part: 'A', title: 'Documents de la vie quotidienne (questions 1 à 7)', help: 'Everyday documents: signs, ads, short messages. Find one precise detail quickly.' },
    ["PISCINE MUNICIPALE DU PARC CENTRAL\nBain libre pour adultes : du lundi au vendredi, de 6 h 30 à 8 h.\nCours de natation pour enfants : samedi matin, sur inscription.\nLe bonnet de bain est obligatoire. Casiers disponibles avec un cadenas personnel.", [
      ['Qu\'est-ce qui est obligatoire à la piscine ?', 'Porter un bonnet de bain', 'Apporter un cadenas', 'S\'inscrire au bain libre', 'Venir le samedi', '« Le bonnet de bain est obligatoire. » Le cadenas sert seulement pour les casiers.'],
    ]],
    ["À VENDRE — Canapé trois places, gris, très bon état. 150 $, à négocier. À venir chercher sur place (3e étage sans ascenseur). Texto seulement : 514-555-0182.", [
      ['Comment faut-il contacter le vendeur ?', 'Par message texte', 'Par courriel', 'En personne au 3e étage', 'Par téléphone à toute heure', '« Texto seulement ».'],
    ]],
    ["Chers parents,\nLa sortie au musée des sciences prévue le jeudi 12 est reportée au jeudi 19 en raison de la grève des chauffeurs d'autobus. Le coupon d'autorisation signé reste valable.\nMme Tremblay, enseignante de 4e année", [
      ['Pourquoi la sortie est-elle déplacée ?', 'À cause d\'une grève des transports', 'Parce que le musée est fermé', 'Parce que l\'enseignante est malade', 'À cause de la météo', '« reportée … en raison de la grève des chauffeurs d\'autobus ».'],
    ]],
    ["CAFÉ DU COIN — Offre du midi\nSoupe + sandwich + boisson : 13,95 $\nAjoutez un dessert pour 2 $ de plus.\nOffre valable du lundi au vendredi, de 11 h à 14 h, sur place seulement.", [
      ['Dans quelle situation l\'offre n\'est-elle PAS valable ?', 'Pour une commande à emporter', 'Un mardi à midi', 'Avec un dessert en plus', 'À 13 h 30', '« sur place seulement » : l\'offre ne s\'applique pas aux commandes à emporter.'],
    ]],
    ["Message de Lucas à Inès, 17 h 42 :\n« Je suis coincé au travail, une réunion qui n'en finit pas. Peux-tu aller chercher Emma à la garderie avant 18 h 15 ? Sinon, ils facturent 1 $ par minute de retard. Merci, je te revaudrai ça ! »", [
      ['Que demande Lucas à Inès ?', 'D\'aller chercher leur fille à la garderie', 'De payer les frais de retard', 'De participer à sa réunion', 'D\'appeler la garderie', '« Peux-tu aller chercher Emma à la garderie avant 18 h 15 ? »'],
    ]],
    ["AVIS AUX RÉSIDENTS\nLa collecte des déchets verts (feuilles, branches) aura lieu chaque mercredi d'octobre et de novembre. Utilisez uniquement des sacs en papier. Les sacs en plastique ne seront pas ramassés.", [
      ['Que se passera-t-il si un résident utilise un sac en plastique ?', 'Ses déchets verts resteront sur le trottoir', 'Il recevra une amende', 'Ses déchets seront ramassés le jeudi', 'Il devra payer un supplément', '« Les sacs en plastique ne seront pas ramassés. »'],
    ]],
    ["Pharmacie Santé Plus — Vaccination contre la grippe\nSans rendez-vous, du lundi au samedi.\nGratuite pour les personnes de 65 ans et plus, les femmes enceintes et les enfants de moins de 5 ans. Pour les autres : 25 $.\nApportez votre carte santé.", [
      ['Qui doit payer le vaccin ?', 'Un homme de 40 ans en bonne santé', 'Une femme enceinte', 'Un enfant de 3 ans', 'Une personne de 70 ans', 'La vaccination est gratuite pour les 65 ans et plus, les femmes enceintes et les moins de 5 ans ; les autres paient 25 $.'],
    ]],

    { part: 'B', title: 'Phrases et textes lacunaires (questions 8 à 17)', help: 'Sentences and short texts with a gap. Choose the word that fits the grammar and the meaning.' },
    ["Il pleuvait très fort ce matin ; ________, le match de soccer a été annulé.", [
      ['Choisissez le mot qui convient.', 'par conséquent', 'pourtant', 'en revanche', 'bien que', 'La pluie est la cause et l\'annulation la conséquence : « par conséquent ».'],
    ]],
    ["Je cherche un appartement ________ soit proche du métro et pas trop cher.", [
      ['Choisissez le mot qui convient.', 'qui', 'que', 'dont', 'où', 'Le pronom remplace le sujet du verbe « soit » : « qui ».'],
    ]],
    ["Si j'avais su que la route était fermée, je ________ un autre chemin.", [
      ['Choisissez la forme qui convient.', 'aurais pris', 'prendrai', 'avais pris', 'prends', 'Hypothèse sur le passé : « si » + plus-que-parfait, puis conditionnel passé.'],
    ]],
    ["Le directeur exige que tous les employés ________ la formation sur la sécurité avant la fin du mois.", [
      ['Choisissez la forme qui convient.', 'suivent', 'suivront', 'suivaient', 'ont suivi', 'Après « exiger que », on utilise le subjonctif : « suivent ».'],
    ]],
    ["Malgré ________, la réunion a commencé à l'heure.", [
      ['Choisissez l\'expression qui convient.', 'l\'absence du président', 'le président était absent', 'que le président soit absent', 'parce que le président était absent', '« Malgré » est suivi d\'un nom, pas d\'une phrase.'],
    ]],
    ["Ce restaurant est très populaire : il vaut mieux ________ une table à l'avance.", [
      ['Choisissez le mot qui convient.', 'réserver', 'retenir de', 'commander', 'louer', 'On « réserve une table » au restaurant.'],
    ]],
    ["Objet : Votre abonnement\nMadame, Monsieur,\nNous vous informons que votre abonnement arrive à échéance le 31 mars. ________ éviter toute interruption de service, nous vous invitons à le renouveler en ligne. ________ vous choisissez le paiement annuel, vous bénéficierez de deux mois gratuits.", [
      ['Premier espace : choisissez le mot qui convient.', 'Afin d\'', 'Grâce à', 'Au lieu d\'', 'Faute d\'', '« Afin de » + infinitif exprime le but : « afin d\'éviter ».'],
      ['Deuxième espace : choisissez le mot qui convient.', 'Si', 'Même si', 'Pourvu', 'Lorsqu\'', 'Condition : « Si vous choisissez…, vous bénéficierez… ».'],
    ]],
    ["Le télétravail a beaucoup changé nos habitudes. Les employés gagnent du temps sur les trajets ; ________, certains se sentent isolés. Pour ________ ce problème, plusieurs entreprises organisent désormais des journées d'équipe au bureau.", [
      ['Premier espace : choisissez le mot qui convient.', 'en revanche', 'de plus', 'donc', 'ainsi', 'Opposition entre un avantage et un inconvénient : « en revanche ».'],
      ['Deuxième espace : choisissez le mot qui convient.', 'résoudre', 'causer', 'éviter de', 'ignorer', 'On organise des journées d\'équipe pour « résoudre » le problème de l\'isolement.'],
    ]],

    { part: 'C', title: 'Lecture rapide de textes et de graphiques (questions 18 à 22)', help: 'Quick reading: scan several short texts or a chart and find which one answers the question.' },
    ["Quatre offres d'emploi\nTexte 1 — Commis d'épicerie, temps partiel, soirs et week-ends, aucune expérience requise.\nTexte 2 — Agent(e) de service à la clientèle bilingue, temps plein, télétravail possible deux jours par semaine.\nTexte 3 — Chauffeur-livreur, permis de classe 5 exigé, horaire de jour, véhicule fourni.\nTexte 4 — Préposé(e) à l'entretien, nuit, prime de 2 $ l'heure.", [
      ['Quel poste permet de travailler en partie depuis la maison ?', 'Texte 2', 'Texte 1', 'Texte 3', 'Texte 4', '« télétravail possible deux jours par semaine ».'],
      ['Quel poste convient à une personne sans aucune expérience ?', 'Texte 1', 'Texte 2', 'Texte 3', 'Texte 4', '« aucune expérience requise ».'],
      ['Quel poste offre un salaire plus élevé pour un horaire particulier ?', 'Texte 4', 'Texte 1', 'Texte 2', 'Texte 3', '« nuit, prime de 2 $ l\'heure ».'],
    ]],
    ["Sondage : mode de transport principal des employés de l'entreprise (200 personnes)\n• Voiture seule : 38 %\n• Transport en commun : 32 %\n• Covoiturage : 12 %\n• Vélo : 10 %\n• Marche : 8 %", [
      ['Selon le sondage, quel mode de transport est le plus utilisé ?', 'La voiture seule', 'Le transport en commun', 'Le covoiturage', 'Le vélo', 'Voiture seule : 38 %, le pourcentage le plus élevé.'],
      ['Combien d\'employés se rendent au travail à pied ?', '16', '8', '20', '24', '8 % de 200 personnes = 16 personnes.'],
    ]],

    { part: 'D', title: 'Documents administratifs et professionnels (questions 23 à 32)', help: 'Administrative and work documents: letters, rules, contracts, internal memos.' },
    ["NOTE DE SERVICE\nÀ : tout le personnel\nDe : Ressources humaines\nObjet : nouvelles règles pour les congés\nÀ partir du 1er janvier, toute demande de congé de plus de trois jours devra être présentée au moins trois semaines à l'avance dans le portail RH. Les demandes de moins de trois jours restent soumises à l'accord du gestionnaire immédiat, avec un préavis de 48 heures. Les congés de maladie ne sont pas concernés par cette règle.", [
      ['Que doit faire un employé qui veut une semaine de vacances ?', 'Faire sa demande dans le portail trois semaines avant', 'Prévenir son gestionnaire 48 heures avant', 'Fournir un certificat médical', 'Attendre le 1er janvier', 'Plus de trois jours : demande « au moins trois semaines à l\'avance dans le portail RH ».'],
      ['Quelle situation n\'est pas concernée par la nouvelle règle ?', 'Un congé de maladie', 'Un congé de deux jours', 'Un congé de dix jours', 'Un congé pendant les Fêtes', '« Les congés de maladie ne sont pas concernés par cette règle. »'],
    ]],
    ["Madame Diallo,\nNous avons bien reçu votre demande de remboursement pour l'appareil photo acheté le 2 mai. Après vérification, l'appareil présente des traces de chute, ce qui annule la garantie du fabricant. Nous ne pouvons donc pas le remplacer gratuitement. Nous vous proposons toutefois une réparation à tarif réduit (90 $ au lieu de 160 $). Merci de nous indiquer votre décision d'ici le 30 mai.\nService après-vente, ÉlectroPlus", [
      ['Pourquoi le magasin refuse-t-il le remplacement gratuit ?', 'L\'appareil a été endommagé par une chute', 'La garantie a expiré depuis longtemps', 'Le reçu d\'achat est manquant', 'Le modèle n\'est plus fabriqué', '« des traces de chute, ce qui annule la garantie ».'],
      ['Que propose le magasin ?', 'Une réparation moins chère que le prix normal', 'Un remboursement partiel', 'Un nouvel appareil à 90 $', 'Une prolongation de garantie', '« une réparation à tarif réduit (90 $ au lieu de 160 $) ».'],
    ]],
    ["RÈGLEMENT DE L'IMMEUBLE — extraits\n1. Les animaux sont acceptés, à condition d'être tenus en laisse dans les espaces communs.\n2. Les barbecues au charbon sont interdits sur les balcons ; les barbecues électriques sont permis.\n3. Le bruit doit être limité entre 22 h et 7 h.\n4. Tout déménagement doit être annoncé à la conciergerie 72 heures à l'avance afin de réserver l'ascenseur.", [
      ['Qu\'est-ce qui est autorisé sur les balcons ?', 'Un barbecue électrique', 'Un barbecue au charbon', 'Un animal sans surveillance', 'De la musique forte après 22 h', '« les barbecues électriques sont permis ».'],
      ['Pourquoi faut-il annoncer un déménagement à l\'avance ?', 'Pour réserver l\'ascenseur', 'Pour payer des frais', 'Pour obtenir une place de stationnement', 'Pour faire inspecter le logement', '« afin de réserver l\'ascenseur ».'],
    ]],
    ["Objet : Confirmation de votre entrevue\nBonjour M. Nguyen,\nNous avons le plaisir de vous convier à une entrevue pour le poste d'analyste de données, le mardi 14 à 10 h, dans nos bureaux du 300, rue Saint-Antoine (5e étage). L'entrevue durera environ une heure et comprendra un court test pratique sur ordinateur. Merci d'apporter une pièce d'identité avec photo. Si vous ne pouvez pas être présent, veuillez nous en informer au moins 24 heures à l'avance.\nÉquipe du recrutement", [
      ['Que se passera-t-il pendant l\'entrevue ?', 'Le candidat fera un exercice sur ordinateur', 'Le candidat rencontrera toute l\'équipe', 'Le candidat signera son contrat', 'Le candidat visitera l\'entreprise', '« comprendra un court test pratique sur ordinateur ».'],
      ['Que doit apporter M. Nguyen ?', 'Une pièce d\'identité avec photo', 'Son diplôme original', 'Une lettre de recommandation', 'Son ordinateur portable', '« Merci d\'apporter une pièce d\'identité avec photo. »'],
    ]],
    ["CONDITIONS DE LOCATION — Vélos en libre-service\n• Abonnement annuel : 99 $, trajets illimités de 45 minutes maximum.\n• Au-delà de 45 minutes : 0,15 $ par minute supplémentaire.\n• Le service est offert d'avril à novembre.\n• Tout vélo non rendu dans les 24 heures est considéré comme perdu ; une pénalité de 1 500 $ peut être facturée.", [
      ['Un abonné utilise un vélo pendant une heure. Que paie-t-il pour ce trajet ?', 'Un supplément pour 15 minutes', 'Rien de plus', 'Un supplément pour 60 minutes', 'La pénalité de 1 500 $', '45 minutes sont incluses ; il paie 0,15 $ pour chacune des 15 minutes en plus.'],
      ['Quand le service n\'est-il pas disponible ?', 'En janvier', 'En avril', 'En août', 'En novembre', 'Le service est offert « d\'avril à novembre ».'],
    ]],

    { part: 'E', title: 'Articles de presse (questions 33 à 40)', help: 'Press articles: understand the main idea, the author\'s opinion and details in longer texts.' },
    ["Les épiceries zéro déchet gagnent du terrain\nIl y a dix ans, elles étaient une curiosité. Aujourd'hui, les épiceries zéro déchet se multiplient dans les grandes villes canadiennes. Le principe est simple : les clients apportent leurs propres contenants et achètent la quantité exacte dont ils ont besoin. Pour beaucoup, c'est une façon concrète de réduire leurs déchets. Les propriétaires reconnaissent toutefois que les prix restent souvent plus élevés qu'en supermarché, car les volumes achetés auprès des fournisseurs sont faibles. « Notre défi, c'est d'attirer une clientèle plus large, pas seulement des convaincus », explique Julie Roy, propriétaire d'un commerce à Sherbrooke.", [
      ['Selon l\'article, pourquoi les prix sont-ils plus élevés ?', 'Ces épiceries achètent de petites quantités aux fournisseurs', 'Les produits sont tous biologiques', 'Les loyers sont trop chers en ville', 'Les clients achètent peu', '« les volumes achetés auprès des fournisseurs sont faibles ».'],
      ['Quel est le défi principal mentionné par Julie Roy ?', 'Attirer des clients qui ne sont pas déjà convaincus', 'Trouver des fournisseurs locaux', 'Ouvrir d\'autres magasins', 'Réduire ses propres déchets', '« attirer une clientèle plus large, pas seulement des convaincus ».'],
    ]],
    ["La semaine de quatre jours à l'essai\nDepuis six mois, une entreprise de logiciels de Québec teste la semaine de quatre jours, sans baisse de salaire. Les premiers résultats sont encourageants : l'absentéisme a diminué de moitié et les employés se disent moins fatigués. La direction note aussi que la productivité est restée stable. Cependant, l'expérience n'est pas facile à reproduire partout. Dans les secteurs où un service doit être assuré cinq ou sept jours sur sept, comme la santé ou le commerce, il faudrait embaucher davantage de personnel, ce qui représente un coût important.", [
      ['Quel résultat l\'entreprise a-t-elle observé ?', 'Les employés sont moins souvent absents', 'La productivité a fortement augmenté', 'Les salaires ont diminué', 'Plusieurs employés ont quitté l\'entreprise', '« l\'absentéisme a diminué de moitié ».'],
      ['Pourquoi ce modèle est-il difficile à appliquer dans la santé ?', 'Il faudrait engager plus de personnel', 'Les employés refusent de travailler plus longtemps', 'La loi l\'interdit', 'La productivité baisserait trop', '« il faudrait embaucher davantage de personnel, ce qui représente un coût important ».'],
    ]],
    ["Les bibliothèques se réinventent\nPrêt d'outils, studios d'enregistrement, ateliers d'aide aux devoirs : les bibliothèques publiques ne se limitent plus aux livres. À Montréal, certaines succursales prêtent même des instruments de musique et des jeux vidéo. Pour la directrice du réseau, cette évolution répond à un besoin réel : « Les gens viennent chercher un lieu de rencontre gratuit et des services qu'ils ne peuvent pas toujours se payer. » Certains usagers regrettent pourtant le bruit causé par ces nouvelles activités et demandent des espaces de lecture silencieux.", [
      ['Quelle est l\'idée principale de l\'article ?', 'Les bibliothèques offrent maintenant des services variés', 'Les bibliothèques prêtent moins de livres qu\'avant', 'Les bibliothèques deviennent payantes', 'Les bibliothèques ferment en raison du bruit', 'L\'article décrit les nouveaux services : outils, studios, ateliers, instruments.'],
      ['Que demandent certains usagers ?', 'Des zones calmes pour lire', 'Plus de jeux vidéo', 'Des heures d\'ouverture plus longues', 'Des ateliers pour adultes', '« demandent des espaces de lecture silencieux ».'],
    ]],
    ["Faut-il interdire le téléphone à l'école ?\nPlusieurs provinces ont décidé d'interdire les téléphones cellulaires en classe. Les partisans de cette mesure affirment qu'elle améliore la concentration et réduit l'intimidation en ligne. Les opposants, eux, rappellent que le téléphone peut être un outil pédagogique et qu'il permet aux parents de joindre leurs enfants en cas d'urgence. Pour le chroniqueur, la solution n'est ni l'interdiction totale ni la liberté absolue : « Il faut apprendre aux jeunes à utiliser leur téléphone de façon responsable, plutôt que de faire comme s'il n'existait pas. »", [
      ['Quel argument les opposants à l\'interdiction donnent-ils ?', 'Le téléphone permet de joindre les enfants en cas d\'urgence', 'Le téléphone améliore la concentration', 'Le téléphone réduit l\'intimidation', 'Le téléphone est déjà interdit à la maison', '« il permet aux parents de joindre leurs enfants en cas d\'urgence ».'],
      ['Quelle est la position du chroniqueur ?', 'Il faut éduquer les jeunes à un usage responsable', 'Il faut interdire totalement le téléphone', 'Il faut laisser les élèves libres', 'Il faut fournir un téléphone à chaque élève', '« Il faut apprendre aux jeunes à utiliser leur téléphone de façon responsable ».'],
    ]],
  ],

  listening: [
    { part: 'A', title: 'Conversations et images (questions 1 à 4)', help: 'Short conversations. Choose the picture that matches what you hear. In the real exam you see four drawings; here each picture is drawn with icons. Press play, then tap the picture that matches.' },
    ["— Bonjour, je voudrais un aller simple pour Ottawa, s'il vous plaît.\n— Pour quel train ? Il y en a un à 9 h 15 et un à 11 h.\n— Celui de 9 h 15. Je peux payer par carte ?\n— Bien sûr.", [
      ['Quelle image correspond à la conversation ?', 'Image : une personne achète un billet au guichet d\'une gare', 'Image : une personne monte dans un taxi', 'Image : une personne enregistre sa valise à l\'aéroport', 'Image : une personne attend l\'autobus sous la pluie', 'On entend « un aller simple pour Ottawa », « quel train ? » : la scène se passe au guichet d\'une gare.'],
    ]],
    ["— Docteur, j'ai mal au poignet depuis que je suis tombé en patins.\n— Montrez-moi… Vous pouvez bouger les doigts ?\n— Oui, mais ça fait mal.\n— On va faire une radiographie pour vérifier.", [
      ['Quelle image correspond à la conversation ?', 'Image : un médecin examine le poignet d\'un patient', 'Image : un homme patine sur une patinoire', 'Image : une infirmière fait une prise de sang', 'Image : un pharmacien donne des médicaments', 'Le patient montre son poignet au médecin, qui l\'examine.'],
    ]],
    ["— Tu peux m'aider à porter le canapé ? Il est vraiment lourd.\n— D'accord, mais attention à l'escalier, il est étroit.\n— On le met où dans le camion ?\n— Tout au fond, derrière les boîtes.", [
      ['Quelle image correspond à la conversation ?', 'Image : deux personnes portent un canapé vers un camion de déménagement', 'Image : deux personnes achètent un canapé en magasin', 'Image : une famille regarde la télévision sur un canapé', 'Image : un homme monte un meuble avec un tournevis', 'Ils portent le canapé dans l\'escalier pour le mettre dans le camion : c\'est un déménagement.'],
    ]],
    ["— Alors, qu'est-ce que je vous sers ?\n— Une soupe à l'oignon et une salade, s'il vous plaît.\n— Et comme boisson ?\n— Juste de l'eau, merci.", [
      ['Quelle image correspond à la conversation ?', 'Image : un serveur prend la commande d\'une cliente au restaurant', 'Image : une femme fait ses courses à l\'épicerie', 'Image : une femme cuisine une soupe chez elle', 'Image : un caissier rend la monnaie à un client', '« Qu\'est-ce que je vous sers ? », « comme boisson ? » : un serveur prend une commande.'],
    ]],

    { part: 'B', title: 'Annonces, messages et micro-trottoirs (questions 5 à 20)', help: 'Public announcements, voicemail messages and street interviews. For interviews, decide whether the person is for, for with conditions, against, or gives no opinion.' },
    ["Mesdames et messieurs, en raison de travaux sur la voie, la ligne verte du métro est interrompue entre les stations Berri et Frontenac jusqu'à 21 h. Des autobus de remplacement sont disponibles à la sortie de chaque station. Merci de votre compréhension.", [
      ['Que doivent faire les voyageurs pour aller de Berri à Frontenac ?', 'Prendre un autobus de remplacement', 'Attendre la fin des travaux à 21 h', 'Prendre la ligne orange', 'Marcher jusqu\'à la station suivante', '« Des autobus de remplacement sont disponibles à la sortie de chaque station. »'],
    ]],
    ["Votre attention, s'il vous plaît. Le vol AC 412 à destination de Vancouver partira de la porte 27 et non de la porte 18. L'embarquement commencera à 14 h 40. Les passagers voyageant avec de jeunes enfants sont invités à se présenter en premier.", [
      ['Quelle information a changé ?', 'La porte d\'embarquement', 'L\'heure du départ', 'La destination du vol', 'Le numéro du vol', '« partira de la porte 27 et non de la porte 18 ».'],
    ]],
    ["Chers clients, notre magasin fermera ses portes dans quinze minutes. Nous vous invitons à vous diriger vers les caisses. Les caisses libre-service fermeront dans cinq minutes.", [
      ['Que se passera-t-il dans cinq minutes ?', 'Les caisses libre-service fermeront', 'Le magasin fermera', 'Une promotion commencera', 'De nouvelles caisses ouvriront', '« Les caisses libre-service fermeront dans cinq minutes. »'],
    ]],
    ["Ici la bibliothèque municipale. Nous vous rappelons que, à partir de lundi, les livres pourront être rendus vingt-quatre heures sur vingt-quatre grâce à la nouvelle chute à livres installée près de l'entrée principale.", [
      ['Quel est le but de cette annonce ?', 'Informer d\'un nouveau moyen de rendre les livres', 'Annoncer la fermeture de la bibliothèque', 'Présenter de nouveaux livres', 'Rappeler les frais de retard', 'On annonce la nouvelle « chute à livres » pour rendre les livres à toute heure.'],
    ]],
    ["Avis aux spectateurs : le concert de ce soir commencera avec trente minutes de retard en raison d'un problème technique. Les portes de la salle ouvriront à 20 h. Les billets restent valables.", [
      ['Pourquoi le concert est-il retardé ?', 'À cause d\'un problème technique', 'Parce que l\'artiste est malade', 'À cause de la météo', 'Parce que la salle est pleine', '« en raison d\'un problème technique ».'],
    ]],
    ["Bonjour à tous et bienvenue à bord. Nous vous rappelons que le port de la ceinture est obligatoire pendant tout le trajet. Notre prochain arrêt sera Trois-Rivières, dans environ quarante minutes.", [
      ['Où cette annonce est-elle diffusée ?', 'Dans un autocar', 'Dans un avion', 'Dans un centre commercial', 'Dans un hôpital', 'Ceinture obligatoire « pendant tout le trajet » et « prochain arrêt Trois-Rivières » : un autocar.'],
    ]],
    ["Bonjour Monsieur Lavoie, ici Karine, de la clinique dentaire du boulevard Taschereau. Je vous appelle pour confirmer votre rendez-vous de demain à 9 h. Si vous avez un empêchement, merci de nous rappeler au 450-555-0147 avant 17 h aujourd'hui. Bonne journée !", [
      ['Pourquoi Karine appelle-t-elle ?', 'Pour confirmer un rendez-vous', 'Pour annuler un rendez-vous', 'Pour proposer un nouveau traitement', 'Pour demander un paiement', '« Je vous appelle pour confirmer votre rendez-vous de demain à 9 h. »'],
    ]],
    ["Salut Mehdi, c'est Sophie. Je ne pourrai pas venir au cinéma ce soir, ma fille a de la fièvre. Est-ce qu'on peut remettre ça à samedi ? Appelle-moi ou envoie-moi un texto. Désolée !", [
      ['Que propose Sophie ?', 'D\'aller au cinéma un autre jour', 'D\'aller au cinéma sans sa fille', 'De regarder un film chez elle', 'D\'annuler définitivement', '« Est-ce qu\'on peut remettre ça à samedi ? »'],
    ]],
    ["Bonjour, c'est le service de livraison Rapido. Nous sommes passés ce matin pour vous livrer un colis, mais personne n'a répondu. Le colis a été déposé au dépanneur au coin de votre rue. Vous pouvez le récupérer avec une pièce d'identité d'ici vendredi.", [
      ['Où se trouve le colis ?', 'Dans un commerce près de chez la personne', 'Devant la porte de la personne', 'Au bureau de poste central', 'Chez un voisin', '« Le colis a été déposé au dépanneur au coin de votre rue. »'],
    ]],
    ["Bonjour Madame Côté, ici Marc Ouellet, du service des ressources humaines. Votre candidature a retenu notre attention et nous aimerions vous rencontrer la semaine prochaine. Pourriez-vous me rappeler pour fixer une date ? Je suis au bureau tous les jours de 8 h à 16 h.", [
      ['Que doit faire Madame Côté ?', 'Rappeler pour choisir une date d\'entrevue', 'Envoyer son CV', 'Se présenter au bureau lundi', 'Remplir un formulaire en ligne', '« Pourriez-vous me rappeler pour fixer une date ? »'],
    ]],
    ["Journaliste : Que pensez-vous de l'interdiction des voitures au centre-ville le dimanche ?\nPassante : Franchement, je trouve ça excellent. On respire mieux, les enfants peuvent faire du vélo dans la rue, et les commerçants voient passer beaucoup plus de monde à pied.", [
      ['Quelle est l\'opinion de cette personne ?', 'Elle est pour', 'Elle est pour, sous certaines conditions', 'Elle est contre', 'Elle ne donne pas d\'opinion', '« Franchement, je trouve ça excellent. » Elle donne seulement des avantages.'],
    ]],
    ["Journaliste : Que pensez-vous de l'interdiction des voitures au centre-ville le dimanche ?\nPassant : Moi, je veux bien, mais seulement si on augmente le nombre d'autobus ce jour-là. Sinon, les personnes âgées ou celles qui habitent loin ne pourront plus venir.", [
      ['Quelle est l\'opinion de cette personne ?', 'Il est pour, sous certaines conditions', 'Il est pour', 'Il est contre', 'Il ne donne pas d\'opinion', '« je veux bien, mais seulement si on augmente le nombre d\'autobus » : il pose une condition.'],
    ]],
    ["Journaliste : Que pensez-vous de l'interdiction des voitures au centre-ville le dimanche ?\nPassant : C'est une très mauvaise idée. Je suis livreur et le dimanche, c'est une grosse journée pour moi. On pense toujours aux promeneurs, jamais à ceux qui travaillent.", [
      ['Quelle est l\'opinion de cette personne ?', 'Il est contre', 'Il est pour', 'Il est pour, sous certaines conditions', 'Il ne donne pas d\'opinion', '« C\'est une très mauvaise idée. »'],
    ]],
    ["Journaliste : Que pensez-vous de l'interdiction des voitures au centre-ville le dimanche ?\nPassante : Ah, je ne sais pas trop… Je n'habite pas ici, je suis juste de passage pour la journée. Je n'ai pas vraiment d'avis là-dessus.", [
      ['Quelle est l\'opinion de cette personne ?', 'Elle ne donne pas d\'opinion', 'Elle est pour', 'Elle est pour, sous certaines conditions', 'Elle est contre', '« Je n\'ai pas vraiment d\'avis là-dessus. »'],
    ]],
    ["Journaliste : Seriez-vous prêt à payer plus cher pour des fruits et légumes locaux ?\nPassant : Oui, à condition que la différence de prix reste raisonnable. Si c'est deux fois plus cher, je ne pourrai pas suivre avec trois enfants à nourrir.", [
      ['Quelle est l\'opinion de cette personne ?', 'Il est pour, sous certaines conditions', 'Il est pour', 'Il est contre', 'Il ne donne pas d\'opinion', '« Oui, à condition que la différence de prix reste raisonnable » : accord avec une condition.'],
    ]],
    ["Journaliste : Seriez-vous prête à payer plus cher pour des fruits et légumes locaux ?\nPassante : Absolument. Je préfère payer un peu plus et savoir d'où vient ce que je mange. En plus, ça aide les agriculteurs d'ici.", [
      ['Quelle est l\'opinion de cette personne ?', 'Elle est pour', 'Elle est pour, sous certaines conditions', 'Elle est contre', 'Elle ne donne pas d\'opinion', '« Absolument. » Elle ne pose aucune condition.'],
    ]],

    { part: 'C', title: 'Chroniques radio, entretiens et reportage (questions 21 à 30)', help: 'Radio columns, interviews and a report. Listen for the main idea, opinions and reasons.' },
    ["Chronique consommation. Vous recevez des appels qui prétendent venir de votre banque ? Méfiance. Une banque ne vous demandera jamais votre mot de passe ou votre NIP par téléphone. Si on vous presse d'agir immédiatement, c'est souvent le signe d'une fraude. Le bon réflexe : raccrocher et rappeler vous-même le numéro inscrit au dos de votre carte.", [
      ['Selon le chroniqueur, quel est le signe d\'une fraude ?', 'On vous pousse à agir tout de suite', 'La banque vous envoie un courriel', 'L\'appel arrive le soir', 'On vous propose un rendez-vous', '« Si on vous presse d\'agir immédiatement, c\'est souvent le signe d\'une fraude. »'],
      ['Que conseille-t-il de faire ?', 'Raccrocher et appeler soi-même la banque', 'Donner seulement son NIP', 'Changer de banque', 'Porter plainte immédiatement', '« raccrocher et rappeler vous-même le numéro inscrit au dos de votre carte ».'],
    ]],
    ["Chronique santé. Beaucoup de gens pensent qu'il faut faire du sport intensément pour en tirer des bénéfices. C'est faux. Selon les spécialistes, trente minutes de marche rapide, cinq jours par semaine, suffisent à réduire les risques de maladies cardiaques. L'important, c'est la régularité, pas l'intensité.", [
      ['Quelle idée la chroniqueuse veut-elle corriger ?', 'Il faudrait faire du sport intense pour être en santé', 'La marche serait dangereuse pour le cœur', 'Il faudrait s\'entraîner tous les jours', 'Le sport serait inutile après 50 ans', '« Beaucoup de gens pensent qu\'il faut faire du sport intensément … C\'est faux. »'],
      ['Selon elle, qu\'est-ce qui compte le plus ?', 'Faire de l\'exercice régulièrement', 'Faire de l\'exercice longtemps', 'Faire de l\'exercice en groupe', 'Faire de l\'exercice le matin', '« L\'important, c\'est la régularité, pas l\'intensité. »'],
    ]],
    ["Journaliste : Vous avez ouvert une boulangerie il y a deux ans. Quelle a été la plus grande difficulté ?\nBoulangère : Le recrutement, sans hésiter. Les gens n'ont pas envie de commencer à 4 h du matin. J'ai fini par proposer une semaine de quatre jours, et là, les candidatures sont arrivées.\nJournaliste : Et vos projets ?\nBoulangère : Ouvrir un deuxième point de vente, mais seulement quand l'équipe actuelle sera bien stable.", [
      ['Comment la boulangère a-t-elle résolu son problème de recrutement ?', 'En offrant une semaine de quatre jours', 'En augmentant les salaires', 'En commençant plus tard le matin', 'En recrutant à l\'étranger', '« J\'ai fini par proposer une semaine de quatre jours, et là, les candidatures sont arrivées. »'],
      ['À quelle condition ouvrira-t-elle un deuxième commerce ?', 'Quand son équipe actuelle sera stable', 'Quand elle aura trouvé un local', 'Quand elle aura remboursé ses dettes', 'Quand la demande augmentera', '« seulement quand l\'équipe actuelle sera bien stable ».'],
    ]],
    ["Journaliste : Vous êtes arrivé au Canada il y a cinq ans. Qu'est-ce qui vous a le plus aidé à vous intégrer ?\nHomme : Le bénévolat. Au début, je ne trouvais pas de travail dans mon domaine. En faisant du bénévolat dans une banque alimentaire, j'ai rencontré des gens, j'ai amélioré mon français et, surtout, j'ai obtenu ma première référence canadienne.\nJournaliste : Un conseil pour les nouveaux arrivants ?\nHomme : Ne restez pas seuls chez vous. Sortez, même si votre français n'est pas parfait.", [
      ['Selon l\'homme, qu\'est-ce que le bénévolat lui a surtout apporté ?', 'Une première référence au Canada', 'Un emploi dans son domaine', 'Un logement', 'Un diplôme canadien', '« et, surtout, j\'ai obtenu ma première référence canadienne ».'],
      ['Quel conseil donne-t-il aux nouveaux arrivants ?', 'Sortir et rencontrer des gens', 'Attendre de parler parfaitement français', 'Chercher d\'abord un logement', 'Suivre des cours en ligne', '« Ne restez pas seuls chez vous. Sortez, même si votre français n\'est pas parfait. »'],
    ]],
    ["Reportage. Dans ce quartier de Laval, une épicerie solidaire a ouvert ses portes en septembre. Ici, les familles à faible revenu paient leurs produits trente pour cent moins cher que dans un supermarché. Le magasin est géré par des bénévoles et financé en partie par la ville. Depuis l'ouverture, plus de quatre cents familles se sont inscrites. Seul problème : le local est déjà trop petit, et l'organisme cherche un nouvel espace pour l'an prochain.", [
      ['Qui peut profiter des prix réduits ?', 'Les familles à faible revenu', 'Tous les résidents de Laval', 'Les employés de la ville', 'Les bénévoles seulement', '« les familles à faible revenu paient leurs produits trente pour cent moins cher ».'],
      ['Quel problème l\'épicerie rencontre-t-elle ?', 'Son local est trop petit', 'Elle manque de bénévoles', 'Elle a perdu son financement', 'Elle a peu de clients', '« le local est déjà trop petit ».'],
    ]],

    { part: 'D', title: 'Documents sonores divers (questions 31 à 40)', help: 'Various everyday recordings: phone menus, ads, instructions, weather, conversations.' },
    ["Merci d'avoir appelé Hydro Services. Pour signaler une panne, faites le 1. Pour une question sur votre facture, faites le 2. Pour parler à un agent, restez en ligne.", [
      ['Une personne veut comprendre le montant de sa facture. Sur quelle touche doit-elle appuyer ?', '2', '1', '3', 'Aucune, elle reste en ligne', '« Pour une question sur votre facture, faites le 2. »'],
    ]],
    ["Ce week-end seulement, chez Meubles Laurentides : quarante pour cent de rabais sur tous les matelas et livraison gratuite pour tout achat de plus de cinq cents dollars. Offre valable jusqu'à dimanche dix-sept heures.", [
      ['Que faut-il faire pour obtenir la livraison gratuite ?', 'Dépenser plus de 500 $', 'Acheter un matelas', 'Venir avant dimanche midi', 'S\'inscrire en ligne', '« livraison gratuite pour tout achat de plus de cinq cents dollars ».'],
    ]],
    ["Météo pour demain : matinée ensoleillée mais froide, minimum de moins douze degrés. Les nuages arriveront en après-midi, suivis de neige en soirée. Prévoyez des conditions routières difficiles pour le retour à la maison.", [
      ['Quand la neige commencera-t-elle ?', 'Le soir', 'Le matin', 'À midi', 'Pendant la nuit précédente', '« suivis de neige en soirée ».'],
    ]],
    ["— Tu as vu ? Le gymnase ouvre à 5 h maintenant.\n— Ah oui ? C'est parfait pour moi, je pourrai m'entraîner avant le travail.\n— Moi, je préfère toujours y aller le soir, il y a moins de monde qu'on pense.", [
      ['Pourquoi cette nouvelle plaît-elle à la deuxième personne ?', 'Il pourra faire du sport avant de travailler', 'Il préfère s\'entraîner le soir', 'Le gymnase sera moins cher', 'Il travaille la nuit', '« je pourrai m\'entraîner avant le travail ».'],
    ]],
    ["Pour installer votre nouvelle imprimante, commencez par télécharger l'application sur votre téléphone. Ensuite, branchez l'imprimante et appuyez sur le bouton Wi-Fi pendant trois secondes. Ne branchez pas le câble USB avant la fin de l'installation.", [
      ['Que faut-il faire en premier ?', 'Télécharger l\'application', 'Brancher le câble USB', 'Appuyer sur le bouton Wi-Fi', 'Brancher l\'imprimante', '« commencez par télécharger l\'application ».'],
    ]],
    ["— Bonjour, je vous appelle parce que le chauffage ne fonctionne plus dans mon appartement depuis hier soir.\n— Je suis désolé. Notre technicien peut passer demain entre 13 h et 17 h. Est-ce que quelqu'un sera là ?\n— Je travaille, mais ma voisine a une clé. Je vais la prévenir.", [
      ['Comment le technicien pourra-t-il entrer ?', 'La voisine lui ouvrira', 'La locataire sera présente', 'Il a déjà une clé', 'Le concierge lui ouvrira', '« ma voisine a une clé. Je vais la prévenir. »'],
    ]],
    ["Message à tous les membres du club de lecture : notre rencontre de mars aura lieu exceptionnellement au café Le Signet, et non à la bibliothèque, qui sera fermée pour des rénovations. Le livre du mois reste le même.", [
      ['Qu\'est-ce qui change pour la rencontre de mars ?', 'Le lieu', 'La date', 'Le livre', 'L\'heure', '« au café Le Signet, et non à la bibliothèque ».'],
    ]],
    ["— Je pense acheter une voiture électrique, mais j'hésite.\n— Pourquoi ? Tu économiserais beaucoup d'essence.\n— Oui, mais je n'ai pas de garage pour installer une borne de recharge, et je fais souvent de longs trajets.", [
      ['Pourquoi la femme hésite-t-elle ?', 'Elle ne peut pas facilement recharger chez elle', 'Les voitures électriques sont trop chères', 'Elle n\'aime pas conduire', 'L\'essence n\'est pas chère', '« je n\'ai pas de garage pour installer une borne de recharge ».'],
    ]],
    ["Rappel important : en raison du congé férié de lundi, la collecte des ordures et du recyclage sera décalée d'une journée toute la semaine. Si votre collecte a normalement lieu le mardi, elle aura lieu le mercredi.", [
      ['Un résident a normalement sa collecte le jeudi. Quand aura-t-elle lieu cette semaine ?', 'Le vendredi', 'Le jeudi', 'Le mercredi', 'Le lundi', 'La collecte est « décalée d\'une journée » : jeudi devient vendredi.'],
    ]],
    ["— Alors, ce nouveau travail ?\n— Les collègues sont sympathiques et le salaire est meilleur, mais j'ai une heure de trajet chaque matin. Je vais demander si je peux faire du télétravail une ou deux journées par semaine.", [
      ['Qu\'est-ce qui pose problème à la personne dans son nouveau travail ?', 'Le temps de trajet', 'Les collègues', 'Le salaire', 'Les horaires de nuit', '« j\'ai une heure de trajet chaque matin ».'],
    ]],
  ],

  writing: {
    A: "Continuez cet article de journal : « Samedi dernier, un chien a retrouvé seul le chemin de sa maison après avoir parcouru plus de 50 kilomètres… » Racontez la suite en au moins 80 mots.",
    B: "« Les grandes villes devraient interdire les voitures dans leur centre-ville. » Vous écrivez une lettre au courrier des lecteurs d'un journal pour donner votre opinion. Présentez au moins trois arguments en au moins 200 mots.",
  },
  speaking: {
    A: "Vous voyez une annonce pour un cours de cuisine dans votre quartier. Vous téléphonez pour obtenir des informations. Posez une dizaine de questions : prix, horaires, durée, niveau, matériel, inscription…",
    B: "Vous avez vu une annonce pour un voyage organisé d'une semaine au Québec. Vous essayez de convaincre un ami de partir avec vous. Il a des objections : le prix, les dates, son travail…",
  },
};
