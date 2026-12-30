import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from bi import *
from samples_wa import WA
from samples_wb import WB
from samples_sb import SB

def sample_html(pairs, minw):
    n = len(' '.join(fr for fr, _ in pairs).split())
    body = ''.join(bi(E(fr), en) for fr, en in pairs)
    return f'<details class="story"><summary><b>Sample answer</b> · {n} mots<span class="en"> · open it after you write your own</span></summary>{body}</details>'

def prompts_with_samples(items, samples, start, minw):
    h = '<ol class="bilist" start="%d">' % (start + 1)
    for k, (fr, en) in enumerate(items):
        h += f'<li><span class="fr">{fr}</span><span class="en">{E(en)}</span>{sample_html(samples[start + k], minw)}</li>'
    return h + '</ol>\n'


out = []
w = out.append
w(note('<b>How this page works:</b> the four tasks are in exam order: Writing A, Writing B, Speaking A, Speaking B. Every French line has its English meaning under it. Use the <b>Hide English</b> button at the top when you want to test yourself.'))

# ---------------- WRITING A ----------------
w(h2('ecrit-a', 'Expression écrite · Section A : le fait divers', 'Writing · Section A: the news story (25 min, 80+ words)', 'Writing A'))
w(card(
  bi('<b>La consigne :</b> on vous donne le début d\'un article de journal. Vous écrivez la suite.', 'The task: you get the first line of a newspaper article. You write the rest of the story.') +
  bi('<b>Ce qu\'on attend :</b> quand, où, qui, comment et la fin de l\'histoire ; au moins une phrase au passif ; une citation à la fin.', 'What examiners want: when, where, who, how and the ending; at least one passive sentence; a quote at the end.') +
  bi('<b>Le plan en 3 paragraphes :</b> 1) l\'événement et le contexte, 2) ce qui s\'est passé ensuite, 3) la conclusion et une citation.', 'The 3-paragraph plan: 1) the event and the setting, 2) what happened next, 3) the ending and a quote.')))
groupsA = [
  ('Découvertes et objets insolites', 'Discoveries and strange objects', [
    ("En vidant le grenier de sa grand-mère, un jeune homme découvre une boîte fermée à clé…", "While emptying his grandmother's attic, a young man finds a locked box…"),
    ("Un retraité achète un vieux fauteuil dans une vente-débarras et trouve quelque chose de surprenant dans le rembourrage…", "A retiree buys an old armchair at a garage sale and finds something surprising in the stuffing…"),
    ("En faisant son jogging au parc, une femme remarque un sac abandonné sous un banc…", "While jogging in the park, a woman notices a bag left under a bench…"),
    ("Un automobiliste entend un bruit étrange venant du coffre de sa voiture sur l'autoroute…", "A driver hears a strange noise coming from his car trunk on the highway…")]),
  ('Actes héroïques et entraide', 'Heroic acts and helping others', [
    ("Une adolescente de 15 ans sauve un enfant tombé dans un étang gelé…", "A 15-year-old girl saves a child who fell into a frozen pond…"),
    ("Un chauffeur d'autobus s'arrête en pleine route pour aider une personne âgée perdue…", "A bus driver stops in the middle of his route to help a lost elderly person…"),
    ("Un livreur aperçoit de la fumée sortant d'une maison et intervient avant l'arrivée des pompiers…", "A delivery driver sees smoke coming out of a house and acts before the firefighters arrive…")]),
  ('Situations étonnantes ou drôles', 'Surprising or funny situations', [
    ("Un passager arrive à l'aéroport déguisé en personnage de film et se fait remarquer par la sécurité…", "A passenger arrives at the airport dressed as a movie character and gets noticed by security…"),
    ("Un raton laveur entre dans une épicerie du centre-ville et refuse d'en sortir…", "A raccoon walks into a downtown grocery store and refuses to leave…"),
    ("Une sportive de 75 ans remporte une compétition nationale après avoir commencé l'entraînement à 60 ans…", "A 75-year-old athlete wins a national competition after starting training at 60…")]),
  ('Incidents, police et vie urbaine', 'Incidents, police and city life', [
    ("Hier soir, une panne d'électricité géante a plongé tout un quartier dans le noir pendant un concert…", "Last night, a huge power outage plunged a whole neighbourhood into darkness during a concert…"),
    ("Un vol de vélos électriques a été déjoué grâce à l'alerte d'un voisin…", "A theft of electric bikes was stopped thanks to a neighbour's warning…"),
    ("Des clientes retournent dans un restaurant avec la police après avoir payé l'addition…", "Some customers go back to a restaurant with the police after paying the bill…")]),
  ('Amour et relations', 'Love and relationships', [
    ("Une demande en mariage au sommet d'une montagne ne se passe pas comme prévu…", "A marriage proposal at the top of a mountain doesn't go as planned…"),
    ("Deux frères séparés depuis 40 ans se retrouvent par hasard dans un supermarché…", "Two brothers separated for 40 years meet by chance in a supermarket…")]),
]
ia = 0
for fr, en, items in groupsA:
    w(h3(fr, en)); w(prompts_with_samples(items, WA, ia, 80)); ia += len(items)
