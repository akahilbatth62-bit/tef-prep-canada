"""Builds content/guides/models.html: a curated, bilingual model answers library.
French paragraphs come from the original library (tokens extracted to /tmp/models_tokens.json,
saved in tools/models_src.json); English translations are written here."""
import sys, json, re, os
sys.path.insert(0, os.path.dirname(__file__))
from bi import *

SRC = os.path.join(os.path.dirname(__file__), 'models_src.json')
if not os.path.exists(SRC):
    import shutil; shutil.copy('/tmp/models_tokens.json', SRC)
T = json.load(open(SRC))
def fr(i): return re.sub(r'\s*\((?:[A-Za-z][A-Za-z \'\-/]{3,})\)', '', T[i][1]).replace('\n', ' ').strip()
def vocab(a, b):  # table cells a..b in fr/en pairs
    cells = [T[i][1] for i in range(a, b + 1) if T[i][0] == 'td']
    return list(zip(cells[0::2], cells[1::2]))

CLOSE = [("Je vous remercie de l'attention que vous porterez à mes arguments et reste à votre disposition pour poursuivre cette discussion.", "Thank you for considering my arguments; I am available to continue this discussion."),
         ("Je vous prie d'agréer, Monsieur le rédacteur en chef, l'expression de mes salutations distinguées.", "Yours sincerely.")]

