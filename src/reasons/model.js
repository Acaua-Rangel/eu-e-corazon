import {
  BoxGeometry, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry,
  ExtrudeGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, Mesh, MeshStandardMaterial,
  PlaneGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { bearShirtTexture } from './shirtBadge.js';

const surfaces = new Map();
const shapes = {
  box: new BoxGeometry(1, 1, 1),
  ball: new SphereGeometry(0.5, 12, 9),
  round: new IcosahedronGeometry(0.5, 1),
  gem: new IcosahedronGeometry(0.5, 0),
  cylinder: new CylinderGeometry(0.5, 0.5, 1, 24),
  plinth: new CylinderGeometry(0.5, 0.5, 1, 56),
  cone: new ConeGeometry(0.5, 1, 12),
  ring: new TorusGeometry(0.5, 0.05, 8, 36),
  limb: new CapsuleGeometry(0.34, 0.32, 4, 9),
};

const heartOutline = new Shape();
heartOutline.moveTo(0, -0.5);
heartOutline.bezierCurveTo(-0.15, -0.27, -0.57, -0.04, -0.53, 0.24);
heartOutline.bezierCurveTo(-0.48, 0.55, -0.14, 0.53, 0, 0.31);
heartOutline.bezierCurveTo(0.14, 0.53, 0.48, 0.55, 0.53, 0.24);
heartOutline.bezierCurveTo(0.57, -0.04, 0.15, -0.27, 0, -0.5);
shapes.heart = new ExtrudeGeometry(heartOutline, {
  depth: 0.17, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.043,
  bevelSegments: 2, curveSegments: 7,
});
shapes.heart.translate(0, 0, -0.085);

function surface(color) {
  if (!surfaces.has(color)) {
    surfaces.set(color, new MeshStandardMaterial({ color, roughness: 0.76, flatShading: true }));
  }
  return surfaces.get(color);
}

export function piece(parent, kind, color, position, size, rotation = [0, 0, 0]) {
  const mesh = new Mesh(shapes[kind], surface(color));
  mesh.position.set(...position);
  mesh.scale.set(...size);
  mesh.rotation.set(...rotation);
  parent.add(mesh);
  return mesh;
}

function joint(parent, x, y, z = 0) {
  const group = new Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

function contour(parent, points, radius, color, closed = false) {
  const path = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)), closed);
  const mesh = new Mesh(new TubeGeometry(path, points.length * 3, radius, 6, closed), surface(color));
  parent.add(mesh);
}

function hairCap(him) {
  const geometry = new SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const positions = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < positions.count; i++) {
    const angle = uv.getX(i) * Math.PI * 2 - Math.PI / 2;
    const front = Math.max(0, Math.cos(angle));
    const fringe = him ? (0.22 + 0.055 * Math.sin(angle * 7)) * front ** 2 : 0;
    const hairline = 1.55 - Math.cos(angle) * (him ? 0.37 : 0.53) + 0.07 * Math.sin(angle) - fringe;
    const tilt = (1 - uv.getY(i)) * hairline;
    const scalp = Math.sin(tilt);
    positions.setXYZ(i, 0.39 * scalp * Math.sin(angle), 0.025 + 0.441 * Math.cos(tilt), -0.013 + 0.361 * scalp * Math.cos(angle));
  }
  geometry.computeVertexNormals();
  return geometry;
}

const hairCaps = { short: hairCap(true), tied: hairCap(false) };