assert ia == len(WA), (ia, len(WA))

# ---------------- WRITING B ----------------
w(h2('ecrit-b', 'Expression écrite · Section B : la lettre d\'opinion', 'Writing · Section B: the opinion letter (35 min, 200+ words)', 'Writing B'))
w(card(
  bi('<b>La consigne :</b> vous avez lu une affirmation dans un journal. Vous écrivez une lettre au rédacteur pour donner votre opinion.', 'The task: you read a statement in a newspaper. You write a letter to the editor giving your opinion.') +
  bi('<b>Ce qu\'on attend :</b> au moins trois arguments, chacun avec un exemple concret.', 'What examiners want: at least three arguments, each with a concrete example.') +
  bi('<b>Le plan :</b> introduction (2 phrases) → 3 paragraphes (idée, explication, exemple) → conclusion → formule de politesse.', 'The plan: introduction (2 sentences) → 3 paragraphs (idea, explanation, example) → conclusion → formal closing.')))
groupsB = [
  ('Travail et société', 'Work and society', [
    ("« Les postes à responsabilité devraient être réservés aux personnes de plus de 50 ans. »", "\"Positions of responsibility should be reserved for people over 50.\""),
    ("« Une courte sieste au travail devrait être autorisée dans toutes les entreprises. »", "\"A short nap at work should be allowed in every company.\""),
    ("« Le télétravail ne profite qu'aux personnes aisées. »", "\"Working from home only benefits well-off people.\""),
    ("« La semaine de travail de quatre jours devrait devenir la norme. »", "\"The four-day work week should become the norm.\"")]),
  ('Technologie et relations', 'Technology and relationships', [
    ("« Il est facile de se faire de vrais amis en ligne. »", "\"It's easy to make real friends online.\""),
    ("« Les réseaux sociaux détruisent les relations humaines. »", "\"Social media is destroying human relationships.\""),
    ("« Toutes les personnes âgées devraient être équipées d'un smartphone. »", "\"Every senior should be given a smartphone.\"")]),
  ('Jeunes, école et éducation', 'Young people, school and education', [
    ("« Les jeunes de 16 ans devraient avoir le droit de voter. »", "\"16-year-olds should have the right to vote.\""),
    ("« Les adolescents devraient pouvoir dépenser leur argent de poche comme ils le veulent. »", "\"Teenagers should be able to spend their pocket money however they want.\""),
    ("« Apprendre à jouer d'un instrument de musique devrait être obligatoire à l'école. »", "\"Learning a musical instrument should be compulsory at school.\""),
    ("« Il faut interdire les devoirs à la maison à l'école primaire. »", "\"Homework should be banned in elementary school.\"")]),
  ('Ville, sécurité et culture', 'City, safety and culture', [
    ("« Il faut installer des caméras de surveillance dans tous les espaces publics. »", "\"Security cameras should be installed in all public spaces.\""),
    ("« Les trottinettes électriques sont un danger dans les villes. »", "\"Electric scooters are a danger in cities.\""),
    ("« Dans 50 ans, plus personne ne lira de livres. »", "\"In 50 years, nobody will read books anymore.\"")]),
]
ib = 0
for fr, en, items in groupsB:
    w(h3(fr, en)); w(prompts_with_samples(items, WB, ib, 200)); ib += len(items)
assert ib == len(WB), (ib, len(WB))

