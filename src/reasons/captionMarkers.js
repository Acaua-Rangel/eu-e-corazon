import { slideCount } from './narration.js';

const firstTen = [
  'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto',
  'sexto', 'setimo', 'oitavo', 'nono', 'decimo',
];
const ordinals = [
  ...firstTen,
  ...firstTen.slice(0, 9).map((ordinal) => `decimo ${ordinal}`),
  'vigesimo',
  ...firstTen.slice(0, 5).map((ordinal) => `vigesimo ${ordinal}`),
];
const cardinals = [
  'um', 'dois', 'tres', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez',
  'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove', 'vinte',
  ...['um', 'dois', 'tres', 'quatro', 'cinco'].map((number) => `vinte e ${number}`),
];
const numbers = new Map(ordinals.map((word, index) => [word, index + 1]));
cardinals.forEach((word, index) => numbers.set(word, index + 1));
numbers.set('quatorze', 14);

const alternatives = (words) => [...words].sort((a, b) => b.length - a.length).join('|');
const ordinal = alternatives(ordinals);
const cardinal = alternatives([...cardinals, 'quatorze']);
const marker = new RegExp(
  `(?:^| )(?:(?:o )?(?<ordinal>${ordinal}|\\d{1,2}) motivo|motivo (?:numero |n )?(?<cardinal>${cardinal}|\\d{1,2}))(?= |$)`,
  'g',
);
const timestamp = '(?:\\d{2,}:)?\\d{2}:\\d{2}[.,]\\d{3}';
const captionTime = new RegExp(`^(?<start>${timestamp})[\\t ]+-->[\\t ]+${timestamp}`, 'm');
const inlineTime = new RegExp(`<(?:${timestamp})>|<[^>]+>|[^<]+`, 'g');

function seconds(timestampText) {
  return timestampText.replace(',', '.').split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
}

function tokens(value) {
  return value.toLowerCase().replace(/[ºª]/g, '').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/&nbsp;/g, ' ').match(/[a-z]+|\d+/g) ?? [];
}

export function cuesFromCaptions(text) {
  const words = [];
  const times = [];
  for (const block of text.replace(/\r\n?/g, '\n').split(/\n[\t ]*\n/)) {
    const timing = captionTime.exec(block);
    if (!timing) continue;
    let time = seconds(timing.groups.start);
    const caption = block.slice(block.indexOf('\n', timing.index) + 1);
    for (const [part] of caption.matchAll(inlineTime)) {
      if (part.startsWith('<')) {
        if (/^<\d/.test(part)) time = seconds(part.slice(1, -1));
        continue;
      }
      for (const word of tokens(part)) {
        words.push(word);
        times.push(time);
      }
    }
  }

  const transcript = words.join(' ');
  const wordTimes = new Map();
  let cursor = 0;
  words.forEach((word, index) => {
    wordTimes.set(cursor, times[index]);
    cursor += word.length + 1;
  });

  const candidates = Array.from({ length: slideCount }, () => []);
  for (const match of transcript.matchAll(marker)) {
    const word = match.groups.ordinal ?? match.groups.cardinal;
    const number = numbers.get(word) ?? Number(word);
    const start = match.index + (match[0].startsWith(' ') ? 1 : 0);
    if (number >= 1 && number <= slideCount) candidates[number - 1].push(wordTimes.get(start));
  }

  let previous = -1;
  return candidates.map((options) => {
    const next = options.find((time) => time > previous);
    if (next === undefined) return null;
    previous = next;
    return next;
  });
}
