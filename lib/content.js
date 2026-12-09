'use strict';
// Seed content. Practice items written for this site; they are not official TEF Canada items.
// Reading/listening questions are copied into the database on first start, then managed in the admin panel.

const q = (section, passage, prompt, options, answer, explanation, premium) => ({ section, passage, prompt, options, answer, explanation, premium });

const QUESTIONS = [
  // ---------- Reading: free ----------
  q('reading', "Bibliothèque municipale — Fermeture exceptionnelle le lundi 14 avril pour l'inventaire. Les retours de documents restent possibles dans la boîte extérieure. Réouverture le mardi 15 avril à 10 h.",
    'Que peut-on faire à la bibliothèque le lundi 14 avril ?', ['Emprunter des livres', 'Rendre des livres', 'Utiliser les ordinateurs', "S'inscrire à un atelier"], 1,
    "« Les retours de documents restent possibles dans la boîte extérieure » : on peut rendre des livres, mais la bibliothèque est fermée.", 0),
  q('reading', "Madame, Monsieur, des travaux de peinture auront lieu dans les couloirs du 3 au 7 mars. Merci de ne laisser aucun objet personnel devant vos portes. L'ascenseur restera en service, mais l'escalier B sera fermé. — La gestion de l'immeuble",
    'Pendant les travaux, les locataires doivent :', ["utiliser l'escalier B", "libérer l'espace devant leur porte", 'quitter leur appartement', "éviter l'ascenseur"], 1,
    "« Merci de ne laisser aucun objet personnel devant vos portes » = libérer l'espace devant la porte.", 0),
  q('reading', '', "Selon l'avis précédent, qu'est-ce qui ne sera pas accessible ?", ["L'ascenseur", 'Les couloirs', "L'escalier B", 'Le stationnement'], 2,
    "« L'escalier B sera fermé » ; l'ascenseur reste en service.", 0),
  q('reading', 'Recherchons caissier ou caissière à temps partiel, soirs et fins de semaine. Expérience en service à la clientèle souhaitée, mais non exigée. Bilinguisme français-anglais obligatoire. Envoyez votre CV avant le 30 juin.',
    'Quelle condition est obligatoire pour ce poste ?', ["Avoir de l'expérience en service à la clientèle", 'Parler français et anglais', 'Travailler le matin', 'Avoir un diplôme universitaire'], 1,
    "« Bilinguisme français-anglais obligatoire ». L'expérience est seulement « souhaitée ».", 0),
  q('reading', "De plus en plus de Montréalais choisissent le vélo pour se rendre au travail, même en hiver. Selon la Ville, le nombre de cyclistes hivernaux a beaucoup augmenté ces dernières années, grâce notamment au déneigement prioritaire de certaines pistes cyclables. Certains commerçants craignent toutefois la disparition de places de stationnement.",
    'Pourquoi le nombre de cyclistes en hiver a-t-il augmenté ?', ['Les vélos sont devenus moins chers', 'Certaines pistes sont déneigées en priorité', 'Le stationnement est devenu gratuit', 'Les hivers sont moins froids'], 1,
    '« grâce notamment au déneigement prioritaire de certaines pistes cyclables ».', 0),
  q('reading', '', 'Que redoutent certains commerçants ?', ['La baisse du nombre de clients cyclistes', 'La perte de places de stationnement', 'Le déneigement des rues commerciales', 'La hausse des loyers'], 1,
    '« craignent la disparition de places de stationnement ». Redouter = craindre.', 0),
  q('reading', "Le télétravail a ses partisans et ses détracteurs. Pour les uns, il permet de gagner du temps et de mieux concilier vie professionnelle et vie familiale. Pour les autres, il isole les employés et brouille la frontière entre le bureau et la maison. La plupart des experts s'accordent néanmoins sur un point : la formule hybride semble offrir le meilleur des deux mondes.",
    'Selon ses détracteurs, le télétravail :', ['fait perdre du temps', 'isole les employés', 'coûte cher aux entreprises', 'réduit les salaires'], 1,
    "Les détracteurs (les critiques) disent qu'« il isole les employés ».", 0),
  q('reading', '', 'Sur quel point les experts sont-ils d\'accord ?', ['Le télétravail à 100 % est idéal', 'Le travail au bureau doit redevenir la norme', 'Un mélange de bureau et de domicile est la meilleure solution', 'Les employés doivent choisir seuls'], 2,
    '« la formule hybride semble offrir le meilleur des deux mondes » = un mélange bureau et maison.', 0),
  q('reading', '', 'Dans le texte, « brouiller la frontière » signifie :', ['rendre la séparation moins claire', 'fermer la frontière', 'traverser la frontière', 'protéger la séparation'], 0,
    'Brouiller = rendre confus. La limite entre travail et vie privée devient floue.', 0),
  q('reading', 'Posologie : prendre un comprimé matin et soir, pendant les repas. Ne pas dépasser quatre comprimés par jour. Tenir hors de la portée des enfants.',
    'Combien de comprimés peut-on prendre au maximum par jour ?', ['Un', 'Deux', 'Trois', 'Quatre'], 3, '« Ne pas dépasser quatre comprimés par jour ».', 0),
  // ---------- Reading: premium ----------
  q('reading', "Avis aux usagers — À compter du 1er septembre, les titres de transport mensuels ne seront plus vendus en format papier. Ils devront être chargés sur une carte à puce, disponible aux guichets des stations et dans les distributeurs automatiques.",
    'À partir du 1er septembre, les usagers devront :', ['acheter des billets à l\'unité', 'utiliser une carte à puce', 'payer uniquement en ligne', 'présenter une pièce d\'identité'], 1,
    'Les titres mensuels « devront être chargés sur une carte à puce ».', 1),
  q('reading', '', 'Où peut-on se procurer la carte ?', ['Uniquement sur Internet', 'Dans les dépanneurs', 'Aux guichets et dans les distributeurs automatiques', "À l'hôtel de ville"], 2,
    '« disponible aux guichets des stations et dans les distributeurs automatiques ».', 1),
  q('reading', "Bonjour Karim, je te confirme que la réunion d'équipe est avancée à 9 h demain, au lieu de 10 h 30. Elle aura lieu dans la salle B et non dans la salle A, car celle-ci est réservée pour une formation. Peux-tu apporter le rapport trimestriel ? Merci, Sophie",
    "Qu'est-ce qui change pour la réunion ?", ["Seulement l'heure", 'Seulement la salle', "L'heure et la salle", 'La date'], 2,
    'La réunion est « avancée à 9 h » et a lieu « dans la salle B et non dans la salle A ».', 1),
  q('reading', '', 'Que demande Sophie à Karim ?', ['De réserver la salle A', 'D\'apporter le rapport trimestriel', 'D\'animer la formation', 'D\'annuler la réunion'], 1,
    '« Peux-tu apporter le rapport trimestriel ? »', 1),
  q('reading', "Le gaspillage alimentaire coûte des centaines de dollars par année aux ménages canadiens. Pour le réduire, les spécialistes recommandent de planifier ses repas, de vérifier le contenu du réfrigérateur avant de faire l'épicerie et de congeler les restes plutôt que de les jeter.",
    "Lequel de ces conseils n'est PAS donné dans le texte ?", ['Planifier ses repas', 'Congeler les restes', 'Acheter en grande quantité', 'Vérifier le réfrigérateur avant l\'épicerie'], 2,
    "Le texte ne parle jamais d'acheter en grande quantité ; les trois autres conseils y figurent.", 1),
  q('reading', '', 'Selon le texte, le gaspillage alimentaire :', ['coûte cher aux familles', 'a disparu au Canada', 'concerne surtout les restaurants', 'est causé par les épiceries'], 0,
    '« coûte des centaines de dollars par année aux ménages ».', 1),
  q('reading', "Concours de photographie — Ouvert aux résidents de la ville âgés de 16 ans et plus. Thème : « Ma ville en hiver ». Maximum de deux photos par participant. Les photos doivent avoir été prises au cours de la dernière année. Date limite : 15 février.",
    'Qui peut participer au concours ?', ['Un touriste de 30 ans', 'Un résident de 14 ans', 'Un résident de 17 ans', "N'importe qui"], 2,
    'Il faut être résident de la ville et avoir 16 ans ou plus.', 1),
  q('reading', '', 'Une photo prise il y a trois ans est-elle acceptée ?', ['Oui, si le thème est respecté', 'Non, elle doit dater de la dernière année', "Oui, s'il n'y a qu'une photo", 'Non, seules les photos en couleur sont acceptées'], 1,
    '« Les photos doivent avoir été prises au cours de la dernière année ».', 1),
  q('reading', "Faut-il interdire les téléphones cellulaires à l'école ? Pour plusieurs enseignants, la réponse est oui : les élèves seraient plus concentrés et moins exposés à la cyberintimidation. D'autres estiment au contraire qu'il vaut mieux apprendre aux jeunes à utiliser ces outils de façon responsable que de les bannir.",
    "Selon les partisans de l'interdiction, quel serait un avantage ?", ['Des élèves plus concentrés', 'Des cours plus courts', 'Moins de devoirs', 'Des écoles moins chères'], 0,
    '« les élèves seraient plus concentrés ».', 1),
  q('reading', '', 'Quelle est la position des opposants à l\'interdiction ?', ['Les téléphones doivent être gratuits', 'Il faut apprendre aux jeunes à bien les utiliser', 'Les enseignants doivent aussi les interdire chez eux', 'La cyberintimidation n\'existe pas'], 1,
    '« il vaut mieux apprendre aux jeunes à utiliser ces outils de façon responsable ».', 1),
  // ---------- Listening: free ----------
  q('listening', 'Bonjour, ici le cabinet du docteur Tremblay. Votre rendez-vous de jeudi est déplacé à vendredi, même heure. Merci de nous rappeler pour confirmer.',
    'Que doit faire la personne ?', ['Venir jeudi comme prévu', 'Annuler son rendez-vous', 'Rappeler pour confirmer', 'Choisir une nouvelle heure'], 2,
    "« Merci de nous rappeler pour confirmer ». L'heure ne change pas.", 0),
  q('listening', 'Mesdames et messieurs, le train à destination de Québec partira avec vingt minutes de retard en raison d\'un problème technique. Nous nous excusons pour ce désagrément.',
    'Pourquoi le train part-il en retard ?', ['À cause de la météo', 'À cause d\'un problème technique', 'Parce qu\'il manque un employé', 'À cause de travaux'], 1, '« en raison d\'un problème technique ».', 0),
  q('listening', "Salut, c'est Julie. Je ne pourrai pas venir au cinéma ce soir, j'ai trop de travail. On peut y aller samedi après-midi si tu veux ?",
    'Que propose Julie ?', ["D'aller au cinéma samedi après-midi", 'De travailler ensemble ce soir', "D'aller au cinéma ce soir", "D'annuler définitivement la sortie"], 0,
    '« On peut y aller samedi après-midi si tu veux ? »', 0),
  // ---------- Listening: premium ----------
  q('listening', "Bonjour, ici Marc de l'agence immobilière. L'appartement que vous avez visité mardi est toujours disponible. Le propriétaire accepte les animaux, mais il demande un dépôt supplémentaire de deux cents dollars. Rappelez-moi avant vendredi si vous êtes intéressé.",
    'Quelle condition le propriétaire pose-t-il ?', ['Pas d\'animaux', 'Un dépôt supplémentaire', 'Un bail de deux ans', 'Une visite vendredi'], 1,
    '« il demande un dépôt supplémentaire de deux cents dollars ».', 1),
  q('listening', "Attention, s'il vous plaît. En raison de la tempête de neige, toutes les écoles de la région seront fermées demain. Les activités sportives de la fin de semaine sont également annulées.",
    "Qu'est-ce qui est annulé en plus de l'école ?", ['Les transports en commun', 'Les activités sportives de la fin de semaine', 'Les examens de juin', 'Les cours en ligne'], 1,
    '« Les activités sportives de la fin de semaine sont également annulées ».', 1),
  q('listening', "Bienvenue au musée des Beaux-Arts. Les visites guidées en français ont lieu tous les jours à onze heures et à quatorze heures. Elles sont gratuites avec votre billet d'entrée. Les sacs à dos doivent être laissés au vestiaire.",
    'Que doivent faire les visiteurs avec leur sac à dos ?', ['Le garder sur le dos', 'Le laisser au vestiaire', 'Le faire vérifier à l\'entrée', 'Le payer'], 1, '« Les sacs à dos doivent être laissés au vestiaire ».', 1),
  q('listening', "Salut Amir, c'est Nadia. Je suis à l'épicerie. Ils n'ont plus de tomates fraîches, alors je prends des tomates en conserve pour la sauce. Dis-moi si on a encore du fromage à la maison.",
    'Que demande Nadia ?', ["S'il reste du fromage à la maison", "D'acheter des tomates", 'De préparer la sauce', "De venir à l'épicerie"], 0, '« Dis-moi si on a encore du fromage à la maison ».', 1),
  q('listening', "Selon une étude récente, beaucoup d'adultes passent plusieurs heures par jour devant un écran en dehors du travail. Les chercheurs recommandent de faire des pauses régulières et d'éviter les écrans une heure avant le coucher.",
    'Que recommandent les chercheurs ?', ['Travailler moins', "Éviter les écrans avant d'aller dormir", 'Acheter des écrans plus grands', 'Regarder la télévision le matin'], 1,
    '« éviter les écrans une heure avant le coucher ».', 1),
];