# ---------------- SPEAKING A ----------------
w(h2('oral-a', 'Expression orale · Section A : obtenir des informations', 'Speaking · Section A: asking for information (5 min)', 'Speaking A'))
w(card(
  bi('<b>La consigne :</b> vous lisez une annonce et vous téléphonez pour obtenir des informations. L\'examinateur joue le rôle de la personne au téléphone.', 'The task: you read an ad and phone for information. The examiner plays the person on the phone.') +
  bi('<b>Ce qu\'on attend :</b> environ 10 à 15 questions variées et polies, et une conversation qui continue sans silence.', 'What examiners want: about 10–15 varied, polite questions and a conversation that keeps going with no silence.') +
  bi('<b>Astuce :</b> réagissez à chaque réponse (« Ah, d\'accord », « C\'est intéressant ») avant la question suivante.', 'Tip: react to each answer ("Oh, okay", "That\'s interesting") before your next question.')))
w(h3('Le script d\'ouverture (à apprendre par cœur)', 'Opening script (learn it by heart)'))
w(lst([
  ("Bonjour Madame / Monsieur, je m'appelle … . Je vous appelle au sujet de votre annonce que j'ai vue sur Internet.", "Hello, my name is … . I'm calling about your ad that I saw online."),
  ("Elle m'intéresse beaucoup, mais j'aurais quelques questions avant de me décider. Est-ce que vous avez quelques minutes ?", "I'm very interested, but I have a few questions before I decide. Do you have a few minutes?")], ordered=False))
w(h3('Le script de clôture', 'Closing script'))
w(lst([
  ("Merci beaucoup pour toutes ces informations, c'est très clair.", "Thank you very much for all this information, it's very clear."),
  ("Je vais réfléchir et je vous rappelle d'ici la fin de la semaine. Bonne journée !", "I'll think about it and call you back by the end of the week. Have a good day!")], ordered=False))