function styleHair(head, him, hair) {
  head.add(new Mesh(hairCaps[him ? 'short' : 'tied'], surface(hair)));
  if (him) {
    // The volume is concentrated on top, with loose curls sweeping over one side of the forehead.
    const curls = [
      [-0.30, 0.35, 0.03, 0.24], [-0.29, 0.43, 0.14, 0.23], [-0.24, 0.48, -0.10, 0.25],
      [-0.23, 0.52, 0.075, 0.235], [-0.19, 0.46, 0.23, 0.21], [-0.14, 0.52, 0.205, 0.235],
      [-0.12, 0.53, -0.13, 0.25], [-0.07, 0.55, 0.01, 0.25], [-0.038, 0.47, 0.25, 0.245],
      [0.027, 0.52, 0.16, 0.235], [0.056, 0.52, -0.11, 0.25], [0.115, 0.35, 0.299, 0.19],
      [0.143, 0.46, 0.205, 0.235], [0.189, 0.50, -0.044, 0.235], [0.237, 0.35, 0.245, 0.21],
      [0.271, 0.42, 0.13, 0.24], [0.295, 0.35, -0.085, 0.22], [0.244, 0.279, 0.315, 0.153],
    ];
    curls.forEach(([x, y, z, size], index) => {
      const height = y - Math.max(0, y - 0.36) * 0.24;
      piece(head, 'round', index % 4 === 1 ? '#34292b' : hair, [x, height, z],
        [size, size * 0.99, size * 0.9], [index * 0.28, index * 0.47, -0.34]);
    });
    contour(head, [[0.015, 0.397, 0.332], [0.067, 0.324, 0.354], [0.118, 0.273, 0.363], [0.171, 0.315, 0.35]], 0.027, '#352b2e');
    contour(head, [[0.163, 0.408, 0.337], [0.177, 0.34, 0.35], [0.228, 0.314, 0.336], [0.264, 0.34, 0.317]], 0.024, hair);
    return;
  }

  piece(head, 'round', hair, [0.07, -0.21, -0.254], [0.61, 0.6, 0.43], [0, 0, 0.08]);
  piece(head, 'ball', '#352831', [0.18, -0.32, -0.244], [0.29, 0.42, 0.32], [0.2, 0.05, 0.12]);
  piece(head, 'round', hair, [0.17, -0.49, -0.212], [0.29, 0.37, 0.28], [0.28, 0, -0.22]);
  piece(head, 'round', '#30232c', [-0.23, -0.46, -0.119], [0.26, 0.4, 0.32], [0.16, 0, 0.33]);
  piece(head, 'round', hair, [-0.307, -0.607, 0.096], [0.192, 0.325, 0.245], [0.34, 0, -0.12]);
  contour(head, [[-0.04, 0.354, 0.242], [-0.13, 0.366, 0.245], [-0.24, 0.319, 0.225], [-0.336, 0.216, 0.128]], 0.014, '#403139');
  contour(head, [[0.015, 0.356, 0.257], [0.09, 0.372, 0.257], [0.217, 0.331, 0.225], [0.335, 0.218, 0.123]], 0.016, '#44343b');
  // The loose lock falls forward over her right shoulder.
  contour(head, [[-0.323, -0.195, -0.006], [-0.366, -0.363, 0.052], [-0.357, -0.507, 0.173],
    [-0.313, -0.606, 0.244], [-0.221, -0.642, 0.257], [-0.211, -0.734, 0.252], [-0.277, -0.753, 0.256]], 0.041, hair);
  contour(head, [[-0.338, -0.366, 0.085], [-0.371, -0.513, 0.201], [-0.306, -0.611, 0.276],
    [-0.251, -0.66, 0.286], [-0.261, -0.733, 0.275]], 0.017, '#48343b');
  contour(head, [[-0.305, -0.47, 0.16], [-0.359, -0.606, 0.186], [-0.298, -0.715, 0.214],
    [-0.328, -0.789, 0.202], [-0.291, -0.869, 0.201]], 0.029, '#32262e');
}

function glasses() {
  const outline = new Shape();
  outline.moveTo(-0.126, 0.071);
  outline.quadraticCurveTo(-0.112, 0.103, -0.043, 0.104);
  outline.quadraticCurveTo(0.063, 0.11, 0.116, 0.083);
  outline.quadraticCurveTo(0.139, 0.073, 0.135, 0.03);
  outline.quadraticCurveTo(0.126, -0.056, 0.077, -0.088);
  outline.quadraticCurveTo(0.028, -0.127, -0.048, -0.104);
  outline.quadraticCurveTo(-0.118, -0.084, -0.134, -0.002);
  outline.quadraticCurveTo(-0.144, 0.052, -0.126, 0.071);

  const lens = new ShapeGeometry(outline, 5);
  const vertices = lens.attributes.position;
  const tint = [];
  const amber = new Color('#8c766a');
  const shadow = new Color('#3c3035');
  for (let i = 0; i < vertices.count; i++) {
    const percent = Math.min(1, Math.max(0, 0.49 - vertices.getY(i) * 7 + vertices.getX(i) * 2.3));
    const color = shadow.clone().lerp(amber, percent);
    tint.push(color.r, color.g, color.b);
  }
  lens.setAttribute('color', new Float32BufferAttribute(tint, 3));
  return { lens, edge: outline.getPoints(3).slice(0, -1).map(({ x, y }) => [x, y, 0.005]) };
}

const { lens: sunglassesLens, edge: sunglassesEdge } = glasses();
const smokedGlass = new MeshStandardMaterial({ vertexColors: true, roughness: 0.36 });
const frameColor = '#d0a36c';

