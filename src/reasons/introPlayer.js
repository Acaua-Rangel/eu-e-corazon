const opening = '/videos/abertura-25-motivos/v1';
const playlist = `${opening}/master.m3u8`;
const fallback = `${opening}/fallback.mp4`;

export function loadIntro(player, autoplay) {
  let active = true;
  let ready = false;
  let wantsPlayback = autoplay;
  let hls;

  function play() {
    wantsPlayback = true;
    if (active && ready) player.play().catch(() => {});
  }

  function requestPlayback() {
    ready = true;
    if (wantsPlayback) play();
  }

  function loadFallback() {
    if (!active) return;
    player.removeEventListener('error', loadFallback);
    hls?.destroy();
    hls = undefined;
    player.src = fallback;
    requestPlayback();
  }

  function loadNative() {
    player.addEventListener('error', loadFallback, { once: true });
    player.src = playlist;
    requestPlayback();
  }

  const native = player.canPlayType('application/vnd.apple.mpegurl');
  if (native && 'ManagedMediaSource' in window) {
    loadNative();
  } else {
    import('hls.js/light').then(({ default: Hls }) => {
      if (!active) return;
      if (Hls.isSupported()) {
        hls = new Hls({ startLevel: 0, maxBufferLength: 6, maxMaxBufferLength: 12 });
        hls.on(Hls.Events.ERROR, (_, error) => {
          if (error.fatal) loadFallback();
        });
        hls.on(Hls.Events.MEDIA_ATTACHED, () => {
          hls.loadSource(playlist);
          requestPlayback();
        });
        hls.attachMedia(player);
      } else if (native) {
        loadNative();
      } else {
        loadFallback();
      }
    }).catch(loadFallback);
  }

  return {
    play,
    destroy() {
      active = false;
      player.removeEventListener('error', loadFallback);
      hls?.destroy();
      player.pause();
    },
  };
}