const WRITING = [
  { id: 'a1', title: 'Section A · Fait divers', minutes: 25, min: 80, premium: false,
    prompt: "Continuez cet article de journal : « Samedi dernier, un chien a retrouvé seul le chemin de sa maison après avoir parcouru plus de 50 kilomètres… » Racontez la suite en au moins 80 mots.",
    checklist: ["Je raconte la suite au passé composé et à l'imparfait", "J'ajoute des détails : lieux, personnes, émotions", "Je termine l'article par une fin claire", 'Je relis les accords et la ponctuation'] },
  { id: 'b1', title: "Section B · Lettre d'opinion", minutes: 35, min: 200, premium: false,
    prompt: "« Les grandes villes devraient interdire les voitures dans leur centre-ville. » Vous écrivez une lettre au journal pour donner votre opinion. Présentez au moins trois arguments en au moins 200 mots.",
    checklist: ["J'annonce clairement mon opinion dès l'introduction", 'Je donne trois arguments avec des exemples', "J'utilise des connecteurs : d'abord, de plus, cependant, en conclusion", 'Je termine par une formule de politesse'] },
  { id: 'a2', title: 'Section A · Fait divers', minutes: 25, min: 80, premium: true,
    prompt: "Continuez cet article : « Hier matin, les clients d'un café du centre-ville ont eu une drôle de surprise en arrivant… » Racontez la suite en au moins 80 mots.",
    checklist: ['Je situe la scène : où, quand, qui', 'Je raconte les événements dans l\'ordre', "J'utilise des verbes de récit variés", 'Je termine par une fin claire'] },
  { id: 'b2', title: "Section B · Lettre d'opinion", minutes: 35, min: 200, premium: true,
    prompt: "« Le télétravail devrait devenir la norme pour tous les emplois de bureau. » Vous écrivez une lettre au journal pour donner votre opinion. Présentez au moins trois arguments en au moins 200 mots.",
    checklist: ['Je donne mon opinion dès le début', 'Je présente trois arguments développés', 'Je réponds à un argument contraire', 'Je conclus en reprenant mon opinion'] },
];

