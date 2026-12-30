// Sample answers for every mock test's writing and speaking tasks, keyed by test number.
const S = { ...require('./a'), ...require('./b'), ...require('./c') };
const SB = require('./sb');
const WA = require('./wa');
const WB = require('./wb');
// Speaking A opening in Sahil's style.
const TOPIC = {
  1: ['le cours de cuisine de votre quartier', 'the cooking class in your neighbourhood'],
  2: ['le camp de jour de cet été', "this summer's day camp"],
  3: ['la chambre à louer dans votre maison', 'the room for rent in your house'],
  4: ['votre camp de jour pour enfants', 'your children\'s day camp'],
  5: ['vos cours de conduite', 'your driving lessons'],
  6: ["la voiture d'occasion que vous vendez", 'the used car you are selling'],
  7: ['votre salle de réception', 'your reception hall'],
  8: ['votre pension pour animaux', 'your pet boarding service'],
  9: ['vos services de rénovation de cuisine', 'your kitchen renovation services'],
  10: ['votre formation en électricité', 'your electrician training program'],
  11: ['le bénévolat dans votre banque alimentaire', 'volunteering at your food bank'],
};
for (const n of Object.keys(S)) {
  const [fr, en] = TOPIC[n];
  S[n].SA = [
    [`Vous : Bonjour, excusez-moi de vous déranger. J'ai vu une annonce concernant ${fr} et j'aimerais obtenir quelques informations, si vous avez un moment. Est-ce que je peux vous poser quelques questions ?`, `You: Hello, sorry to bother you. I saw an ad about ${en} and I'd like some information, if you have a moment. May I ask you a few questions?`],
    ['Parfait ! Voici mes questions :', 'Great! Here are my questions:'],
    ...S[n].SA.slice(1),
  ];
  if (SB[n]) S[n].SB = SB[n];
  if (WA[n]) S[n].WA = WA[n];
  if (WB[n]) S[n].WB = WB[n];
}
module.exports = S;
