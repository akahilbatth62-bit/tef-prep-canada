'use strict';
// Loads the mock tests from content/tests/testNN.js.
// File format (correct answer always written first; options are shuffled here, the same way every time):
//   reading/listening: [ [passageOrScript, [ [prompt, correct, wrong1, wrong2, wrong3, explanation], ... ]], ... ]
//   writing / speaking: { A: prompt, B: prompt }
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..', 'content', 'tests');
const FREE_TESTS = 1;

const WRITING_INFO = {
  A: { title: 'Section A · Fait divers', minutes: 25, min: 80, checklist: ['Je continue l\'article au passé (passé composé et imparfait)', "J'ajoute des détails : lieux, personnes, réactions", "Je termine par une fin claire", 'Je relis les accords et la ponctuation'] },
  B: { title: "Section B · Lettre d'opinion", minutes: 35, min: 200, checklist: ["J'annonce mon opinion dès l'introduction", 'Je développe au moins trois arguments avec des exemples', "J'utilise des connecteurs : d'abord, de plus, cependant, en conclusion", 'Je termine par une formule de politesse'] },
};
const SPEAKING_INFO = {
  A: { title: 'Section A · Obtenir des informations', seconds: 300, checklist: ['Je salue et je me présente', 'Je pose une dizaine de questions variées', 'Je reformule ou je demande des précisions', 'Je remercie et je conclus poliment'] },
  B: { title: 'Section B · Convaincre', seconds: 600, checklist: ["Je présente l'offre de façon positive", 'Je réponds à chaque objection avec un argument', "J'utilise le conditionnel : on pourrait, ce serait…", 'Je propose un compromis à la fin'] },
};

function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function load() {
  if (!fs.existsSync(DIR)) return [];
  const files = fs.readdirSync(DIR).filter((f) => /^test\d+\.js$/.test(f)).sort();
  return files.map((f) => {
    const n = Number(f.match(/\d+/)[0]);
    const raw = require(path.join(DIR, f));
    const rand = rng(n * 7919);
    const parts = { reading: {}, listening: {} };
    const src = fs.readFileSync(path.join(DIR, f), 'utf8');
    const version = require('node:crypto').createHash('sha1').update(src).digest('hex').slice(0, 12);
    const flat = (section) => {
      const out = [];
      let sort = 0;
      // Balanced answer positions: each block of 4 questions uses A, B, C and D once, in random order.
      let block = [];
      const nextPos = () => { if (!block.length) { block = [0, 1, 2, 3]; for (let k = 3; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [block[k], block[j]] = [block[j], block[k]]; } } return block.pop(); };
      let part = '';
      (raw[section] || []).forEach((entry) => {
        if (!Array.isArray(entry)) { part = entry.part; parts[section][part] = { title: entry.title, help: entry.help || '' }; return; }
        const [passage, items] = entry;
        items.forEach(([prompt, correct, w1, w2, w3, explanation], i) => {
          const opts = [correct, w1, w2, w3];
          const wrong = [1, 2, 3];
          for (let k = 2; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [wrong[k], wrong[j]] = [wrong[j], wrong[k]]; }
          const order = [...wrong];
          order.splice(nextPos(), 0, 0);
          out.push({ test_no: n, section, part, passage: i === 0 ? passage : '', prompt, options: order.map((o) => opts[o]), answer: order.indexOf(0), explanation: explanation || '', sort: (sort += 10) });
        });
      });
      return out;
    };
    return {
      n, premium: n > FREE_TESTS, version, parts,
      questions: [...flat('reading'), ...flat('listening')],
      writing: ['A', 'B'].map((s) => ({ key: `${n}-${s}`, section: s, prompt: raw.writing[s], ...WRITING_INFO[s] })),
      speaking: ['A', 'B'].map((s) => ({ key: `${n}-${s}`, section: s, prompt: raw.speaking[s], ...SPEAKING_INFO[s] })),
    };
  });
}

const TESTS = load();
const byNumber = (n) => TESTS.find((t) => t.n === Number(n));
const writingTask = (key) => { const [n] = String(key).split('-'); const t = byNumber(n); return t && t.writing.find((w) => w.key === key); };

module.exports = { TESTS, FREE_TESTS, byNumber, writingTask };