const SPEAKING = [
  { id: 'a1', title: 'Section A · Obtenir des informations', seconds: 300, premium: false,
    prompt: "Vous voyez une annonce pour un cours de cuisine dans votre quartier. Vous téléphonez pour obtenir des informations. Posez une dizaine de questions : prix, horaires, durée, niveau, matériel, inscription…",
    checklist: ['Je salue et je me présente', 'Je pose des questions variées (Est-ce que… ? Combien… ? Quand… ?)', 'Je reformule si je ne comprends pas', 'Je remercie et je conclus poliment'] },
  { id: 'b1', title: 'Section B · Convaincre', seconds: 600, premium: false,
    prompt: "Vous avez vu une annonce pour un voyage organisé d'une semaine au Québec. Vous essayez de convaincre un ami de partir avec vous. Il a des objections : prix, dates, travail…",
    checklist: ["Je présente l'offre de façon positive", 'Je réponds à chaque objection avec un argument', "J'utilise le conditionnel : on pourrait, ce serait…", 'Je propose un compromis à la fin'] },
  { id: 'a2', title: 'Section A · Obtenir des informations', seconds: 300, premium: true,
    prompt: "Vous voulez inscrire votre enfant à un camp de jour cet été. Vous téléphonez au centre communautaire pour obtenir des informations : âge, dates, activités, repas, prix…",
    checklist: ['Je pose au moins dix questions', 'Je varie les formes de questions', 'Je demande des précisions', 'Je conclus poliment'] },
  { id: 'b2', title: 'Section B · Convaincre', seconds: 600, premium: true,
    prompt: "Vous avez trouvé une annonce pour adopter un chien dans un refuge. Vous essayez de convaincre votre colocataire. Il hésite : le temps, l'argent, l'appartement…",
    checklist: ["J'explique les avantages", 'Je réponds aux objections une par une', "Je donne des exemples concrets", 'Je propose une solution pour chaque problème'] },
];

