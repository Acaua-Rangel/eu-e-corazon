import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AmbientLight, CanvasTexture, DirectionalLight, Group, Mesh, MeshBasicMaterial,
  OrthographicCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three';
import { applyPose, figure, piece } from './model.js';
import { buildSet } from './sets.js';

const fallbackPhoto = '/images/IMG-20260815-WA0013.webp';

function contactTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(32, 32, 3, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(69, 36, 64, .45)');
  gradient.addColorStop(0.45, 'rgba(69, 36, 64, .22)');
  gradient.addColorStop(1, 'rgba(69, 36, 64, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

function shadow(parent, geometry, material, width, depth, height) {
  const mesh = new Mesh(geometry, material);
  mesh.scale.set(width, depth, 1);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = height;
  parent.add(mesh);
  return mesh;
}

function animatePose(character, pose, mirrored, timeline) {
  if (!timeline) {
    applyPose(character, pose, mirrored);
    return;
  }

  const { root, body, head, arms, legs } = character;
  const transforms = [
    root.position, root.rotation, body.position, head.rotation,
    ...arms.flatMap(({ shoulder, elbow }) => [shoulder.rotation, elbow.rotation]),
    ...legs.flatMap(({ hip, knee }) => [hip.rotation, knee.rotation]),
  ];
  const from = transforms.map((value) => value.clone());
  applyPose(character, pose, mirrored);
  transforms.forEach((value, index) => {
    const { x, y, z } = value;
    value.copy(from[index]);
    timeline.to(value, { x, y, z, duration: 0.65, ease: 'power3.out' }, 0);
  });
}

function makeStage(container, onContextChange, reducedMotion) {
  const canvas = document.createElement('canvas');
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' };
  const context = canvas.getContext('webgl2', options);
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, ...options });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.625));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new OrthographicCamera(-2.8, 2.8, 2.08, -2.08, 0.1, 40);
  const stage = new Group();
  scene.add(stage);
  camera.position.set(2.6, 3.13, 9);
  camera.lookAt(0, 1.19, 0);
  scene.add(new AmbientLight('#fff3ef', 2.05));
  const key = new DirectionalLight('#fff3df', 2.6);
  key.position.set(-3, 7, 5);
  scene.add(key);
  const rim = new DirectionalLight('#e1d4ff', 0.83);
  rim.position.set(4, 3, -4);
  scene.add(rim);

  const shadowMap = contactTexture();
  const shadowPlane = new PlaneGeometry(1, 1);
  const shadowInk = new MeshBasicMaterial({
    map: shadowMap, transparent: true, opacity: 0.72, depthWrite: false,
  });
  shadow(stage, shadowPlane, shadowInk, 5.75, 4.96, -0.35);
  const base = piece(stage, 'plinth', '#ffffff', [0, -0.18, 0], [4.34, 0.29, 3.72]);
  const glaze = piece(stage, 'plinth', '#ffffff', [0, -0.048, 0], [4.22, 0.101, 3.64]);
  base.material = base.material.clone();
  glaze.material = glaze.material.clone();

  const characters = [figure(true), figure(false)];
  const shadows = characters.map(({ root }) => {
    stage.add(root);
    return shadow(stage, shadowPlane, shadowInk, 1.17, 0.97, 0.012);
  });

  const sets = new Map();
  const aim = { x: 0.13, y: 0 };
  let activeSet;
  let timeline;
  let move;
  let lost = false;

  function render() {
    if (lost || document.hidden) return;
    stage.rotation.y = aim.x;
    stage.rotation.x = aim.y;
    characters.forEach(({ root }, index) => {
      shadows[index].position.x = root.position.x;
      shadows[index].position.z = root.position.z;
    });
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    const aspect = width / height;
    const halfHeight = Math.max(1.83, 2.58 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    render();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  function handleContextLost(event) {
    event.preventDefault();
    lost = true;
    onContextChange(true);
  }

  function handleContextRestored() {
    lost = false;
    onContextChange(false);
    render();
  }

  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);
  document.addEventListener('visibilitychange', render);

  return {
    show(slide, first = false) {
      timeline?.kill();
      const animate = !first && !reducedMotion;
      if (activeSet) activeSet.removeFromParent();
      if (!sets.has(slide.set)) sets.set(slide.set, buildSet(slide.set));
      activeSet = sets.get(slide.set);
      activeSet.scale.setScalar(1);
      activeSet.position.y = 0;
      stage.add(activeSet);
      base.material.color.set(slide.chapter.floor).multiplyScalar(0.71);
      glaze.material.color.set(slide.chapter.floor);
      characters.forEach((character) => character.costume(slide.set === 'festival'));
      if (animate) {
        timeline = gsap.timeline({ onUpdate: render });
        timeline.from(activeSet.position, { y: -0.26, duration: 0.66, ease: 'power3.out' }, 0);
        timeline.from(activeSet.scale, { x: 0.79, y: 0.79, z: 0.79, duration: 0.62, ease: 'back.out(1.35)' }, 0);
      }
      animatePose(characters[0], slide.hisPose, false, animate ? timeline : null);
      animatePose(characters[1], slide.herPose, true, animate ? timeline : null);
      render();
    },
    aim(x, y) {
      if (reducedMotion) return;
      move?.kill();
      move = gsap.to(aim, { x: 0.13 + x * 0.27, y: y * 0.13, duration: 0.63, ease: 'power3.out', onUpdate: render });
    },
    destroy() {
      timeline?.kill();
      move?.kill();
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      document.removeEventListener('visibilitychange', render);
      shadowMap.dispose();
      shadowPlane.dispose();
      shadowInk.dispose();
      base.material.dispose();
      glaze.material.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

export default function SceneView({ slide, pointer, reducedMotion }) {
  const container = useRef(null);
  const stage = useRef(null);
  const latestSlide = useRef(slide);
  const lastSlide = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    latestSlide.current = slide;
  }, [slide]);

  useEffect(() => {
    try {
      stage.current = makeStage(container.current, setFallback, reducedMotion);
      if (!stage.current) {
        setFallback(true);
        return;
      }
    } catch {
      setFallback(true);
      return;
    }

    setFallback(false);
    stage.current.show(latestSlide.current, true);
    lastSlide.current = latestSlide.current;
    return () => {
      stage.current?.destroy();
      stage.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (slide !== lastSlide.current) {
      stage.current?.show(slide);
      lastSlide.current = slide;
    }
  }, [slide]);

  useEffect(() => {
    stage.current?.aim(pointer.x, pointer.y);
  }, [pointer]);

  return (
    <>
      <div className="reason-canvas" ref={container} hidden={fallback} />
      {fallback && (
        <div className="reason-scene-fallback">
          <img src={fallbackPhoto} alt="Nós dois no Parque de Pituaçu" />
        </div>
      )}
    </>
  );
}