topicsA = [
  ("Annonce : « Voyages Horizon — Circuits organisés vers 300 destinations. Catalogue gratuit sur demande. »", "Ad: \"Horizon Travel — Guided tours to 300 destinations. Free catalogue on request.\"", [
    ("Comment est-ce que je peux recevoir votre catalogue ? Est-il vraiment gratuit ?", "How can I get your catalogue? Is it really free?"),
    ("Proposez-vous des circuits en Asie, par exemple en Inde ?", "Do you offer tours in Asia, for example India?"),
    ("Quelle est la durée des circuits ? Y a-t-il des formules d'une semaine ?", "How long are the tours? Are there one-week options?"),
    ("Quelle est la prochaine date de départ disponible ?", "When is the next available departure date?"),
    ("Pourriez-vous me donner une idée du prix pour une semaine ?", "Could you give me an idea of the price for one week?"),
    ("Qu'est-ce qui est compris dans le prix : le vol, l'hôtel, les repas ?", "What's included in the price: the flight, the hotel, the meals?"),
    ("Combien de personnes y a-t-il habituellement dans un groupe ?", "How many people are usually in a group?"),
    ("Est-ce que je dois partager ma chambre, ou il existe une chambre individuelle ?", "Do I have to share my room, or is a single room available?"),
    ("Le groupe est-il accompagné d'un guide qui parle français ou anglais ?", "Is the group accompanied by a guide who speaks French or English?"),
    ("Proposez-vous une réduction pour les étudiants ou les réservations à l'avance ?", "Do you offer a discount for students or early bookings?"),
    ("Comment puis-je réserver ? En ligne, par téléphone ou à votre agence ?", "How can I book? Online, by phone or at your agency?"),
    ("Quels sont les moyens de paiement acceptés ? Peut-on payer en plusieurs fois ?", "What payment methods do you accept? Can I pay in instalments?"),
    ("Y a-t-il des frais si j'annule ou si je change mes dates ?", "Are there fees if I cancel or change my dates?"),
    ("Faut-il prendre une assurance voyage ? Est-ce que vous en proposez une ?", "Do I need travel insurance? Do you offer one?"),
    ("Quels documents dois-je préparer : passeport, visa ?", "What documents do I need to prepare: passport, visa?")]),
  ("Annonce : « Centre communautaire Les Érables — Cours de cuisine du monde, le soir. Places limitées. »", "Ad: \"Les Érables Community Centre — World cuisine classes in the evening. Limited spots.\"", [
    ("Quels types de cuisine proposez-vous ?", "What kinds of cuisine do you offer?"),
    ("Les cours ont lieu quels soirs, et à quelle heure ?", "Which evenings are the classes, and at what time?"),
    ("Combien de temps dure chaque cours ?", "How long does each class last?"),
    ("Est-ce que les cours sont adaptés aux débutants ?", "Are the classes suitable for beginners?"),
    ("Combien de participants y a-t-il par groupe ?", "How many participants are there per group?"),
    ("Quel est le prix d'une séance, et existe-t-il un forfait pour plusieurs cours ?", "What's the price of one session, and is there a package for several classes?"),
    ("Les ingrédients sont-ils fournis, ou faut-il les apporter ?", "Are the ingredients provided, or do we bring them?"),
    ("Est-ce qu'on peut repartir avec ce qu'on a préparé ?", "Can we take home what we cooked?"),
    ("Qui donne les cours ? Ce sont des chefs professionnels ?", "Who teaches the classes? Are they professional chefs?"),
    ("Est-ce que vous tenez compte des allergies alimentaires ?", "Do you take food allergies into account?"),
    ("Comment est-ce que je peux m'inscrire, et avant quelle date ?", "How can I sign up, and by what date?"),
    ("Si je rate un cours, est-ce que je peux le rattraper ?", "If I miss a class, can I make it up?"),
    ("Y a-t-il un stationnement au centre, ou un arrêt d'autobus à proximité ?", "Is there parking at the centre, or a bus stop nearby?")]),
  ("Annonce : « Salle de sport ÉnerFit — Ouverture ! Abonnement découverte d'un mois. »", "Ad: \"ÉnerFit Gym — Now open! One-month trial membership.\"", [
    ("Quel est le prix de l'abonnement découverte ?", "How much is the trial membership?"),
    ("Qu'est-ce qui est inclus : la musculation, les cours collectifs, la piscine ?", "What's included: weights, group classes, the pool?"),
    ("Quels sont vos horaires d'ouverture, en semaine et le week-end ?", "What are your opening hours, weekdays and weekends?"),
    ("Est-ce qu'il y a des entraîneurs pour aider les nouveaux membres ?", "Are there trainers to help new members?"),
    ("Proposez-vous un programme adapté si j'ai mal au dos ?", "Do you offer an adapted program if I have back pain?"),
    ("La salle est-elle très fréquentée le soir ?", "Is the gym very busy in the evening?"),
    ("Après le premier mois, quel est le prix de l'abonnement normal ?", "After the first month, how much is the regular membership?"),
    ("Est-ce que je dois signer un contrat d'un an ?", "Do I have to sign a one-year contract?"),
    ("Comment est-ce que je peux annuler mon abonnement ?", "How can I cancel my membership?"),
    ("Y a-t-il des vestiaires avec des casiers et des douches ?", "Are there change rooms with lockers and showers?"),
    ("Puis-je venir visiter la salle avant de m'inscrire ?", "Can I visit the gym before signing up?"),
    ("Avez-vous des réductions pour les étudiants ou les employés municipaux ?", "Do you have discounts for students or city employees?")]),
]
for i, (fr, en, qs) in enumerate(topicsA, 1):
    w(h3(f'Sujet {i}', f'Topic {i}')); w(bi(f'<i>{fr}</i>', en)); w(lst(qs))

# ---------------- SPEAKING B ----------------
w(h2('oral-b', 'Expression orale · Section B : convaincre un(e) ami(e)', 'Speaking · Section B: convincing a friend (10 min)', 'Speaking B'))
w(card(
  bi('<b>La consigne :</b> vous présentez une annonce à un(e) ami(e) et vous essayez de le/la convaincre. L\'examinateur fait des objections.', 'The task: you present an ad to a friend and try to convince them. The examiner raises objections.') +
  bi('<b>Ce qu\'on attend :</b> une présentation claire de l\'annonce, puis une réponse argumentée à chaque objection.', 'What examiners want: a clear presentation of the ad, then a reasoned answer to each objection.') +
  bi('<b>Astuce :</b> préparez deux réponses par objection et utilisez les deux genres : « Tu ne seras pas déçu(e) ».', 'Tip: prepare two answers per objection and use both genders: "You won\'t be disappointed".')))
