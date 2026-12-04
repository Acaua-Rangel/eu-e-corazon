import { Fragment, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { FiChevronLeft, FiChevronRight, FiFilm, FiHeart, FiPause, FiPlay, FiRefreshCcw } from 'react-icons/fi';
import LetterFinale from './LetterFinale.jsx';
import { reasonSlides } from './reasons.js';
import { useLetterMedia } from './useLetterMedia.js';
import './reasons.css';

const loadScene = () => import('./Scene.jsx');
const Scene = lazy(loadScene);
const NarrationEditor = import.meta.env.DEV ? lazy(() => import('./NarrationEditor.jsx')) : null;
const introPoster = '/images/IMG-20260815-WA0013.webp';
const total = reasonSlides.length;
const neutralPointer = { x: 0, y: 0 };
const number = (index) => String(index + 1).padStart(2, '0');

function VideoIntro({ started, introAvailable, introPlaying, playIntro, videoProps }) {
  return (
    <figure className="reason-film" hidden={started}>
      <div className="reason-film-head">
        <span><FiFilm aria-hidden="true" /> Abertura</span>
        <span>Uma mensagem pra você</span>
      </div>
      <div className="reason-player">
        <img src={introPoster} alt="Nós dois juntos no Parque de Pituaçu" />
        <video
          {...videoProps}
          className={introAvailable ? 'reason-video-ready' : ''}
          poster={introPoster}
          aria-label="Vídeo de abertura dos 25 motivos"
        />
        {introAvailable && !introPlaying && (
          <button className="reason-film-play" type="button" onClick={playIntro}>
            <FiPlay aria-hidden="true" /> Assistir à abertura
          </button>
        )}
      </div>
    </figure>
  );
}

function NarrationControl({ playback, toggleNarration }) {
  if (playback === 'idle') return null;
  if (playback === 'unavailable') return <p className="reason-narration-status" role="status">Narração indisponível</p>;
  const label = {
    loading: 'Carregando narração…',
    playing: 'Pausar narração',
    paused: 'Ouvir narração',
    ended: 'Ouvir de novo',
  }[playback];
  const Icon = playback === 'playing' ? FiPause : FiPlay;
  return (
    <button className="reason-narration" type="button" onClick={toggleNarration} disabled={playback === 'loading'}>
      <Icon aria-hidden="true" /> {label}
    </button>
  );
}

function NarratedWords({ words, offset = 0, active }) {
  return words.map((word, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className="reason-word" data-spoken={index + offset === active ? 'true' : undefined}>{word}</span>
    </Fragment>
  ));
}

function SlideNavigation({ index, goTo }) {
  return (
    <nav className="reason-nav reason-reading-width" aria-label="Navegação pelos 25 motivos">
      <button
        className="reason-nav-button"
        type="button"
        onClick={() => goTo(index - 1)}
        disabled={index === 0}
        aria-label="Motivo anterior"
      >
        <FiChevronLeft aria-hidden="true" /><span>Anterior</span>
      </button>
      <div className="reason-progress">
        <span className="reason-count">{number(index)} <span>/ {total}</span></span>
        <div className="reason-steps">
          {reasonSlides.map((slide, step) => (
            <button
              key={slide.set}
              type="button"
              aria-label={`Motivo ${step + 1} de ${total} · ${slide.title}`}
              aria-current={step === index ? 'step' : undefined}
              onClick={() => goTo(step)}
              title={slide.title}
              className={step < index ? 'reason-step-read' : ''}
            />
          ))}
        </div>
      </div>
      {index < total - 1 ? (
        <button className="reason-nav-button reason-next" type="button" onClick={() => goTo(index + 1)} aria-label="Próximo motivo">
          <span>Próximo</span><FiChevronRight aria-hidden="true" />
        </button>
      ) : (
        <button className="reason-nav-button reason-next" type="button" onClick={() => goTo(0)} aria-label="Recomeçar do primeiro motivo">
          <span>Recomeçar</span><FiRefreshCcw aria-hidden="true" />
        </button>
      )}
    </nav>
  );
}

export default function ReasonsPage() {
  if (NarrationEditor && new URLSearchParams(window.location.search).has('preparar-narracao')) {
    return <Suspense fallback={null}><NarrationEditor /></Suspense>;
  }
  return <ReasonsLetter />;
}

function ReasonsLetter() {
  const [index, setIndex] = useState(0);
  const [pointer, setPointer] = useState(neutralPointer);
  const [dragging, setDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const slide = reasonSlides[index];
  const copy = useRef(null);
  const heading = useRef(null);
  const down = useRef(null);
  const wheelAt = useRef(0);
  const currentIndex = useRef(0);
  const selectSlide = useCallback((next) => {
    if (next === currentIndex.current) return;
    currentIndex.current = next;
    setIndex(next);
  }, []);
  const media = useLetterMedia(selectSlide);
  const { started } = media;
  const showFinale = index === total - 1 && media.playback === 'ended';
  const caption = media.captions?.[index];
  const activeWord = media.highlight?.slide === index ? media.highlight.word : -1;
  const [openingWords = [], titleWords = [], descriptionWords = []] =
    caption?.parts.map((part) => part ? part.split(/\s+/u) : []) ?? [];

  useEffect(() => {
    const oldTitle = document.title;
    document.title = '25 motivos por que eu te amo · Corazon';
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = (event) => setReducedMotion(event.matches);
    query.addEventListener('change', change);
    loadScene().catch(() => {});
    return () => {
      document.title = oldTitle;
      query.removeEventListener('change', change);
    };
  }, []);

  function replay() {
    selectSlide(0);
    setPointer(neutralPointer);
    window.scrollTo(0, 0);
    media.replayIntro();
  }

  function goTo(next) {
    if (next < 0 || next >= total || next === currentIndex.current) return;
    selectSlide(next);
    media.seekToSlide(next);
  }

  useLayoutEffect(() => {
    if (!started) return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [started, showFinale]);

  useLayoutEffect(() => {
    if (!started || showFinale || reducedMotion || media.captions) return;
    const animation = gsap.fromTo(copy.current, { y: 11, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.43, ease: 'power2.out', clearProps: 'transform,opacity',
    });
    return () => animation.revert();
  }, [index, started, showFinale, reducedMotion, media.captions]);

  function onKeyDown(event) {
    if (!started || showFinale || event.altKey || event.metaKey || event.ctrlKey ||
      (event.target instanceof HTMLElement && event.target.closest('input, textarea, video'))) return;
    const destinations = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: total - 1 };
    if (!(event.key in destinations)) return;
    event.preventDefault();
    goTo(destinations[event.key]);
  }

  function pointScene(event) {
    if (reducedMotion || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: (0.5 - (event.clientY - rect.top) / rect.height) * 2,
    });
  }

  function beginDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    down.current = { x: event.clientX, y: event.clientY, pointer: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function stopDrag(event) {
    const origin = down.current;
    if (!origin || origin.pointer !== event.pointerId) return;
    down.current = null;
    setDragging(false);
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (event.type === 'pointerup' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      goTo(currentIndex.current + (dx < 0 ? 1 : -1));
    }
    if (event.pointerType === 'touch') setPointer(neutralPointer);
  }

  function onWheel(event) {
    if (Math.abs(event.deltaX) < 22 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const now = performance.now();
    if (now - wheelAt.current < 440) return;
    wheelAt.current = now;
    goTo(currentIndex.current + (event.deltaX > 0 ? 1 : -1));
  }

  const style = {
    '--reason-ink': started ? slide.chapter.ink : '#922f46',
    '--reason-backdrop': slide.chapter.backdrop,
    '--reason-accent': slide.chapter.accent,
  };

  return (
    <main className={`reasons-page ${started ? 'reasons-reading' : 'reasons-intro'}`} style={style} onKeyDown={onKeyDown}>
      <div className="reasons-shell" hidden={showFinale}>
        <section className="reason-layout" aria-roledescription={started ? 'carrossel' : undefined} aria-label={started ? '25 motivos por que eu te amo' : undefined}>
          {!showFinale && (started ? (
            <>
              <figure
                className="reason-stage"
                data-scene={slide.set}
                data-dragging={dragging}
                onPointerMove={pointScene}
                onPointerDown={beginDrag}
                onPointerUp={stopDrag}
                onPointerCancel={stopDrag}
                onLostPointerCapture={stopDrag}
                onPointerLeave={() => setPointer(neutralPointer)}
                onWheel={onWheel}
              >
                <Suspense fallback={<span className="reason-scene-loading" role="status">Preparando a cena…</span>}>
                  <Scene slide={slide} pointer={pointer} reducedMotion={reducedMotion} />
                </Suspense>
                <figcaption>{slide.caption}</figcaption>
              </figure>
              <div className="reason-copy reason-reading-width">
                <div ref={copy} aria-live="polite" aria-atomic="true">
                  <p className="reason-eyebrow">
                    {openingWords.length
                      ? <NarratedWords words={openingWords} active={activeWord} />
                      : slide.chapter.name}
                  </p>
                  <h1 className="reason-heading" ref={heading} tabIndex={-1}>
                    {titleWords.length
                      ? <NarratedWords words={titleWords} offset={openingWords.length} active={activeWord} />
                      : slide.title}
                  </h1>
                  <p className="reason-description">
                    {descriptionWords.length
                      ? <NarratedWords words={descriptionWords} offset={openingWords.length + titleWords.length} active={activeWord} />
                      : slide.description}
                  </p>
                  {index === total - 1 && (!media.hasNarration || media.playback === 'unavailable') && (
                    <p className="reason-signoff">Eu te amo, Corazon. <FiHeart aria-hidden="true" /></p>
                  )}
                </div>
                <NarrationControl playback={media.playback} toggleNarration={media.toggleNarration} />
              </div>
            </>
          ) : (
            <div className="reason-copy">
              <p className="reason-eyebrow"><span />Uma carta pra você</p>
              <h1 className="reason-heading">25 motivos<br /><em>por que eu te amo.</em></h1>
              <p className="reason-description">Das nossas risadas aos planos pro futuro, juntei aqui 25 jeitos de dizer que eu amo viver tudo isso com você.</p>
              <button className="reason-primary" type="button" onClick={media.start}>
                <FiHeart aria-hidden="true" /> {media.introAvailable ? 'Ir para a carta' : media.hasNarration ? 'Ouvir a carta' : 'Abrir a carta'}
              </button>
            </div>
          ))}
          <VideoIntro {...media} />
        </section>
        {started && <SlideNavigation index={index} goTo={goTo} />}
        <footer className="reason-footer reason-reading-width">
          <a href="/">Nossa história</a>
          {started && media.introAvailable && <button type="button" onClick={replay}>Rever abertura</button>}
        </footer>
      </div>
      {showFinale && <LetterFinale reducedMotion={reducedMotion} onReplay={media.toggleNarration} />}
    </main>
  );
}
