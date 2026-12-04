import { reasonSlides } from './reasons.js';

export const slideCount = reasonSlides.length;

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