# ---------------- Section A ----------------
A = [
 ('Découvertes et objets insolites', 'Discoveries and strange finds', [
  ('Une dame trouve des billets dans son jardin', 'A woman finds banknotes in her garden', [
    (1, "Last weekend, while digging the soil to plant flowers, a woman couldn't believe her eyes: part of her garden was full of banknotes."),
    (2, "Stunned by her discovery, she immediately alerted the authorities. Investigators arrived quickly and began examining the notes. However, after a thorough investigation, they were very surprised to find they were fake."),
    (3, "Police also announced it was a prank. After checking security camera footage, they quickly found that the culprits were the neighbour's children, who were playing a treasure hunt. As a result, the children got a simple warning from the officers."),
    (4, "\"I thought I was going to be rich, but I'm really out of luck,\" the woman told our newspaper.")], vocab(9, 60)),
  ('Une retraitée trouve un tableau dans une poubelle', 'A retiree finds a painting in a dumpster', [
    (256, "In Lyon, a retired woman was walking her dog when she spotted an old painting sticking out of a dumpster. Intrigued by its quality, she took it home."),
    (257, "A few days later, she contacted an art gallery to have it valued. To her great surprise, it was an authentic work by the French painter Maurice Utrillo, valued at over 200,000 euros."),
    (258, "The painting had been stolen from a museum ten years earlier and never recovered. The authorities praised her honesty, and she received a symbolic reward."),
    (259, "\"I just wanted to save a beautiful painting, not solve a police case,\" she said humbly.")],
   [('benne à ordures', 'dumpster'), ('faire estimer', 'to have something valued'), ('œuvre authentique', 'genuine artwork'), ('récompense symbolique', 'symbolic reward')]),
  ('Un homme trouve un sac sous un arbre', 'A man finds a bag under a tree', [
    (278, "On Sunday morning in Toulouse, a man was walking his dog in a park when he noticed a bag left under a tree. Curious, he went closer and carefully opened it."),
    (279, "Inside, he found a bundle of banknotes, a foreign passport and several personal items. Not wanting to take any risks, he called the police right away. Officers secured the area and opened an investigation."),
    (280, "It turned out the bag belonged to a tourist who had been robbed the day before in a nearby hotel. Thanks to this discovery, the victim got his belongings back."),
    (281, "\"I just did what I would have wanted someone to do for me,\" said the man, who was praised by the authorities for his honesty.")],
   [('une liasse de billets', 'a bundle of banknotes'), ('ne voulant rien risquer', 'not wanting to take any risks'), ('sécuriser la zone', 'to secure the area'), ('il s\'est avéré que', 'it turned out that')]),
  ('Un client oublie une enveloppe pleine d\'argent dans un café', 'A customer leaves an envelope full of cash in a café', [
    (513, "Last month, a staff member at a café in Toronto noticed a paper envelope on a table while tidying the room. Stunned, he couldn't believe his eyes when he found it held several thousand dollars in cash."),
    (514, "Taken aback by this unexpected find, the manager was immediately told and rushed to find the customer. He carefully went through the security camera footage for almost three hours before managing to identify the owner. The man was contacted right away and came to collect his property."),
    (515, "The man explained that he had raised this money by selling his house, hoping to pay for his daughter's treatment for a serious illness. As a sign of gratitude, he warmly thanked the whole staff and the manager for their outstanding integrity."),
    (516, "\"For a moment, I thought I had lost not only my money… but also my daughter,\" the father, still shaken, told our newsroom.")],
   [('aperçue', 'spotted (more formal than "remarquée")'), ('interloqué', 'taken aback'), ('scruter minutieusement', 'to examine very closely'), ('récupérer son bien', 'to collect one\'s property'), ('non seulement… mais aussi', 'not only… but also')]),
 ]),
 ('Actes héroïques et entraide', 'Heroic acts and helping others', [
  ('Un adolescent sauve un enfant de la noyade', 'A teenager saves a child from drowning', [
    (91, "On Sunday afternoon, on the banks of the Saint-Charles River in Quebec City, a 14-year-old boy named Samuel heard screams coming from the water. A six-year-old child had fallen into the river by accident and was struggling to stay afloat."),
    (92, "Without hesitating, Samuel rushed to the edge and dived in to rescue the little boy. Despite the current, he managed to bring the child back to shore before the firefighters arrived. Impressed by his courage, the rescuers congratulated the teenager on his quick reaction."),
    (93, "The two families then met to thank Samuel warmly. \"I just did what felt normal,\" he said, still shaking but proud.")], vocab(97, 124)),
  ('Un passant sauve un garçon dans un canal', 'A passer-by saves a boy in a canal', [
    (558, "Last week in Paris, a young boy struggling to stay afloat in a canal was noticed by a passer-by named John, who immediately alerted emergency services."),
    (559, "Stunned, he realized during the call that the child had suddenly disappeared. Without delay, he dived into the water to look for him. Fortunately, after a few minutes underwater, the young man found the boy and pulled him out, thanks to his quick reaction."),
    (560, "Emergency services arrived and carefully examined the victim before taking him to hospital. Finally, the rescuer was publicly praised by the police for his bravery."),
    (561, "\"I was on my way to my swimming class when I heard screams,\" the hero, visibly shaken, told our newsroom.")],
   [('lutter pour rester à la surface', 'to struggle to stay afloat'), ('se rendre compte', 'to realize'), ('salué pour sa bravoure', 'praised for his bravery')]),
 ]),
 ('Situations étonnantes ou drôles', 'Surprising or funny situations', [
  ('Un sanglier entre dans une boulangerie', 'A wild boar walks into a bakery', [
    (127, "On Monday morning in downtown Toulouse, customers at a bakery were surprised by a completely unexpected scene: a wild boar burst into the shop, smashing the glass door. The animal, clearly panicked, ran between the aisles and knocked over several pastry displays."),
    (128, "The shocked employees immediately called animal control. While they waited, customers were evacuated as a safety measure. The boar was finally captured without injuring anyone, but the damage is significant."),
    (129, "\"You come in for a croissant and leave with a crazy story to tell,\" a customer joked.")], vocab(133, 152)),
  ('Un colis suspect dans une commande en ligne', 'A suspicious package in an online order', [
    (245, "Last week in Quebec City, a woman ordered a coffee machine online. When she opened the box, she found a strange, carefully wrapped object: a small bag of suspicious white powder."),
    (246, "She called the police at once. A specialist team came and evacuated the building as a precaution. After testing, the substance turned out to be harmless: it was spelt flour, used as packing filler by mistake by the packaging company."),
    (247, "The supplier apologized and offered a full refund. The customer, still in shock, said: \"I never expected to live a scene from a crime movie just for a coffee maker.\"")],
   [('soigneusement emballé', 'carefully packed'), ('par précaution', 'as a precaution'), ('s\'est révélée inoffensive', 'turned out to be harmless'), ('digne d\'un film policier', 'like something from a crime movie')]),
 ]),
 ('Amour et relations', 'Love and relationships', [
  ('Une demande en mariage interrompue par une alarme', 'A marriage proposal interrupted by an alarm', [
    (155, "On Saturday evening, at the top of the Montparnasse Tower, a young man knelt in front of his girlfriend to propose. But just as he opened the ring box, a fire alarm went off, forcing all visitors to evacuate immediately."),
    (156, "Security guards escorted the couple outside. There, despite the cold and the confusion, the young man proposed again in the middle of the street, surrounded by curious passers-by. The young woman, moved, said yes with a smile."),
    (157, "\"It wasn't like in the movies, but it will be an unforgettable memory,\" said the fiancée.")], vocab(161, 178)),
  ('Un invité surprise perturbe un mariage', 'An uninvited guest disrupts a wedding', [
    (290, "Last weekend, while a couple was celebrating their wedding in a reception hall in Bordeaux, a most unexpected scene disrupted the party."),
    (292, "In the middle of the ceremony, a stranger burst into the hall, shouting that he had been left off the guest list. Stunned, the guests didn't know how to react at first."),
    (294, "Security staff quickly tried to calm the intruder, but he kept causing chaos, knocking over tables and throwing plates."),
    (296, "The police, alerted by the organizers, arrived a few minutes later. The man, clearly drunk, was arrested without violence."),
    (298, "It turned out he was a former classmate of the bride, whose presence really hadn't been wanted."),
    (300, "\"It was supposed to be the happiest day of my life… but it almost turned into a nightmare,\" the bride, still in shock, said.")], vocab(305, 328)),
 ]),
 ('Accidents, disparitions et délits', 'Accidents, disappearances and crime', [
  ('Un enfant retrouvé sain et sauf après une nuit en forêt', 'A child found safe after a night in the forest', [
    (333, "Last weekend, an 8-year-old boy went missing while playing near a wooded trail just outside the village. When he didn't come home at the usual time, his parents immediately alerted the authorities."),
    (334, "In pouring rain, rescue teams with tracking dogs were sent to the area without delay. A crisis unit was set up to coordinate the search. Worry grew by the hour in the village."),
    (335, "It was only at dawn, after more than twelve hours of anguish, that the child was found curled up under a tree, freezing but safe and sound. He said he got lost after following a squirrel into the woods."),
    (336, "\"We thought we were living a nightmare,\" his mother told our newsroom, tears in her eyes. Thanks to the quick response of rescuers and the solidarity of residents, the story had a happy ending.")], vocab(340, 377)),
  ('Un cambriolage raté à cause d\'un téléphone oublié', 'A failed robbery because of a forgotten phone', [
    (181, "On Thursday evening in Lyon, a masked man broke into a downtown jewellery store. He smashed a display case and stole several necklaces before running off on foot. But in his hurry, he dropped his own phone at the scene."),
    (182, "Thanks to this mistake, police quickly identified the suspect and arrested him the next morning. All the stolen jewellery was found at his home. The shop owner, still shocked, praised the quick action of the authorities."),
    (183, "\"That phone cost him his freedom,\" he said ironically.")], vocab(187, 206)),
  ('Une fraude bancaire dans une crêperie', 'Card fraud at a crêperie', [
    (485, "Last weekend, police were alerted by two young women after a dinner at a crêperie in Montreal."),
    (486, "A few minutes after leaving the restaurant, they noticed a suspicious transaction on their phone. The amount charged was far higher than the bill."),
    (487, "Sent to the scene without delay, investigators carefully examined the payment terminal and the receipts. The restaurant staff were questioned and taken to the station for a full investigation."),
    (488, "During questioning, the manager admitted he had deliberately changed the amounts to \"round up\" foreign tourists' payments. He was charged with fraud and his business was temporarily closed."),
    (489, "\"I still can't believe I was robbed right downtown,\" one of the customers, still shocked, told our newsroom.")], vocab(493, 506)),
 ]),
 ('Événements publics et imprévus', 'Public events gone wrong', [
  ('Une panne de courant interrompt l\'opéra', 'A power outage stops the opera', [
    (209, "On Saturday evening, just before the curtain rose at the Montreal Opera, a sudden power outage plunged the hall into darkness. The audience, surprised but calm, was asked by the ushers to leave the hall."),
    (210, "Technicians worked for almost an hour to restore power. In the end, the performance was cancelled and moved to the next evening. No serious incident was reported."),
    (211, "\"I'd been looking forward to this evening for a month, but the show will go on tomorrow, that's what matters,\" said one audience member.")], vocab(215, 232)),
  ('Une statue disparaît pendant une exposition', 'A statue disappears during an exhibition', [
    (432, "During the opening of an outdoor exhibition in Lyon, a contemporary statue mysteriously disappeared in front of several witnesses."),
    (433, "Stunned, visitors and the curator immediately reported the theft to city security. Municipal officers sealed off the area."),
    (434, "Thanks to security cameras and a coordinated search, the statue was found intact in a storage unit not far away."),
    (435, "\"I was admiring it five minutes earlier… this is a real slap in the face for public security,\" said the curator, frustrated but relieved.")], vocab(439, 454)),
 ]),
]