function addSunglasses(head) {
  for (const side of [-1, 1]) {
    const frame = joint(head, side * 0.158, 0.016, 0.366);
    frame.rotation.y = side * 0.16;
    frame.add(new Mesh(sunglassesLens, smokedGlass));
    contour(frame, sunglassesEdge, 0.012, frameColor, true);
    piece(head, 'box', frameColor, [side * 0.311, 0.06, 0.207], [0.024, 0.019, 0.235], [0, -side * 0.28, 0]);
  }
  contour(head, [[-0.035, 0.05, 0.372], [0, 0.068, 0.389], [0.035, 0.05, 0.372]], 0.009, frameColor);
}

function dressGeometry(geometry, width, depth, offset = 0) {
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i) + offset;
    const front = Math.sqrt(Math.max(0, 1 - (x / (width / 2)) ** 2 - ((y - 0.24) / 0.38) ** 2));
    vertices.setXYZ(i, x, y, depth / 2 * front + 0.011);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const seamSubdivisions = new TessellateModifier(0.048);

function jacketPanel(parent, points, color, depth = 0.47) {
  const outline = new Shape(points.map(([x, y]) => ({ x, y })));
  const panel = seamSubdivisions.modify(new ShapeGeometry(outline));
  parent.add(new Mesh(dressGeometry(panel, 0.74, depth), surface(color)));
}

let bearPrint;

function photoOutfit(casual, him) {
  if (him) {
    piece(casual, 'ring', '#625b65', [0, 0.539, 0.151], [0.327, 0.125, 0.112], [-0.55, 0, 0]);
    if (!bearPrint) {
      const geometry = dressGeometry(new PlaneGeometry(0.475, 0.475, 14, 14), 0.71, 0.435, 0.26);
      const material = new MeshStandardMaterial({ map: bearShirtTexture(), alphaTest: 0.4, roughness: 0.96 });
      bearPrint = new Mesh(geometry, material);
    }
    casual.add(bearPrint.clone());
    return;
  }

  jacketPanel(casual, [[-0.13, 0.544], [0.14, 0.554], [0.094, 0.327], [-0.109, 0.327]], '#c58a6c');
  jacketPanel(casual, [[-0.109, 0.327], [0.094, 0.327], [0.071, 0.231], [0.001, 0.144], [-0.052, 0.225]], '#eee5df');
  jacketPanel(casual, [[-0.222, 0.516], [-0.128, 0.575], [-0.121, 0.462], [-0.079, 0.415], [-0.209, 0.435]], '#dfc3a5', 0.5);
  jacketPanel(casual, [[0.216, 0.508], [0.125, 0.576], [0.117, 0.469], [0.068, 0.398], [0.197, 0.442]], '#d1ad8b', 0.5);
  for (const [x, y, z] of [[0.099, 0.361, 0.219], [0.084, 0.268, 0.243], [0.05, 0.176, 0.244]]) {
    piece(casual, 'ball', '#f4e6d6', [x, y, z], [0.036, 0.036, 0.015]);
  }

  const strap = '#403840';
  contour(casual, [[0.241, 0.52, -0.043], [0.242, 0.541, 0.12], [0.265, 0.452, 0.18],
    [0.312, 0.292, 0.178], [0.359, 0.152, 0.153], [0.402, 0.047, 0.139]], 0.026, strap);
  const bag = joint(casual, 0.418, 0.006, 0.105);
  bag.rotation.z = 0.13;
  piece(bag, 'box', '#2c272f', [0, -0.015, 0], [0.274, 0.22, 0.155]);
  piece(bag, 'ball', '#312b34', [0, -0.039, 0.017], [0.32, 0.204, 0.16]);
  piece(bag, 'ball', '#3b333c', [0, 0.054, 0.042], [0.275, 0.171, 0.113]);
  piece(bag, 'ball', '#82777d', [0.068, -0.015, 0.1], [0.026, 0.026, 0.01]);
}

