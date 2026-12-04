import { reasonSlides } from './reasons.js';

export const slideCount = reasonSlides.length;

const firstTen = [
  'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto',
  'sexto', 'sétimo', 'oitavo', 'nono', 'décimo',
];

export const narrationOrdinals = [
  ...firstTen,
  ...firstTen.slice(0, 9).map((ordinal) => `décimo ${ordinal}`),
  'vigésimo',
  ...firstTen.slice(0, 5).map((ordinal) => `vigésimo ${ordinal}`),
];

export function validCueTimes(cues) {
  return Array.isArray(cues) &&
    cues.length === slideCount &&
    cues.every((time, index) => Number.isFinite(time) && time >= 0 && (index === 0 || time > cues[index - 1]));
}

export function slideAtTime(cues, seconds) {
  let index = 0;
  while (index + 1 < cues.length && seconds >= cues[index + 1]) {
    index++;
  }
  return index;
}

export function wordAtTime(timings, seconds) {
  const milliseconds = seconds * 1000;
  for (const [start, end, word] of timings) {
    if (milliseconds < start) break;
    if (milliseconds < end) return word;
  }
  return -1;
}
