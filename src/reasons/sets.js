import { Group } from 'three';
import { piece } from './model.js';

const cream = '#fff0db';
const gold = '#ffd374';
const coral = '#c95769';
const wood = '#a16a63';
const leaf = '#789477';
const lilac = '#ae8ab4';
const navy = '#4e465f';

function at(parent, x, y, z) {
  const group = new Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

function tree(group, x, z, size = 1, color = leaf) {
  const trunk = at(group, x, 0, z);
  trunk.scale.setScalar(size);
  piece(trunk, 'cylinder', wood, [0, 0.35, 0], [0.14, 0.7, 0.14]);
  piece(trunk, 'round', color, [0, 0.86, 0], [0.78, 0.86, 0.72]);
  piece(trunk, 'round', color, [-0.23, 0.68, 0.04], [0.52, 0.52, 0.5]);
  piece(trunk, 'round', '#aec3a1', [0.22, 0.9, 0.04], [0.47, 0.53, 0.49]);
}

function flower(group, x, z, color = cream, size = 1) {
  const plant = at(group, x, 0, z);
  plant.scale.setScalar(size);
  piece(plant, 'cylinder', leaf, [0, 0.18, 0], [0.038, 0.36, 0.038]);
  piece(plant, 'round', leaf, [0.08, 0.13, 0], [0.17, 0.08, 0.09], [0, 0, 0.43]);
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    piece(plant, 'ball', color, [Math.sin(angle) * 0.105, 0.37 + Math.cos(angle) * 0.105, 0], [0.157, 0.15, 0.09]);
  }
  piece(plant, 'ball', gold, [0, 0.37, 0.05], [0.145, 0.145, 0.1]);
}

function star(group, x, y, z, size = 0.24, color = gold) {
  const node = at(group, x, y, z);
  piece(node, 'gem', color, [0, 0, 0], [size * 0.6, size * 1.55, size * 0.49]);
  piece(node, 'gem', color, [0, 0, 0], [size * 1.55, size * 0.58, size * 0.49]);
  return node;
}

function heart(group, x, y, z, size, color = coral) {
  return piece(group, 'heart', color, [x, y, z], [size, size, size], [0, -0.08, -0.13]);
}

function speech(group, x, y, z, color) {
  piece(group, 'ball', color, [x, y, z], [0.8, 0.43, 0.16]);
  piece(group, 'cone', color, [x - 0.21, y - 0.18, z], [0.17, 0.28, 0.09], [0, 0, 2.7]);
  for (let i = -1; i <= 1; i++) {
    piece(group, 'ball', cream, [x + i * 0.16, y, z + 0.076], [0.083, 0.083, 0.03]);
  }
}

function bench(group, z, color = wood) {
  piece(group, 'box', color, [0, 0.448, z], [1.87, 0.12, 0.62]);
  for (const x of [-0.71, 0.71]) {
    piece(group, 'box', navy, [x, 0.21, z], [0.105, 0.42, 0.39]);
    piece(group, 'box', navy, [x, 0.66, z - 0.24], [0.075, 0.55, 0.08]);
  }
  for (const y of [0.67, 0.84]) {
    piece(group, 'box', color, [0, y, z - 0.26], [1.87, 0.12, 0.08]);
  }
}

function plantPot(group, x, z, color, size) {
  piece(group, 'cylinder', '#ba7468', [x, 0.14, z], [0.48, 0.29, 0.48]);
  piece(group, 'cylinder', '#e29984', [x, 0.275, z], [0.53, 0.08, 0.53]);
  const stem = at(group, x, 0.28, z);
  flower(stem, 0, 0, color, size);
}

function table(group, x, z, width = 1.24) {
  piece(group, 'box', wood, [x, 0.7, z], [width, 0.13, 0.52]);
  for (const sign of [-1, 1]) {
    piece(group, 'box', navy, [x + sign * width * 0.37, 0.33, z], [0.1, 0.66, 0.38]);
  }
}