export function figure(him) {
  const root = new Group();
  const body = joint(root, 0, 0.79);
  const head = joint(body, 0, 0.91);
  const skin = him ? '#a66548' : '#c58a6c';
  const skinLight = him ? '#b47857' : '#d59a7c';
  const hair = him ? '#271c1f' : '#302128';
  const clothing = him ? '#3d3747' : '#c2a488';
  const sleeves = him ? '#625b66' : '#c9ab90';
  const trousers = him ? '#39364d' : '#545364';
  const add = piece;

  const torso = add(body, 'ball', clothing, [0, 0.24, 0], [him ? 0.71 : 0.74, 0.76, him ? 0.435 : 0.47]);
  const waist = add(body, 'ball', trousers, [0, 0.015, 0.01], [0.58, 0.32, 0.39]);
  add(body, 'cylinder', skin, [0, 0.59, 0], [0.24, 0.21, 0.24]);
  const casual = new Group();
  body.add(casual);
  const festival = new Group();
  body.add(festival);
  photoOutfit(casual, him);
  if (him) {
    add(festival, 'gem', '#ecdfd4', [0, 0.29, 0.219], [0.115, 0.19, 0.034]);
    for (const side of [-1, 1]) {
      for (let index = 0; index < 3; index++) {
        add(festival, 'box', '#ecdfd4', [side * 0.086, 0.224 + index * 0.06, 0.217],
          [0.12, 0.017, 0.024], [0, 0, side * (0.66 - index * 0.54)]);
      }
    }
  } else {
    add(festival, 'ball', '#da7b83', [0.018, 0.273, 0.196], [0.19, 0.626, 0.099], [0, 0, -0.76]);
    add(festival, 'gem', '#f4c27e', [-0.13, 0.438, 0.232], [0.082, 0.082, 0.036]);
  }

  add(head, 'ball', skinLight, [0, 0, 0.019], [him ? 0.76 : 0.72, 0.81, 0.67]);
  add(head, 'ball', skin, [0, -0.175, 0.115], [0.56, 0.39, 0.51]);
  add(head, 'round', him ? '#4b2d31' : '#9c605d', [0, -0.188, 0.365], [him ? 0.218 : 0.164, him ? 0.072 : 0.034, 0.027]);
  if (him) add(head, 'round', '#fff4e5', [0, -0.17, 0.378], [0.179, 0.04, 0.012]);
  add(head, 'round', skinLight, [0, -0.091, 0.352], [0.15, 0.16, 0.16]);
  for (const side of [-1, 1]) {
    add(head, 'ball', skin, [side * 0.354, -0.057, 0], [0.14, 0.22, 0.15]);
    add(head, 'round', '#33212a', [side * 0.152, 0.014, 0.321], [0.062, 0.078, 0.038]);
    add(head, 'ball', '#fff0e0', [side * 0.152 + 0.012, 0.031, 0.339], [0.016, 0.017, 0.012]);
    add(head, 'round', hair, [side * 0.152, 0.104, 0.318], [0.139, 0.032, 0.038], [0, 0, side * -0.12]);
    add(head, 'round', him ? '#b86557' : '#d47e72', [side * 0.215, -0.105, 0.297], [0.097, 0.048, 0.024], [0, side * 0.4, 0]);

    if (!him) {
      add(head, 'ring', '#d9a870', [side * 0.364, -0.151, 0.088], [0.064, 0.093, 0.08], [0.01, side * 0.35, 0]);
    }
  }

  styleHair(head, him, hair);
  if (!him) addSunglasses(head);

  const arms = [-1, 1].map((side) => {
    const shoulder = joint(body, side * 0.326, 0.427, 0);
    const sleeve = add(shoulder, 'limb', sleeves, [0, -0.145, 0], [him ? 0.29 : 0.315, 0.44, 0.305]);
    const elbow = joint(shoulder, 0, -0.29);
    add(elbow, 'limb', skin, [0, -0.13, 0], [0.21, 0.33, 0.22]);
    add(elbow, 'ball', skinLight, [0, -0.28, 0.019], [0.17, 0.2, 0.145]);
    const sleeveEnd = joint(elbow, 0, 0);
    add(sleeveEnd, 'cylinder', sleeves, [0, -0.026, 0], [0.184, him ? 0.109 : 0.129, 0.188]);
    add(sleeveEnd, 'cylinder', him ? '#736c76' : '#d8b697', [0, him ? -0.074 : -0.087, 0], [0.194, 0.049, 0.195]);
    return { shoulder, elbow, sleeve, sleeveEnd };
  });

  const legs = [-1, 1].map((side) => {
    const hip = joint(body, side * 0.156, -0.055, 0);
    const upper = add(hip, 'limb', trousers, [0, -0.16, 0], [0.34, 0.45, 0.34]);
    const knee = joint(hip, 0, -0.318);
    const lower = add(knee, 'limb', trousers, [0, -0.145, 0], [0.29, 0.40, 0.31]);
    add(knee, 'ball', '#f4ded1', [0, -0.355, 0.064], [0.28, 0.14, 0.37]);
    add(knee, 'ball', him ? '#eee4da' : '#cbb1c7', [0, -0.319, 0.062], [0.265, 0.16, 0.33]);
    return { hip, knee, upper, lower };
  });

  function costume(dressed) {
    const pants = surface(dressed ? (him ? '#305a8c' : '#3b5682') : trousers);
    const top = surface(dressed ? (him ? '#b73850' : '#48699c') : clothing);
    torso.material = top;
    waist.material = pants;
    for (const { sleeve, sleeveEnd } of arms) {
      sleeve.material = dressed ? top : surface(sleeves);
      sleeveEnd.visible = !dressed;
    }
    for (const { upper, lower } of legs) upper.material = lower.material = pants;
    festival.visible = dressed;
    casual.visible = !dressed;
  }

  return { root, body, head, arms, legs, costume };
}