w(h3("Le script d'introduction (à adapter à chaque sujet)", 'Introduction script (adapt it to each topic)'))
w(lst([
  ("<b>L'accroche :</b> J'ai une super bonne nouvelle pour toi ! Aujourd'hui, je suis tombé(e) sur une annonce très intéressante et j'ai tout de suite pensé à toi, car je sais que tu aimes … / que tu cherches …", "The hook: I have great news for you! Today I came across a really interesting ad and immediately thought of you, because I know you like … / you're looking for …"),
  ("<b>Le sujet :</b> Il s'agit de … As-tu quelques minutes pour que je t'explique ?", "The topic: It's about … Do you have a few minutes so I can explain?"),
  ("<b>L'objectif :</b> L'objectif est de … C'est une activité à la fois … et … ", "The goal: The goal is to … It's an activity that's both … and …"),
  ("<b>Les détails de l'annonce :</b> De surcroît, l'annonce mentionne que … En effet, … Par ailleurs, … Enfin, …", "The ad's details: What's more, the ad says that … Indeed, … Also, … Finally, …"),
  ("<b>L'invitation :</b> Franchement, on devrait y aller ensemble ! Si tu veux, on peut visiter leur site pour avoir plus d'informations. Dis-moi, qu'en penses-tu ?", "The invitation: Honestly, we should go together! If you like, we can visit their website for more information. Tell me, what do you think?")]))
w(h3('Comment répondre à une objection', 'How to answer an objection'))
w(lst([
  ("<b>1. Montrer qu'on comprend :</b> Je comprends tout à fait… · Je vois ton point… · Ta peur est tout à fait raisonnable… · Franchement, j'avais le même doute au début…", "1. Show you understand: I totally understand… · I see your point… · Your fear is completely reasonable… · Honestly, I had the same doubt at first…"),
  ("<b>2. Donner une solution concrète tirée de l'annonce :</b> Mais l'annonce mentionne que… · Les organisateurs fournissent…", "2. Give a concrete solution from the ad: But the ad says… · The organisers provide…"),
  ("<b>3. Ajouter un argument personnel :</b> En plus, moi-même, j'ai déjà… · Je serai avec toi du début à la fin.", "3. Add a personal argument: Plus, I've already… myself · I'll be with you from start to finish."),
  ("<b>4. Proposer une vérification ou un compromis :</b> On peut appeler le service client ensemble… · Essaie une fois, et après tu décideras.", "4. Offer a check or a compromise: We can call customer service together… · Try it once, then decide.")], ordered=False))
w(h3('Le script de conclusion', 'Closing script'))
w(lst([
  ("Écoute, je comprends que tu hésites, mais tu ne le sauras jamais si tu n'essaies pas.", "Look, I understand you're hesitating, but you'll never know if you don't try."),
  ("On regarde leur site ensemble ce soir ? Comme ça, tu pourras décider tranquillement.", "Shall we look at their website together tonight? That way you can decide calmly.")], ordered=False))

for i, (tfr, ten, pres, objs) in enumerate(SB, 1):
    w(h3(f'Sujet {i} : {tfr}', f'Topic {i}: {ten}'))
    w(card(''.join(bi(E(fr), en) for fr, en in pres)))
    for k, (ofr, oen, afr, aen) in enumerate(objs, 1):
        w('<div class="obj">' + bi(f'<b>Objection {k} :</b> « {E(ofr)} »', f'Objection {k}: "{oen}"') + bi(f'<span class="ans">Réponse :</span> {E(afr)}', aen) + '</div>\n')

