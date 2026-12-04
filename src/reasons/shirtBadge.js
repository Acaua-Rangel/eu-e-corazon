import { CanvasTexture, SRGBColorSpace } from 'three';

let badge;

export function bearShirtTexture() {
  if (badge) return badge;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ink = canvas.getContext('2d');
  ink.save();
  ink.beginPath();
  ink.arc(128, 128, 124, 0, Math.PI * 2);
  ink.clip();

  const stripes = [
    [0, '#e6a5ad'],
    [49, '#df83a2'],
    [89, '#be608f'],
    [127, '#4a5089'],
    [167, '#6397c5'],
    [210, '#79b6d1'],
  ];
  stripes.forEach(([top, color], index) => {
    ink.fillStyle = color;
    ink.fillRect(0, top, 256, (stripes[index + 1]?.[0] ?? 256) - top);
  });

  // The walking bear and sunset stripes follow the visible print on the shirt.
  ink.save();
  ink.scale(2, 2);
  ink.fillStyle = '#fff5e0';
  ink.beginPath();
  ink.moveTo(24, 69);
  ink.lineTo(27, 65);
  ink.quadraticCurveTo(27, 59, 33, 60);
  ink.quadraticCurveTo(36, 55, 43, 57);
  ink.quadraticCurveTo(49, 52, 57, 55);
  ink.quadraticCurveTo(63, 51, 71, 54);
  ink.quadraticCurveTo(82, 51, 90, 59);
  ink.quadraticCurveTo(98, 60, 100, 66);
  ink.quadraticCurveTo(106, 67, 105, 70);
  ink.lineTo(100, 72);
  ink.quadraticCurveTo(100, 81, 104, 85);
  ink.lineTo(94, 86);
  ink.lineTo(89, 77);
  ink.lineTo(82, 83);
  ink.lineTo(77, 84);
  ink.lineTo(78, 76);
  ink.quadraticCurveTo(69, 79, 58, 76);
  ink.lineTo(52, 85);
  ink.lineTo(43, 86);
  ink.lineTo(47, 80);
  ink.lineTo(49, 73);
  ink.lineTo(41, 75);
  ink.lineTo(33, 81);
  ink.lineTo(26, 80);
  ink.lineTo(30, 75);
  ink.lineTo(24, 74);
  ink.lineTo(21, 71);
  ink.closePath();
  ink.fill();
  ink.restore();

  ink.fillStyle = '#fff8ed';
  for (const x of [28, 224]) {
    ink.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5 - Math.PI / 2;
      const radius = i % 2 ? 3.5 : 8;
      ink.lineTo(x + radius * Math.cos(angle), 113 + radius * Math.sin(angle));
    }
    ink.closePath();
    ink.fill();
  }
  ink.font = 'bold 24px sans-serif';
  ink.textAlign = 'center';
  ink.textBaseline = 'middle';
  const writeArc = (word, center, direction) => {
    [...word].forEach((letter, index) => {
      const angle = center + direction * (index - (word.length - 1) / 2) * 0.224;
      ink.save();
      ink.translate(128 + Math.cos(angle) * 91, 128 + Math.sin(angle) * 91);
      ink.rotate(angle + direction * Math.PI / 2);
      ink.fillText(letter, 0, 0);
      ink.restore();
    });
  };
  writeArc('CALIFORNIA', -Math.PI / 2, 1);
  writeArc('LIFESTYLE', Math.PI / 2, -1);
  ink.restore();

  badge = new CanvasTexture(canvas);
  badge.colorSpace = SRGBColorSpace;
  return badge;
}