function lantern(group, x, y, z, color) {
  piece(group, 'ball', color, [x, y, z], [0.32, 0.39, 0.32]);
  for (const offset of [-0.18, 0.18]) {
    piece(group, 'cylinder', '#794653', [x, y + offset, z], [0.16, 0.07, 0.16]);
  }
}

function building(group, x, z, color, width, height) {
  piece(group, 'box', color, [x, height / 2, z], [width, height, 0.49]);
  for (let i = 0; i < 3; i++) {
    piece(group, 'box', cream, [x, height * (0.44 + 0.17 * i), z + 0.251], [width * 0.44, 0.093, 0.035]);
  }
  piece(group, 'box', '#9b757a', [x, 0.19, z + 0.252], [width * 0.49, 0.38, 0.045]);
}

function cup(group, x, z, height = 0, color = cream) {
  piece(group, 'cylinder', color, [x, height + 0.125, z], [0.28, 0.25, 0.28]);
  piece(group, 'cylinder', '#8b5b59', [x, height + 0.254, z], [0.23, 0.017, 0.23]);
  piece(group, 'ring', color, [x + 0.145, height + 0.15, z], [0.16, 0.16, 0.16]);
}

const sets = {
  trail(group) {
    for (let i = 0; i < 8; i++) {
      piece(group, 'cylinder', '#f7c4aa',
        [Math.sin(i * 0.54) * 0.53, 0.018, 1.57 - i * 0.4], [0.43, 0.036, 0.31], [0, i * 0.36, 0]);
    }
    tree(group, -1.44, -0.79, 1.05, '#89a98a');
    tree(group, 1.39, -0.79, 0.8, '#7f9d83');
    flower(group, -1.27, 0.53, '#fff0cf', 0.83);
    flower(group, 1.2, 0.68, '#ffdbb9', 0.83);
    flower(group, -1.48, 0.82, coral, 0.61);
    flower(group, 1.46, 0.91, cream, 0.58);
    heart(group, 0.01, 2.68, -0.27, 0.55);
    star(group, -1.21, 1.76, -0.26, 0.18);
    star(group, 1.12, 2.21, -0.39, 0.23);
    star(group, 1.61, 1.59, -0.44, 0.12, cream);
  },
  rain(group) {
    piece(group, 'cylinder', '#937187', [0, 1.48, -0.51], [0.061, 2.94, 0.061]);
    piece(group, 'ball', coral, [0, 2.67, -0.51], [2.35, 0.62, 1.68]);
    for (const x of [-1.6, -1.23, -0.96, 1.01, 1.39, 1.64]) {
      piece(group, 'gem', '#87a9bb', [x, 1.4 + Math.cos(x * 4) * 0.46, -0.13], [0.09, 0.22, 0.09], [0, 0, -0.21]);
    }
    piece(group, 'cylinder', '#aeacc8', [1.24, 0.017, 0.71], [0.66, 0.025, 0.36]);
    piece(group, 'cylinder', '#aeacc8', [-1.24, 0.017, 0.54], [0.62, 0.025, 0.4]);
    heart(group, 0, 2.36, 0.07, 0.24, cream);
  },
  thought(group) {
    speech(group, -0.59, 2.48, -0.38, lilac);
    speech(group, 0.62, 2.65, -0.54, coral);
    star(group, -1.5, 1.75, -0.32, 0.32);
    star(group, 1.43, 1.66, -0.12, 0.29);
    heart(group, 0.1, 1.67, 0.38, 0.39);
  },
  meeting(group) {
    for (const side of [-1, 1]) {
      piece(group, 'cylinder', wood, [side * 1.4, 0.91, -0.69], [0.09, 1.82, 0.09]);
      flower(group, side * 1.12, 0.65, gold, 0.91);
      star(group, side * 1.66, 2.21, -0.4, 0.17);
    }
    piece(group, 'ring', '#c5898c', [0, 1.82, -0.69], [2.8, 1.76, 0.63]);
    heart(group, 0, 2.7, -0.76, 0.47);
    heart(group, -0.88, 2.43, -0.72, 0.22, cream);
    heart(group, 0.86, 2.43, -0.72, 0.22, cream);
  },
  cinema(group) {
    bench(group, 0.41, '#ac647f');
    piece(group, 'box', navy, [0, 1.73, -1.07], [2.66, 1.39, 0.16]);
    piece(group, 'box', '#af9ac6', [0, 1.73, -0.977], [2.44, 1.19, 0.03]);
    heart(group, 0.02, 2.08, -0.94, 0.49, '#ffd3d9');
    const popcorn = at(group, 1.34, 0, 0.5);
    piece(popcorn, 'cylinder', coral, [0, 0.27, 0], [0.53, 0.54, 0.53]);
    for (let i = 0; i < 12; i++) {
      const angle = i * 2.39996;
      piece(popcorn, 'round', i % 3 ? cream : gold, [Math.cos(angle) * 0.22, 0.55 + 0.1 * Math.sin(i), Math.sin(angle) * 0.22], [0.16, 0.17, 0.16]);
    }
    star(group, -1.38, 2.51, -0.63);
  },
  mirror(group) {
    piece(group, 'cylinder', wood, [0, 0.57, -0.98], [0.065, 1.14, 0.065]);
    piece(group, 'ball', '#92769b', [0, 1.54, -1.02], [1.41, 1.75, 0.15]);
    piece(group, 'ball', '#d9e4ec', [0, 1.54, -0.942], [1.29, 1.62, 0.08]);
    piece(group, 'box', cream, [-0.25, 1.84, -0.886], [0.047, 0.53, 0.019], [0, 0, -0.58]);
    heart(group, 0.13, 1.66, 0.27, 0.39);
    plantPot(group, -1.39, 0.3, '#d6b7e5', 1.38);
    star(group, 1.3, 2.49, -0.6, 0.3);
  },
  shelter(group) {
    piece(group, 'box', '#ad80ae', [-0.56, 2.44, -0.63], [1.39, 0.145, 1.05], [0, 0, 0.43]);
    piece(group, 'box', '#ad80ae', [0.56, 2.44, -0.63], [1.39, 0.145, 1.05], [0, 0, -0.43]);
    for (const x of [-1.11, 1.11]) piece(group, 'box', '#a587aa', [x, 1.1, -0.82], [0.13, 2.2, 0.13]);
    heart(group, 0.18, 2.42, 0.05, 0.42, cream);
    plantPot(group, -1.43, 0.23, cream, 1.33);
    lantern(group, 1.37, 1.77, -0.22, gold);
  },
  bench(group) {
    bench(group, 0.17, '#a17fa5');
    tree(group, -1.37, -0.68, 1.2, '#8fa38a');
    tree(group, 1.42, -0.61, 1.08, '#afa0be');
    flower(group, -1.34, 0.53, cream, 0.78);
    flower(group, 1.22, 0.83, '#e7b7d0', 0.75);
    cup(group, 1.07, 0.93);
    star(group, 0.7, 2.43, -0.76, 0.21, cream);
  },
  rocket(group) {
    const ship = at(group, 0.12, 1.66, -0.7);
    ship.rotation.z = -0.33;
    piece(ship, 'ball', cream, [0, 0, 0], [0.5, 1.27, 0.5]);
    piece(ship, 'cone', coral, [0, 0.61, 0], [0.44, 0.45, 0.44]);
    piece(ship, 'ball', '#81a5bf', [0, 0.13, 0.23], [0.27, 0.27, 0.065]);
    for (const x of [-0.23, 0.23]) piece(ship, 'gem', coral, [x, -0.37, 0], [0.26, 0.43, 0.19]);
    piece(ship, 'cone', gold, [0, -0.73, 0], [0.34, 0.51, 0.34], [0, 0, Math.PI]);
    for (const x of [-1.43, -0.86, 1.31]) star(group, x, 2.19 + Math.sin(x * 3) * 0.46, -0.54, 0.22);
  },
  clock(group) {
    bench(group, 0.18, '#9f81ae');
    const dial = at(group, 0, 1.91, -0.99);
    piece(dial, 'cylinder', wood, [0, 0, 0], [1.35, 0.17, 1.35], [Math.PI / 2, 0, 0]);
    piece(dial, 'cylinder', cream, [0, 0, 0.095], [1.19, 0.04, 1.19], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) {
      const angle = Math.PI * i / 6;
      piece(dial, 'ball', lilac, [Math.sin(angle) * 0.48, Math.cos(angle) * 0.48, 0.119], [0.055, 0.055, 0.029]);
    }
    piece(dial, 'box', navy, [0.11, 0.12, 0.13], [0.059, 0.32, 0.035], [0, 0, -0.69]);
    piece(dial, 'box', navy, [-0.087, 0.09, 0.14], [0.058, 0.24, 0.035], [0, 0, 0.77]);
    plantPot(group, 1.36, 0.36, '#d1a9d5', 1.05);
    cup(group, -1.1, 0.84);
  },
  map(group) {
    table(group, 0, 0.29);
    piece(group, 'box', cream, [0, 0.779, 0.27], [0.83, 0.032, 0.44], [0, -0.11, 0]);
    for (let i = -1; i <= 1; i++) piece(group, 'box', '#caa28a', [0.11, 0.8, 0.25 + i * 0.09], [0.37, 0.011, 0.026], [0, -0.11, 0]);
    piece(group, 'cylinder', coral, [0.33, 0.816, 0.33], [0.038, 0.37, 0.038], [0.15, 0, -1.39]);
    cup(group, -1.23, 0.48, 0, '#f4b099');
    speech(group, -0.38, 2.52, -0.75, '#c28789');
    heart(group, 0.71, 2.48, -0.83, 0.35);
  },
  festival(group) {
    for (const x of [-1.47, 1.47]) {
      piece(group, 'cylinder', '#a65555', [x, 1.39, -0.72], [0.12, 2.78, 0.12]);
      lantern(group, x, 2.39, -0.66, gold);
      lantern(group, x * 0.65, 2.57, -0.72, '#eb8b83');
    }
    piece(group, 'box', '#ad4f52', [0, 2.69, -0.74], [3.16, 0.14, 0.14]);
    heart(group, 0, 2.43, -0.64, 0.44, '#c44358');
    piece(group, 'ring', gold, [-0.04, 0.94, 0.45], [0.17, 0.17, 0.17]);
    piece(group, 'gem', '#d9eafa', [-0.04, 1.04, 0.45], [0.1, 0.11, 0.1]);
    flower(group, 1.22, 0.69, coral, 0.83);
  },
  plane(group) {
    const plane = at(group, 0.35, 2.49, -0.63);
    plane.rotation.set(0.21, -0.47, -0.3);
    piece(plane, 'ball', cream, [0, 0, 0], [1.49, 0.25, 0.27]);
    piece(plane, 'ball', '#d39386', [0.03, 0.018, 0], [0.35, 0.12, 1.11], [0, -0.33, 0]);
    piece(plane, 'gem', coral, [-0.51, 0.16, 0], [0.32, 0.42, 0.1]);
    for (const x of [-1.26, 1.4]) {
      for (let i = 0; i < 3; i++) piece(group, 'ball', cream, [x + i * 0.18, 1.83 + Math.sin(i * 1.4) * 0.11, -0.88], [0.38, 0.31, 0.28]);
    }
    piece(group, 'box', '#b27a72', [-1.18, 0.24, 0.6], [0.41, 0.49, 0.31]);
    piece(group, 'ring', gold, [-1.18, 0.49, 0.59], [0.18, 0.17, 0.12]);
  },
  garden(group) {
    plantPot(group, -0.19, -0.22, '#f6c180', 1.43);
    plantPot(group, 1.46, -0.57, '#e8a0a0', 1.9);
    plantPot(group, -1.38, -0.59, cream, 2.12);
    flower(group, 0.53, 0.72, coral, 0.84);
    flower(group, -0.63, 0.87, cream, 0.65);
    star(group, 0.26, 2.59, -0.79, 0.48);
  },
  house(group) {
    piece(group, 'box', '#e8ad84', [0, 0.825, -1.07], [1.83, 1.65, 0.55]);
    piece(group, 'box', '#ac6263', [-0.46, 1.75, -1.03], [1.2, 0.18, 0.76], [0, 0, 0.58]);
    piece(group, 'box', '#ac6263', [0.46, 1.75, -1.03], [1.2, 0.18, 0.76], [0, 0, -0.58]);
    piece(group, 'box', coral, [0, 0.45, -0.78], [0.46, 0.88, 0.1]);
    for (const x of [-0.6, 0.6]) piece(group, 'box', cream, [x, 0.93, -0.78], [0.34, 0.34, 0.071]);
    heart(group, 0, 2.53, -0.77, 0.51);
    plantPot(group, 1.33, 0.36, cream, 1.26);
    plantPot(group, -1.33, 0.26, '#ed9b97', 1.25);
  },
  mall(group) {
    building(group, -1.03, -0.82, '#a8acc1', 0.87, 1.59);
    building(group, -0.18, -1.12, '#c5a2b4', 0.72, 1.85);
    building(group, 0.6, -1.02, '#77a28f', 0.78, 1.47);
    building(group, 1.36, -0.77, '#a6b893', 0.61, 1.25);
    heart(group, 0.04, 2.54, -0.38, 0.46);
    for (let i = 0; i < 5; i++) piece(group, 'box', cream, [-0.56 + i * 0.26, 0.026, 0.9], [0.14, 0.019, 0.49]);
  },
  talk(group) {
    speech(group, -0.62, 2.54, -0.6, '#738e8a');
    speech(group, 0.62, 2.59, -0.66, '#bb859d');
    heart(group, 0, 1.72, 0.26, 0.32);
    flower(group, -1.29, 0.63, cream);
    flower(group, 1.25, 0.65, '#efb7c9', 0.83);
  },
  smile(group) {
    const face = at(group, 0.57, 2.25, -0.85);
    piece(face, 'ball', gold, [0, 0, 0], [1.05, 1.05, 0.24]);
    for (const x of [-0.19, 0.19]) piece(face, 'ball', navy, [x, 0.106, 0.12], [0.09, 0.12, 0.035]);
    for (let i = -3; i <= 3; i++) piece(face, 'ball', '#a26561', [i * 0.05, -0.19 + (i * i) * 0.01, 0.115], [0.073, 0.065, 0.036]);
    star(group, -1.21, 2.21, -0.28, 0.36);
    star(group, 1.31, 1.5, -0.39, 0.34, cream);
    heart(group, -0.28, 2.48, -0.51, 0.26);
  },
  morning(group) {
    const sun = at(group, 0.52, 2.36, -1);
    piece(sun, 'ball', gold, [0, 0, 0], [0.74, 0.74, 0.28]);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      piece(sun, 'gem', gold, [Math.sin(angle) * 0.49, Math.cos(angle) * 0.49, 0], [0.1, 0.24, 0.08], [0, 0, -angle]);
    }
    table(group, 0, 0.65, 0.81);
    cup(group, -0.18, 0.64, 0.77, cream);
    cup(group, 0.21, 0.6, 0.77, '#dda7a4');
    plantPot(group, -1.36, -0.42, cream, 1.36);
  },
  door(group) {
    piece(group, 'box', '#9daa92', [0.53, 1.21, -0.78], [1.36, 2.42, 0.16]);
    piece(group, 'box', '#6d8c7a', [0.48, 1.16, -0.69], [1.11, 2.23, 0.11]);
    piece(group, 'box', '#abc7b3', [0.49, 1.54, -0.621], [0.61, 0.87, 0.045]);
    piece(group, 'ball', gold, [0.85, 1, -0.61], [0.14, 0.14, 0.1]);
    for (const x of [-1.54, -1.07]) piece(group, 'cylinder', '#a1a1aa', [x, 0.38, 0.64], [0.085, 0.76, 0.085]);
    piece(group, 'box', wood, [-1.30, 0.7, 0.64], [0.51, 0.073, 0.075]);
    heart(group, 0.43, 2.66, -0.78, 0.35);
  },
  workshop(group) {
    table(group, 0, 0.54, 1.32);
    for (const x of [-0.36, 0.03]) piece(group, 'ring', gold, [x, 0.83, 0.55], [0.3, 0.3, 0.3], [Math.PI / 2, 0, 0]);
    piece(group, 'box', coral, [0.32, 0.793, 0.61], [0.38, 0.048, 0.31], [0, 0.22, 0]);
    piece(group, 'cylinder', '#ad8eae', [-0.56, 0.85, 0.55], [0.15, 0.17, 0.15]);
    for (const x of [-0.48, 0.48]) {
      piece(group, 'ring', '#c98988', [x, 2.42, -0.67], [0.38, 0.38, 0.38], [0, x, -0.18]);
    }
    star(group, 0, 2.67, -0.66);
  },
  code(group) {
    table(group, 0, 0.49);
    piece(group, 'box', navy, [0, 0.81, 0.49], [0.79, 0.055, 0.48]);
    piece(group, 'box', navy, [0, 1.043, 0.29], [0.79, 0.48, 0.06], [-0.17, 0, 0]);
    piece(group, 'box', '#a7b7d2', [0, 1.052, 0.332], [0.69, 0.38, 0.028], [-0.17, 0, 0]);
    for (let i = 0; i < 4; i++) piece(group, 'box', i % 2 ? '#f3d39e' : '#675b83', [-0.08 + i * 0.03, 1.16 - i * 0.067, 0.35], [0.33 - i * 0.021, 0.022, 0.011]);
    speech(group, 0.25, 2.59, -0.79, '#996d9f');
    cup(group, 1.19, 0.74, 0, '#e3a1ad');
  },
  magic(group) {
    const bot = at(group, 0.1, 2.39, -0.76);
    piece(bot, 'box', '#b992bd', [0, 0, 0], [0.82, 0.55, 0.39]);
    piece(bot, 'box', navy, [0, 0, 0.208], [0.63, 0.38, 0.045]);
    for (const x of [-0.15, 0.15]) piece(bot, 'ball', '#a2dcc6', [x, 0.04, 0.24], [0.1, 0.095, 0.04]);
    piece(bot, 'cylinder', '#9a7ea8', [0, 0.34, 0], [0.055, 0.17, 0.055]);
    piece(bot, 'ball', gold, [0, 0.44, 0], [0.17, 0.17, 0.17]);
    star(group, -1.3, 2.03, -0.47, 0.4);
    star(group, 1.29, 2.54, -0.6, 0.31);
    heart(group, 0.13, 1.18, 0.25, 0.37);
  },
  future(group) {
    const path = at(group, 0, 0.025, 0);
    for (let i = 0; i < 7; i++) piece(path, 'cylinder', cream, [Math.sin(i * 0.9) * 0.31, 0, 1.4 - i * 0.41], [0.37, 0.035, 0.28]);
    piece(group, 'ring', '#c37c9b', [0, 1.89, -1.2], [2.43, 2.41, 0.43]);
    heart(group, 0, 2.54, -0.73, 0.45);
    for (const x of [-1.36, 1.38]) plantPot(group, x, 0.2, '#ffd9ce', 1.65);
    star(group, -1.01, 2.24, -0.84);
  },
  quiet(group) {
    bench(group, 0.07, '#aa7d92');
    tree(group, -1.37, -0.78, 1.18, '#9b96ad');
    tree(group, 1.36, -0.73, 1.04, '#a691ab');
    const moon = at(group, 0.29, 2.33, -0.99);
    piece(moon, 'ball', cream, [0, 0, 0], [0.69, 0.71, 0.3]);
    heart(group, 0.05, 1.99, 0.11, 0.33);
    star(group, -0.7, 2.65, -1.0, 0.18);
    star(group, 1.04, 2.35, -0.99, 0.23);
    flower(group, -1.24, 0.73, cream, 0.84);
    flower(group, 1.24, 0.79, '#ebbed5', 0.8);
  },
};

export function buildSet(key) {
  const group = new Group();
  group.name = key;
  sets[key](group);
  return group;
}