topicsB = [
  ("Devenir gardien(ne) de maison pendant les vacances", "House-sitting during the holidays",
   "Il s'agit d'une famille qui cherche quelqu'un pour garder sa maison au bord d'un lac pendant deux semaines en juillet, en échange du logement gratuit.",
   "A family is looking for someone to look after their lakeside house for two weeks in July, in exchange for free accommodation.", [
    ("C'est une trop grande responsabilité.", "It's too much responsibility.",
     [("Je te comprends, mais la famille laisse une liste claire de tâches. Il suffit de la suivre.", "I understand, but the family leaves a clear list of tasks. You just follow it."),
      ("Et tu es la personne la plus fiable que je connaisse. Tu gères déjà ton travail et ton appartement.", "And you're the most reliable person I know. You already manage your job and your apartment.")]),
    ("Ce ne sont pas de vraies vacances.", "That's not a real holiday.",
     [("Au contraire ! Les tâches prennent une heure par jour. Le reste du temps, tu profites du lac.", "On the contrary! The tasks take one hour a day. The rest of the time, you enjoy the lake."),
      ("Et tu économises l'hôtel. Avec cet argent, tu pourras t'offrir un autre voyage.", "And you save on a hotel. With that money, you can treat yourself to another trip.")]),
    ("Je n'y connais rien en jardinage.", "I know nothing about gardening.",
     [("Ce n'est pas nécessaire : il faut juste arroser les plantes. C'est à la portée de tout le monde.", "You don't need to: you just water the plants. Anyone can do it."),
      ("Tu pourrais même apprendre quelque chose de nouveau. Qui sait, ça va peut-être te plaire !", "You might even learn something new. Who knows, you might like it!")]),
    ("Je risque de m'ennuyer tout(e) seul(e).", "I might get bored all alone.",
     [("Tu peux inviter des amis le week-end. On pourrait même venir te voir !", "You can invite friends on the weekend. We could even come visit you!"),
      ("Il y a des activités autour du lac : kayak, randonnée, marché local. Tu ne vas pas t'ennuyer.", "There are activities around the lake: kayaking, hiking, a local market. You won't get bored.")]),
    ("Ça devrait être payé.", "It should be paid.",
     [("Le logement gratuit au bord d'un lac, ça vaut des centaines de dollars. C'est déjà une forme de paiement.", "Free lakeside accommodation is worth hundreds of dollars. That's already a form of payment."),
      ("Et c'est une bonne référence : d'autres familles pourraient te demander ensuite.", "And it's a good reference: other families might ask you next.")]),
   ]),
  ("Animer une émission sur une radio de quartier", "Hosting a show on a community radio",
   "Il s'agit d'une radio de quartier qui cherche des bénévoles pour animer une émission d'une heure par semaine sur la vie locale.",
   "A community radio station is looking for volunteers to host a one-hour weekly show about local life.", [
    ("Je n'ai aucune formation.", "I have no training.",
     [("L'annonce précise qu'une formation gratuite est offerte aux débutants.", "The ad says free training is offered to beginners."),
      ("Beaucoup d'animateurs ont commencé sans expérience. L'important, c'est la motivation.", "Many hosts started with no experience. What matters is motivation.")]),
    ("Je manque d'aisance à l'oral.", "I'm not comfortable speaking.",
     [("Justement, c'est l'occasion idéale pour progresser. Et ça t'aidera au travail aussi.", "Exactly, it's the perfect chance to improve. And it will help you at work too."),
      ("Tu pourras préparer tes textes à l'avance. Tu ne seras pas obligé(e) d'improviser.", "You can prepare your scripts in advance. You won't have to improvise.")]),
    ("Préparer une émission prend trop de temps.", "Preparing a show takes too much time.",
     [("C'est seulement une heure par semaine, et tu peux choisir ton créneau.", "It's only one hour a week, and you can choose your time slot."),
      ("Tu peux parler de sujets que tu connais déjà, donc la préparation sera rapide.", "You can talk about topics you already know, so preparing will be quick.")]),
    ("Personne n'écoute cette radio.", "Nobody listens to this station.",
     [("Elle a beaucoup d'auditeurs dans le quartier, surtout les personnes âgées.", "It has many listeners in the neighbourhood, especially seniors."),
      ("Et les émissions sont aussi diffusées en podcast, donc tout le monde peut les écouter en ligne.", "And the shows are also released as podcasts, so anyone can listen online.")]),
    ("Aujourd'hui, tout passe par l'image : la radio est dépassée.", "Today everything is visual: radio is outdated.",
     [("Au contraire, les podcasts n'ont jamais été aussi populaires.", "On the contrary, podcasts have never been so popular."),
      ("On écoute la radio en voiture, au travail ou en cuisinant. L'image ne peut pas faire ça.", "People listen to the radio in the car, at work or while cooking. Video can't do that.")]),
   ]),
  ("Devenir mentor(e) pour des étudiants internationaux", "Becoming a mentor for international students",
   "Il s'agit d'une université qui cherche des bénévoles pour accompagner des étudiants internationaux pendant leur premier semestre.",
   "A university is looking for volunteers to support international students during their first semester.", [
    ("Je manque de temps.", "I don't have time.",
     [("Ça demande seulement deux heures par mois, et les rencontres peuvent se faire en ligne.", "It only takes two hours a month, and meetings can be online."),
      ("Tu pourrais les retrouver au café après le travail. Ce n'est pas une grosse contrainte.", "You could meet them at a café after work. It's not a big commitment.")]),
    ("Je ne parle aucune langue étrangère.", "I don't speak any foreign language.",
     [("Ce n'est pas un problème : ils veulent justement pratiquer le français et l'anglais.", "That's not a problem: they actually want to practise French and English."),
      ("Ce qui compte, c'est ton expérience de la vie ici, pas les langues.", "What matters is your experience of life here, not languages.")]),
    ("Je ne connais plus le monde universitaire.", "I don't know university life anymore.",
     [("Ils n'ont pas besoin d'un professeur, mais de quelqu'un pour les aider au quotidien : le transport, les courses, la banque.", "They don't need a teacher but someone to help with daily life: transit, groceries, banking."),
      ("L'université donne un petit guide aux mentors, donc tu auras toutes les informations.", "The university gives mentors a small guide, so you'll have all the information.")]),
    ("C'est une grande responsabilité.", "It's a big responsibility.",
     [("Tu n'es pas seul(e) : un coordinateur suit chaque groupe et répond à tes questions.", "You're not alone: a coordinator follows each group and answers your questions."),
      ("Et pense à quel point ça t'aurait aidé(e) quand tu es arrivé(e) au Canada !", "And think how much it would have helped you when you arrived in Canada!")]),
    ("Ce travail mérite un salaire.", "This work deserves a salary.",
     [("C'est vrai, mais c'est une excellente expérience à mettre sur ton CV.", "True, but it's excellent experience to put on your résumé."),
      ("Et tu vas te faire des amis du monde entier. Ça n'a pas de prix.", "And you'll make friends from all over the world. That's priceless.")]),
   ]),
]
for i, (tfr, ten, pfr, pen, objs) in enumerate(topicsB, len(SB) + 1):
    w(h3(f'Sujet {i} : {tfr}', f'Topic {i}: {ten}'))
    w(bi(f'<b>Présenter l\'annonce :</b> {pfr}', f'Presenting the ad: {pen}'))
    for ofr, oen, answers in objs:
        w('<div class="obj">' + bi(f'<b>Objection :</b> « {ofr} »', f'Objection: "{oen}"') +
          ''.join(bi(f'<span class="ans">Réponse {k} :</span> {a}', e) for k, (a, e) in enumerate(answers, 1)) + '</div>\n')