# ---------------- Section B ----------------
OV = {  # small fixes to the French (made-up statistics, wrong prices)
 779: "Tout d'abord, cela peut être utile aux enfants qui souhaitent en faire un métier plus tard. En effet, apprendre un instrument sérieusement dès le plus jeune âge peut leur permettre de devenir des musiciens accomplis. Par exemple, un ami à moi a commencé le piano à l'école primaire et il est aujourd'hui professeur de musique.",
 559: "Stupéfait, il s'est rendu compte pendant l'appel que l'enfant avait soudainement disparu sous l'eau. Sans tarder, il a plongé afin de le chercher. Heureusement, après quelques minutes, il a réussi à le retrouver et à le sortir de l'eau grâce à sa réaction rapide.",
 781: "En outre, l'apprentissage d'un instrument peut représenter un coût important pour de nombreuses familles. L'achat d'un instrument et les cours restent onéreux, et tout le monde n'a pas les moyens de se les permettre. Par exemple, une bonne guitare coûte plusieurs centaines de dollars, ce qui peut déséquilibrer le budget d'un ménage modeste.",
}
def frx(i): return OV.get(i) or fr(i)
B = [
 ('Discipline et règles à l\'école ou au travail', 'Discipline and rules at school or work', [
  ('« L\'uniforme devrait être obligatoire à l\'école. »', '"Uniforms should be compulsory at school."', [
    (570, "I am writing in response to your article claiming that \"uniforms should be compulsory at school\". I agree with this statement and would like to present my arguments in favour of it."),
    (571, "First, uniforms reduce social inequality between students. Wearing the same clothes, students are no longer judged on their brands or style. For example, in some schools in England, uniforms have helped reduce teasing about clothes."),
    (572, "Next, uniforms encourage discipline and a sense of belonging. Students feel part of their school, which creates a more serious atmosphere. For example, in Japan, where uniforms are common, students tend to behave more respectfully."),
    (573, "Finally, they save time every morning. Students no longer spend long minutes choosing their clothes. One student says he sleeps 20 minutes longer thanks to his school's uniform rule."),
    (574, "In conclusion, making uniforms compulsory is a simple but effective way to create a fairer and more organized school environment.")]),
  ('« La discipline s\'apprend à la maison, et non à l\'école. »', '"Discipline is learned at home, not at school."', [
    (586, "I am writing in response to your article claiming that \"discipline is learned at home, not at school\". I agree and would like to explain why."),
    (587, "First, parents are a child's first teachers. Values like respect and politeness must be taught from a very young age. For example, a child who never says \"thank you\" or \"hello\" at home is likely to do the same at school."),
    (588, "Next, good upbringing keeps the rules at home and at school consistent. This avoids conflict between what the teacher says and what the family allows. For example, a student used to clear rules at home accepts school instructions more easily."),
    (589, "Finally, school can't do everything. Teachers already have a heavy curriculum. Asking them to also handle moral education is too much. For example, in a class of 30 students, it's hard to correct every bad behaviour."),
    (590, "In conclusion, discipline starts at home; school only reinforces it, it doesn't replace it.")]),
 ]),
 ('Technologie, jeunes et Internet', 'Technology, young people and the internet', [
  ('« Avec une société d\'écrans et d\'images, nos jeunes ne sauront plus lire. »', '"In a society of screens and images, our young people won\'t know how to read."', [
    (630, "Dear Editor, I am writing in response to your recent article claiming that \"in a society of screens and images, our young people won't know how to read\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (631, "First, screens reduce the time spent on traditional reading. Many people prefer watching videos to reading a novel. For example, a survey in Quebec found that many young people hadn't read a single book in the past year."),
    (632, "Second, screens reduce attention span. Short content on TikTok or Instagram makes long texts hard to read. One teacher noticed her students give up on readings by the second page."),
    (633, "Finally, young people develop a limited understanding of complex texts. Reading takes a mental effort that images can't replace. For example, regular readers tend to do better on analysis exams."),
    (634, "In conclusion, screens must not replace reading, which is essential for intellectual development.")]),
  ('« Internet est mieux que l\'école pour les enfants. »', '"The internet is better than school for children."', [
    (637, "Dear Editor, I am writing in response to your recent article claiming that \"the internet is better than school for children\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (638, "First, the internet offers unlimited resources. Children can learn at their own pace and follow their interests. For example, sites like Khan Academy help students understand math better."),
    (639, "However, the internet can't replace social interaction and teamwork. School teaches children to cooperate, discuss and respect others. One student in online learning said she felt isolated and less motivated."),
    (640, "Finally, the lack of teaching structure can harm learning. Without guidance, children can get lost in useless content. For example, one boy spent five hours on YouTube instead of doing his homework."),
    (641, "In conclusion, although the internet is a useful extra tool, it can't replace the human guidance that school provides.")]),
 ]),
 ('Langue, culture et lecture', 'Language, culture and reading', [
  ('« Lire des romans ne sert à rien, il est plus utile de lire les journaux. »', '"Reading novels is pointless; reading newspapers is more useful."', [
    (646, "I am writing in response to your recent article claiming that \"reading novels is pointless and reading newspapers is more useful\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (647, "First, novels develop empathy and emotional understanding. By diving into different stories, readers learn to understand other people's feelings. For example, reading Les Misérables helps you grasp the suffering of forgotten social classes."),
    (648, "Next, novels enrich vocabulary and stimulate imagination. Unlike newspapers, they use more literary language. For example, a child who reads Harry Potter develops both creativity and writing skills."),
    (649, "Finally, novels are an excellent way to relax and manage stress. Reading before bed calms the mind and improves sleep. Research suggests reading is one of the quickest ways to reduce stress."),
    (650, "In conclusion, although newspapers are useful for staying informed, novels play an essential role in personal and intellectual growth.")]),
  ('« Stop aux langues étrangères ! Apprenons à bien parler notre langue maternelle. »', '"Stop learning foreign languages! Let\'s learn to speak our mother tongue properly."', [
    (654, "I am writing in response to your recent article claiming \"stop foreign languages, let's learn to speak our mother tongue properly\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (655, "First, learning foreign languages opens career doors. In a globalized world, speaking several languages is an asset. For example, bilingual employees have a better chance of working internationally."),
    (656, "Next, it lets you discover other cultures and become more tolerant. By learning a language, you better understand other people's values and traditions. A student learning Spanish also gets to know Latin American culture."),
    (657, "Finally, foreign languages don't stop you from speaking your own language well. On the contrary, they increase language awareness. Bilingual students often do better in grammar and spelling."),
    (658, "In conclusion, learning foreign languages is not a threat but an intellectual and cultural enrichment for young people.")]),
 ]),
 ('Climat, transports et environnement', 'Climate, transport and the environment', [
  ('« Il ne sert à rien d\'agir pour le climat. »', '"There\'s no point taking action on climate."', [
    (678, "Dear Editor, I am writing in response to your recent article claiming that \"there is no point taking action on climate\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (679, "First, every action counts against global warming. Even individual actions, like using less plastic, can reduce waste. For example, in some Canadian cities, banning plastic bags led to a clear drop in waste."),
    (680, "Next, local action can inspire global change. When communities adopt eco-friendly habits, they influence national policy. Take Freiburg in Germany, where collective efforts created a model recognized worldwide."),
    (681, "Finally, ignoring the climate crisis would have irreversible consequences for future generations. If we don't act now, rising seas and biodiversity loss will become unavoidable. UN reports warn that many species are threatened with extinction."),
    (682, "In conclusion, even if our efforts seem small, they remain essential to protect our planet's future.")]),
  ('« Les avions sont polluants, on devrait les interdire ! »', '"Planes pollute; they should be banned!"', [
    (692, "Dear Editor, I am writing in response to your recent article claiming that \"planes pollute and should be banned\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (693, "Admittedly, air travel is very polluting, but a total ban would be unrealistic. It remains essential for emergencies, international relations and remote areas. For example, in Canada, some Indigenous communities can only be reached by plane."),
    (694, "Next, innovative solutions exist to make aviation greener. Sustainable fuels and electric planes are being developed. Manufacturers plan zero-emission aircraft, which shows the sector can become cleaner."),
    (695, "Finally, banning planes could hurt the global economy. Tourism, trade and many jobs depend heavily on aviation. For example, the air sector employs tens of millions of people worldwide."),
    (696, "In conclusion, instead of banning planes completely, we should invest in making them greener.")]),
  ('« Les transports en commun devraient être gratuits. »', '"Public transit should be free."', [
    (699, "Dear Editor, I am writing in response to your recent article about free public transit. I would like to share my thoughts to offer a complementary perspective and add to the debate."),
    (700, "First, it would encourage people to use public transit and reduce traffic jams. Fewer cars mean less pollution and smoother traffic. For example, Dunkirk in France made its buses free and saw a big rise in riders."),
    (701, "Second, it would help people on low incomes. Transit costs are a heavy burden. Offering the service for free would support social inclusion. For example, residents of Tallinn, Estonia, have had free transit since 2013."),
    (702, "Finally, it would encourage people to adopt a sustainable lifestyle. Fewer cars, more walking and cycling: it's a step toward a greener, healthier city."),
    (703, "In conclusion, free transit is an effective strategy to protect the environment while helping citizens.")]),
 ]),
 ('Vie personnelle et société', 'Personal and social life', [
  ('« À 20 ans, on est plus heureux. »', '"We are happiest at 20."', [
    (753, "I am writing in response to your recent article claiming that \"we are happiest at 20\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (754, "First, at 20 there is plenty of freedom and many dreams, but worries about the future can cause stress. For example, many students feel anxious about their career."),
    (755, "Next, happiness depends mostly on emotional and financial stability, which often comes with age. Surveys suggest that people between 35 and 50 often say they are more satisfied with their lives."),
    (756, "Finally, every stage of life brings different joys. At 20, it's discovery; later, it's personal and family fulfilment. For example, many parents find their greatest happiness in raising their children."),
    (757, "In conclusion, the idea that happiness peaks at 20 is too simplistic. Every age has its own challenges and moments of happiness.")]),
  ('« Habiter seul est un moyen de devenir un adulte responsable. »', '"Living alone is a way to become a responsible adult."', [
    (770, "I am writing in response to your recent article claiming that \"living alone is a way to become a responsible adult\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (771, "First, living alone builds independence and responsibility. Managing a budget, looking after a home and making daily decisions without help encourage maturity. For example, students who choose to live alone quickly learn essential adult skills."),
    (772, "However, living alone can also bring challenges such as loneliness or money problems. Without a support network, some people can feel isolated, which can affect their emotional well-being."),
    (773, "Finally, becoming a responsible adult doesn't depend only on living alone. Social relationships, community involvement and the ability to make informed decisions are just as important in growing up.")]),
 ]),
 ('Apprentissage, art et musique', 'Learning a skill, art and music', [
  ('« L\'apprentissage d\'un instrument de musique doit être obligatoire. »', '"Learning a musical instrument should be compulsory."', [
    (778, "I am writing in response to your recent article claiming that \"learning a musical instrument should be compulsory\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (779, "First, it can help children who want to make music their career later. Learning an instrument seriously from a young age can turn them into skilled musicians. For example, a friend of mine started piano in elementary school and is now a music teacher."),
    (780, "However, it could hurt students' grades. Most would have to spend a lot of time on this new subject, which could hurt their focus on other essential subjects. For example, math, already hard for many students, could be neglected if another subject is added."),
    (781, "Moreover, learning an instrument can be expensive for many families. Instruments and lessons cost a lot, and not everyone can afford them. For example, a good guitar costs several hundred dollars, which can upset a modest household's budget."),
    (782, "In conclusion, although learning an instrument can offer interesting career opportunities, it should not be compulsory because of its possible impact on grades and the high cost of equipment.")]),
  ('« L\'art, c\'est inutile. »', '"Art is useless."', [
    (788, "I am writing in response to your recent article claiming that \"art is useless\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (789, "First, art is essential to intellectual and emotional development. It stimulates creativity, reflection and self-expression. For example, children exposed to art from a young age often become better at solving problems."),
    (790, "Next, art reflects cultural identity. It passes on a people's history, traditions and values. For example, Renaissance frescoes still teach us the ideals and beliefs of a past era."),
    (791, "Finally, art plays an important economic and social role. It supports millions of jobs worldwide and attracts tourism. For example, the Louvre in Paris draws millions of visitors every year, which benefits the local economy."),
    (792, "In conclusion, art is far from useless: it educates, inspires and contributes to social and economic progress.")]),
 ]),
 ('Justice, surveillance et vie moderne', 'Justice, surveillance and modern life', [
  ('« La caméra de surveillance prévient le crime. »', '"Security cameras prevent crime."', [
    (816, "I am writing in response to your recent article claiming that \"security cameras prevent crime\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (817, "First, cameras act as a deterrent for criminals. People are less likely to commit crimes if they know they are being filmed. For example, several studies have found fewer thefts in areas with video surveillance."),
    (818, "However, criminals often find ways around security systems, like wearing hoods or damaging cameras. In that case, surveillance becomes useless and can create a false sense of security."),
    (819, "Moreover, video surveillance can harm citizens' privacy. Too much surveillance can lead to abuse of power or a society of constant control. For example, some cities record all public movement, which worries defenders of individual freedoms."),
    (820, "In conclusion, although video surveillance can deter crime, it must be used in a balanced, regulated way to avoid abuse.")]),
  ('« On devrait aider nos voisins au moins une fois par semaine. »', '"We should help our neighbours at least once a week."', [
    (798, "I am writing in response to your recent article claiming that \"we should help our neighbours at least once a week to save our human relationships\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (799, "First, helping each other regularly builds lasting social bonds. When neighbours help one another, trust and solidarity grow. For example, in some rural communities, neighbours share tasks like gardening or babysitting."),
    (800, "However, not everyone has the time or the will to commit every week. Some people have busy schedules or prefer to protect their privacy. For example, a student working full-time might find it hard to get involved."),
    (801, "Moreover, imposing this kind of routine could turn a voluntary act into a social obligation, which could kill people's sense of initiative. A formal obligation can create stress or needless tension in the neighbourhood."),
    (802, "In conclusion, although helping neighbours is a kind gesture to encourage, it shouldn't become a weekly requirement, so that everyone keeps their spontaneity and personal balance.")]),
  ('« Le télétravail ne profite qu\'aux personnes riches. »', '"Working from home only benefits rich people."', [
    (844, "I am writing in response to your recent article claiming that \"working from home only benefits rich people\". I would like to share my thoughts to offer a different perspective and add to the debate."),
    (845, "First, working from home helps lower-income families, especially by saving on transportation. Without a daily commute, workers can cut their expenses a lot, which matters most for tight budgets. For example, last year I saved over $2,000 by working from home, unlike my friends who still go to the office every day."),
    (846, "Next, working from home makes it easier to manage your time and spend it with family. You avoid commuting stress and enjoy precious moments with loved ones. This improves work-life balance, mental health and focus. For example, since I started working remotely, I have lunch with my family every day, and I'm calmer and more productive."),
    (847, "Finally, the time saved on commuting can be used for personal growth: sports, reading or learning new skills. For example, I use the hours I save to take French classes, which helps my career and my knowledge."),
    (848, "In conclusion, working from home isn't a privilege for the rich, but an inclusive opportunity to save money, live better and grow.")]),
 ]),
]

# -------- the user's own texts (kept from the previous library, now bilingual) --------
OWN_A = ('Des pièces anciennes dans un vieux canapé', 'Old coins in an old sofa', [
 ("Le week-end dernier, un homme de 80 ans n'en croyait pas ses yeux lorsqu'il a trouvé des pièces anciennes cachées dans un vieux canapé acheté dans un magasin de seconde main.", "Last weekend, an 80-year-old man couldn't believe his eyes when he found old coins hidden in a used sofa he bought at a second-hand store."),
 ("Étonné par sa découverte, il a immédiatement décidé d'alerter les responsables du musée local. Les experts sont arrivés sur place rapidement et ont commencé à analyser les pièces. En revanche, après une enquête approfondie, ils ont annoncé qu'il s'agissait de fausse monnaie.", "Amazed by his discovery, he immediately decided to alert the local museum. Experts arrived quickly and began analysing the coins. However, after a thorough investigation, they announced they were fake."),
 ("Par ailleurs, ils ont supposé qu'il s'agissait d'une plaisanterie de l'ancien propriétaire. Après leur départ, le retraité est retourné au magasin, où le personnel lui a offert un canapé de remplacement sans frais.", "They also guessed it was a joke by the previous owner. After they left, the retiree went back to the store, where the staff gave him a replacement sofa free of charge."),
 ("« Je pensais devenir riche, mais le destin en a décidé autrement », a confié le retraité à notre rédaction.", "\"I thought I was going to be rich, but fate had other plans,\" the retiree told our newsroom.")])
OWN_B = ('« Il est facile de se faire des amis en ligne. »', '"It\'s easy to make friends online."', [
 ("Je vous adresse ce courrier en réponse à votre article publié récemment, dans lequel vous affirmez qu'« il est facile de se faire des amis en ligne ». Je souhaiterais partager mes réflexions sur ce sujet afin d'apporter une perspective différente et d'enrichir le débat que vous avez lancé.", "I am writing in response to your recent article claiming that \"it's easy to make friends online\". I would like to share my thoughts to offer a different perspective and add to the debate."),
 ("Tout d'abord, il est difficile de créer une véritable amitié sans partager des centres d'intérêt communs. Même si la communication est facile en ligne, l'amitié devient vite superficielle si chacun s'intéresse à des sujets totalement différents. Par exemple, je préfère me lier d'amitié avec des personnes qui ont les mêmes passions que moi ; sinon, il n'y a ni vrai lien ni sujet de discussion.", "First, it's hard to build a real friendship without shared interests. Even if communication is easy online, friendship quickly becomes shallow if each person is into completely different things. For example, I prefer making friends with people who share my passions; otherwise there's no real bond and nothing to talk about."),
 ("Ensuite, il est compliqué d'entretenir une amitié en ligne à cause du manque de temps au quotidien. Entre les études, le travail et les responsabilités, il devient difficile de discuter régulièrement. À titre d'exemple, je travaille à temps plein et j'apprends le français ; je n'ai donc pas assez de temps pour échanger souvent avec des amis en ligne.", "Next, it's hard to keep up an online friendship because of a lack of time. Between studies, work and responsibilities, chatting regularly becomes difficult. For example, I work full-time and I'm learning French, so I don't have enough time to talk often with online friends."),
 ("Enfin, les relations en ligne peuvent être dangereuses à cause des risques de manipulation. Certaines personnes se font passer pour des amis, mais leur véritable but est de profiter de notre confiance ou de nous soutirer de l'argent. C'est le cas d'une amie à moi, qui a été trompée par quelqu'un rencontré sur Internet : il lui a demandé de l'argent, puis il a disparu.", "Finally, online relationships can be dangerous because of manipulation. Some people pretend to be friends, but their real goal is to exploit our trust or take our money. That happened to a friend of mine who was fooled by someone she met online: he asked her for money, then disappeared."),
 ("En conclusion, même si Internet facilite les échanges, se faire de vrais amis en ligne reste difficile à cause du manque d'intérêts communs, du temps limité et des risques de tromperie.", "In conclusion, even though the internet makes communication easier, making real friends online is still hard because of a lack of shared interests, limited time and the risk of being deceived.")])

# ---------------- render ----------------
out = []; w = out.append
nA = sum(len(g[2]) for g in A) + 1; nB = sum(len(g[2]) for g in B) + 1
w(note(f'<b>{nA} Section A stories and {nB} Section B letters</b>, sorted by the themes that come up in the exam. Every paragraph has its English meaning underneath; use <b>Hide English</b> at the top to read in French only. Open a theme, read one text, then try writing your own on the same theme.'))
def story(title_fr, title_en, paras, voc=None, letter=False):
    s = f'<details class="story"><summary><b>{E(title_fr)}</b><br><span class="en">{E(title_en)}</span></summary>\n'
    if letter: s += bi('Monsieur le rédacteur en chef,', 'Dear Editor,')
    for f, e in paras:
        if letter and f.startswith('Monsieur le rédacteur en chef,'): f = f.replace('Monsieur le rédacteur en chef,', '', 1).strip(); e = e.replace('Dear Editor, ', '', 1)
        s += bi(E(f), e)
    if letter:
        for f, e in CLOSE: s += bi(E(f), e)
    if voc:
        s += '<details class="vocab"><summary>Key vocabulary</summary><ul>' + ''.join(f'<li><b>{E(a)}</b> — {E(b)}</li>' for a, b in voc) + '</ul></details>'
    return s + '</details>\n'

w(h2('section-a', 'Section A · Faits divers', 'Writing Section A: news stories', 'Section A stories'))
for gfr, gen, items in A:
    w(h3(gfr, gen))
    for tf, te, paras, voc in items: w(story(tf, te, [(frx(i), e) for i, e in paras], voc))
w(h3('Mon propre texte corrigé', 'My own corrected text'))
w(story(OWN_A[0], OWN_A[1], OWN_A[2]))

w(h2('section-b', 'Section B · Lettres d\'opinion', 'Writing Section B: opinion letters', 'Section B letters'))
for gfr, gen, items in B:
    w(h3(gfr, gen))
    for tf, te, paras in items: w(story(tf, te, [(frx(i), e) for i, e in paras], letter=True))
w(h3('Ma propre lettre corrigée', 'My own corrected letter'))
w(story(OWN_B[0], OWN_B[1], OWN_B[2], letter=True))

open(os.path.join(os.path.dirname(__file__), '..', 'content', 'guides', 'models.html'), 'w').write(''.join(out))
print('stories', nA, 'letters', nB, 'chars', sum(map(len, out)))
