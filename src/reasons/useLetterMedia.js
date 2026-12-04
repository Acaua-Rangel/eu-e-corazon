import { useEffect, useRef, useState } from 'react';
import narration from './narration-cues.json';
import { slideAtTime, validCueTimes } from './narration.js';

const introSource = '/videos/introducao-25-motivos.mp4';
const cues = validCueTimes(narration.cues) && narration.source?.startsWith('/audio/')
  ? narration.cues
  : null;

export function useLetterMedia(onSlideChange) {
  const video = useRef(null);
  const phase = useRef('intro');
  const [started, setStarted] = useState(false);
  const [introAvailable, setIntroAvailable] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(false);
  const [playback, setPlayback] = useState('idle');

  useEffect(() => {
    // Attempt audible playback. The opening button is available if the browser asks for a gesture.
    const player = video.current;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      player.play().catch(() => {});
    }
    return () => player.pause();
  }, []);

  function playNarration(player) {
    setPlayback('loading');
    player.play().catch((error) => {
      if (phase.current !== 'narration' || error.name === 'AbortError') return;
      setPlayback(error.name === 'NotSupportedError' || player.error ? 'unavailable' : 'paused');
    });
  }

  function start() {
    if (phase.current !== 'intro') return;
    setStarted(true);
    const player = video.current;
    if (!cues) {
      phase.current = 'reading';
      player.pause();
      return;
    }

    // Retain the same media element so authorization from the opening can carry over.
    phase.current = 'narration';
    player.src = narration.source;
    player.muted = false;
    playNarration(player);
  }

  function playIntro() {
    const player = video.current;
    player.muted = false;
    player.play().catch(() => setIntroPlaying(false));
  }

  function replayIntro() {
    const player = video.current;
    phase.current = 'intro';
    setPlayback('idle');
    setStarted(false);
    setIntroPlaying(false);
    player.src = introSource;
    playIntro();
  }

  function isCurrent(player) {
    return player.currentSrc === player.src;
  }

  function sync(player) {
    if (phase.current === 'narration' && isCurrent(player) && !player.seeking && player.readyState > 0) {
      onSlideChange(slideAtTime(cues, player.currentTime));
    }
  }

  function seekToSlide(index) {
    if (phase.current !== 'narration' || playback === 'unavailable') return;
    video.current.currentTime = index === 0 ? 0 : cues[index];
  }

  function toggleNarration() {
    const player = video.current;
    if (!player.paused) {
      player.pause();
      return;
    }
    if (player.ended) {
      player.currentTime = 0;
      onSlideChange(0);
    }
    playNarration(player);
  }

  function handleMetadata({ currentTarget: player }) {
    if (!isCurrent(player)) return;
    if (phase.current === 'intro') {
      setIntroAvailable(true);
    } else if (phase.current === 'narration' && player.duration <= cues.at(-1)) {
      phase.current = 'reading';
      player.pause();
      setPlayback('unavailable');
    }
  }

  function handleError({ currentTarget: player }) {
    if (player.currentSrc && !isCurrent(player)) return;
    if (phase.current === 'intro') {
      setIntroAvailable(false);
      setIntroPlaying(false);
    } else if (phase.current === 'narration') {
      phase.current = 'reading';
      setPlayback('unavailable');
    }
  }

  function handlePlaying({ currentTarget: player }) {
    if (!isCurrent(player)) return;
    if (phase.current === 'intro') {
      setIntroPlaying(true);
    } else if (phase.current === 'narration') {
      setPlayback('playing');
      sync(player);
    }
  }

  function handlePause({ currentTarget: player }) {
    if (!isCurrent(player) || !player.paused) return;
    if (phase.current === 'intro') {
      setIntroPlaying(false);
    } else if (phase.current === 'narration' && !player.ended) {
      setPlayback('paused');
    }
  }

  function handleEnded({ currentTarget: player }) {
    if (!isCurrent(player) || !player.ended) return;
    if (phase.current === 'intro') {
      start();
    } else if (phase.current === 'narration') {
      sync(player);
      setPlayback('ended');
    }
  }

  return {
    started, introAvailable, introPlaying, playback, hasNarration: !!cues,
    start, playIntro, replayIntro, seekToSlide, toggleNarration,
    videoProps: {
      ref: video,
      src: introSource,
      playsInline: true,
      preload: 'metadata',
      controls: introAvailable && !started,
      onLoadedMetadata: handleMetadata,
      onError: handleError,
      onPlaying: handlePlaying,
      onPause: handlePause,
      onEnded: handleEnded,
      onTimeUpdate: ({ currentTarget }) => sync(currentTarget),
      onSeeked: ({ currentTarget }) => sync(currentTarget),
    },
  };
}
