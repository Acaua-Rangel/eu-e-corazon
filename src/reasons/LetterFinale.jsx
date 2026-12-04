import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { FiRefreshCcw } from 'react-icons/fi';

const hearts = [
  [9, 14, 31], [28, 9, 16], [68, 12, 22], [89, 17, 43],
  [16, 30, 48], [36, 24, 24], [63, 27, 18], [79, 30, 30],
  [5, 50, 25], [94, 52, 28], [17, 73, 45], [32, 79, 22],
  [60, 74, 20], [84, 72, 44], [9, 91, 17], [75, 92, 25], [94, 87, 16],
];

export default function LetterFinale({ reducedMotion, onReplay }) {
  const section = useRef(null);
  const title = useRef(null);

  useLayoutEffect(() => {
    title.current.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const animation = gsap.context(() => {
      gsap.from(section.current, { opacity: 0, duration: .75, ease: 'power2.out' });
      gsap.from(title.current, { y: 18, scale: .96, opacity: 0, duration: 1.15, ease: 'power3.out' });
      gsap.utils.toArray('.reason-finale-heart').forEach((heart, index) => {
        gsap.to(heart, {
          x: index % 2 ? 19 : -16,
          y: -(24 + (index % 5) * 8),
          rotation: index % 2 ? 18 : -15,
          scale: 1.14,
          duration: 4 + (index % 6) * .7,
          delay: (index % 5) * .24,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      });
    }, section);

    return () => animation.revert();
  }, [reducedMotion]);

  return (
    <section ref={section} className="reason-finale" aria-labelledby="reason-finale-title">
      <div className="reason-finale-hearts" aria-hidden="true">
        {hearts.map(([x, y, size]) => (
          <span key={`${x}-${y}`} className="reason-finale-heart" style={{ '--x': `${x}%`, '--y': `${y}%`, '--size': `${size}px` }} />
        ))}
      </div>
      <h1 id="reason-finale-title" ref={title} className="reason-finale-title" tabIndex={-1}>
        Eu te amo, <em>Corazon.</em>
      </h1>
      <button type="button" className="reason-finale-replay" onClick={onReplay} aria-label="Ouvir a carta de novo" title="Ouvir a carta de novo">
        <FiRefreshCcw aria-hidden="true" />
      </button>
    </section>
  );
}