w(h3('Objections fréquentes, quel que soit le sujet', 'Common objections for any topic'))
w(lst([
  ("<b>Activité sportive :</b> c'est fatigant · je ne suis pas sportif(-ve) · je n'ai pas l'équipement · j'ai peur de me blesser · et s'il pleut ?", "Sports: it's tiring · I'm not sporty · I don't have the gear · I'm afraid of getting hurt · what if it rains?"),
  ("<b>Bénévolat :</b> ça devrait être payé · je ne sais pas où va l'argent · c'est le rôle du gouvernement · je n'ai pas le temps", "Volunteering: it should be paid · I don't know where the money goes · it's the government's job · I don't have time"),
  ("<b>Achat ou location en ligne :</b> c'est peut-être une contrefaçon · les photos sont trompeuses · je ne peux pas essayer avant", "Buying or renting online: it might be fake · photos are misleading · I can't try it first"),
  ("<b>Activité en groupe :</b> je ne connais personne · je suis timide · j'ai peur d'être ridicule", "Group activity: I don't know anyone · I'm shy · I'm afraid of looking silly"),
  ("<b>Argent et temps :</b> c'est trop cher · je n'ai pas le temps · ce n'est pas le bon moment", "Money and time: it's too expensive · I don't have time · it's not the right moment")], ordered=False))

open(__file__.rsplit('/', 2)[0] + '/content/guides/practice.html', 'w').write(''.join(out))
print('written', sum(len(x) for x in out))