// Angles are relative to each joint. The second character mirrors the gesture.
const gestures = {
  stride: { arms: [[0.34, 0.2, -0.29], [-0.37, -0.24, -0.58]], legs: [0.29, -0.28, 0.21, 0.36], head: [-0.04, -0.08, 0.02], lift: 0.015 },
  hold: { arms: [[-0.28, 0.12, -0.75], [-0.52, -0.23, -0.66]], head: [0.04, 0.08, -0.08] },
  lean: { arms: [[-0.12, 0.1, -0.2], [-0.41, -0.23, -0.72]], head: [-0.07, 0.27, -0.2], tilt: -0.11 },
  laugh: { arms: [[-0.63, 0.39, -0.55], [-0.68, -0.36, -0.75]], head: [-0.17, 0.14, -0.14], tilt: 0.06 },
  wave: { arms: [[-1.21, 0.86, -0.88], [-0.04, -0.14, -0.18]], head: [-0.08, 0.15, 0.11] },
  sit: { arms: [[-0.58, 0.22, -0.61], [-0.58, -0.22, -0.61]], legs: [-1.28, -1.26, 1.58, 1.54], head: [-0.02, 0.09, -0.06], lift: -0.225 },
  open: { arms: [[-0.38, 0.72, -0.35], [-0.35, -0.59, -0.24]], head: [-0.03, 0.08, 0.08] },
  hug: { arms: [[-0.67, 0.15, -0.51], [-1.21, -0.45, -0.48]], head: [-0.03, 0.15, -0.14], tilt: -0.055 },
  rest: { arms: [[-0.19, 0.16, -0.45], [-0.37, -0.22, -0.48]], legs: [-1.32, -1.26, 1.52, 1.53], head: [-0.06, 0.1, -0.16], tilt: -0.045, lift: -0.225 },
  reach: { arms: [[-0.08, 0.15, -0.32], [-1.51, -0.34, -0.37]], head: [-0.18, 0.16, -0.03] },
  cheer: { arms: [[-1.41, 0.79, -0.5], [-1.29, -0.64, -0.55]], head: [-0.17, 0.04, -0.08], tilt: 0.075 },
  point: { arms: [[0.08, 0.1, -0.25], [-1.17, -0.13, -0.15]], head: [0.15, 0.18, -0.07], tilt: -0.035 },
  kneel: { arms: [[-0.36, 0.2, -0.69], [-1.06, -0.18, -0.51]], legs: [-1.48, 0.13, 2.18, 1.65], head: [-0.16, 0.21, -0.09], lift: -0.37 },
  surprise: { arms: [[-0.88, 0.19, -1.15], [-0.88, -0.19, -1.15]], head: [-0.09, 0.2, -0.12], tilt: 0.04 },
};

export function applyPose(character, pose, mirrored) {
  const [x, z, yaw, name] = pose;
  const { root, body, head, arms, legs } = character;
  const { arms: movement, legs: steps = [0, 0, 0.02, 0.02], head: nod, lift = 0, tilt = 0 } = gestures[name];
  const side = mirrored ? -1 : 1;
  root.position.set(x, 0, z);
  root.rotation.set(0, yaw, side * tilt);
  body.position.y = 0.79 + lift;
  head.rotation.set(nod[0], side * nod[1], side * nod[2]);
  arms.forEach(({ shoulder, elbow }, index) => {
    const [forward, spread, bend] = movement[mirrored ? 1 - index : index];
    shoulder.rotation.set(forward, 0, side * spread);
    elbow.rotation.x = bend;
  });
  legs.forEach(({ hip, knee }, index) => {
    const move = mirrored ? 1 - index : index;
    hip.rotation.x = steps[move];
    knee.rotation.x = steps[move + 2];
  });
}
