'use strict';
// IRCC equivalency, TEF Canada tests taken after Dec 10, 2023: minimum score per NCLC level
// in order [reading, writing, listening, speaking].
const NCLC = { 10: [546, 558, 546, 556], 9: [503, 512, 503, 518], 8: [462, 472, 462, 494], 7: [434, 428, 434, 456], 6: [393, 379, 393, 422], 5: [352, 330, 352, 387], 4: [306, 268, 306, 328] };
function nclcLevel(skill, score) {
  for (const lv of [10, 9, 8, 7, 6, 5, 4]) if (score >= NCLC[lv][skill]) return lv;
  return 0;
}

const PRICING = { premiumPrice: '$24.99', premiumTerm: '3 months of access', freeTests: 1 };

module.exports = { NCLC, nclcLevel, PRICING };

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