// IRCC equivalency, TEF Canada tests taken after Dec 10, 2023: minimum score per NCLC level
// in order [reading, writing, listening, speaking].
const NCLC = { 10: [546, 558, 546, 556], 9: [503, 512, 503, 518], 8: [462, 472, 462, 494], 7: [434, 428, 434, 456], 6: [393, 379, 393, 422], 5: [352, 330, 352, 387], 4: [306, 268, 306, 328] };
function nclcLevel(skill, score) {
  for (const lv of [10, 9, 8, 7, 6, 5, 4]) if (score >= NCLC[lv][skill]) return lv;
  return 0;
}

const PRICING = { premiumPrice: '$24.99', premiumTerm: '3 months of access' };

module.exports = { QUESTIONS, WRITING, SPEAKING, NCLC, nclcLevel, PRICING };

// The teacher's own TEF Canada results (from the official attestation; personal details left out).
const TEACHER = {
  name: 'Sahil Singh',
  session: 'November 2, 2025',
  validUntil: 'November 3, 2027',
  scores: [
    { skill: 'Reading', fr: 'Compréhension écrite', score: 697, cefr: 'C2', nclc: 12 },
    { skill: 'Writing', fr: 'Expression écrite', score: 513, cefr: 'C1', nclc: 9 },
    { skill: 'Listening', fr: 'Compréhension orale', score: 484, cefr: 'B2', nclc: 8 },
    { skill: 'Speaking', fr: 'Expression orale', score: 483, cefr: 'B2', nclc: 7 },
  ],
};
module.exports.TEACHER = TEACHER;
