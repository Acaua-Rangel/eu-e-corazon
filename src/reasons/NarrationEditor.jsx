import { useEffect, useRef, useState } from 'react';
import { reasonSlides } from './reasons.js';
import { slideCount, validCueTimes } from './narration.js';
import { cuesFromCaptions } from './captionMarkers.js';
import savedNarration from './narration-cues.json';

const emptyCues = () => Array(slideCount).fill(null);
const sourceFor = (name) => `/audio/${encodeURIComponent(name)}`;
const formatTime = (time) => {
  const milliseconds = Math.round(time * 1000);
  const whole = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(whole / 60);
  const remainder = String(whole % 60).padStart(2, '0');
  return `${minutes}:${remainder}.${String(milliseconds % 1000).padStart(3, '0')}`;
};

export default function NarrationEditor() {
  const [file, setFile] = useState(null);
  const [duration, setDuration] = useState(0);
  const [index, setIndex] = useState(0);
  const [cues, setCues] = useState(emptyCues);
  const [status, setStatus] = useState('');
  const player = useRef(null);
  const captionRequest = useRef(0);
  const marked = cues.filter(Number.isFinite).length;
  const ready = Number.isFinite(duration) && duration > 0;
  const canDownload = ready && validCueTimes(cues) && cues.at(-1) < duration;

  useEffect(() => {
    if (!file) return;
    return () => URL.revokeObjectURL(file.url);
  }, [file]);

  function openFile(event) {
    const audio = event.target.files[0];
    if (!audio) return;
    captionRequest.current++;
    setDuration(0);
    setIndex(0);
    const saved = savedNarration.source === sourceFor(audio.name) && validCueTimes(savedNarration.cues);
    setCues(saved ? savedNarration.cues : emptyCues());
    setStatus('');
    setFile({ name: audio.name, url: URL.createObjectURL(audio) });
  }

  async function importCaptions(event) {
    const captions = event.target.files[0];
    event.target.value = '';
    if (!captions) return;
    const request = ++captionRequest.current;
    try {
      const imported = cuesFromCaptions(await captions.text());
      if (request !== captionRequest.current) return;
      const found = imported.filter(Number.isFinite).length;
      if (!found) {
        setStatus('A legenda não contém marcadores como “o primeiro motivo”. Você pode marcar os trechos ao ouvir.');
        return;
      }
      setCues((current) => current.map((time, step) => imported[step] ?? time));
      const firstMissing = imported.indexOf(null);
      if (firstMissing !== -1) setIndex(firstMissing);
      setStatus(`${found} de ${slideCount} motivos encontrados na legenda.`);
    } catch {
      if (request === captionRequest.current) setStatus('Não consegui ler a legenda.');
    }
  }

  function choose(step) {
    setIndex(step);
    if (ready && cues[step] !== null) player.current.currentTime = cues[step];
  }

  function mark() {
    const time = Math.round(player.current.currentTime * 1000) / 1000;
    setCues((current) => current.map((value, step) => step === index ? time : value));
    setStatus(`Motivo ${index + 1} marcado em ${formatTime(time)}.`);
    setIndex(Math.min(index + 1, slideCount - 1));
  }

  function downloadCues() {
    const config = { source: sourceFor(file.name), cues };
    const url = URL.createObjectURL(new Blob([JSON.stringify(config, null, 2) + '\n'], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'narration-cues.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Salve o arquivo em src/reasons/narration-cues.json e coloque a gravação em public/audio.');
  }

  return (
    <main className="reasons-page reason-editor">
      <div className="reasons-shell">
        <header className="reason-header">
          <a className="reason-brand" href="/25-motivos">Corazon</a>
          <a href="/25-motivos/gravar">Gravar os 25 motivos</a>
        </header>
        <h1 className="reason-heading">Preparar a narração</h1>
        <p>Abra sua gravação e marque o começo de cada motivo. Se tiver uma legenda VTT ou SRT com os motivos numerados, você pode importar os tempos e ajustar o que faltar.</p>
        <div className="reason-editor-files">
          <label>Gravação <input type="file" accept="audio/*,.m4a,.mp3,.wav,.ogg,.opus,.aac" onChange={openFile} /></label>
          <label>Legenda com tempos <input type="file" accept=".vtt,.srt" disabled={!ready} onChange={importCaptions} /></label>
        </div>
        {file && <audio
          key={file.url}
          ref={player}
          src={file.url}
          controls
          preload="metadata"
          aria-label="Gravação para sincronizar"
          onLoadedMetadata={({ currentTarget }) => setDuration(currentTarget.duration)}
          onError={() => setStatus('Não consegui reproduzir esse arquivo de áudio.')}
        />}
        <div className="reason-editor-actions">
          <button className="reason-primary" type="button" onClick={mark} disabled={!ready}>Marcar motivo {index + 1}</button>
          <button className="reason-nav-button" type="button" onClick={downloadCues} disabled={!canDownload}>Baixar sincronização</button>
        </div>
        <p className="reason-editor-count">{marked} de {slideCount} motivos marcados</p>
        {marked === slideCount && !canDownload && <p>Revise os tempos. Eles precisam estar em ordem e dentro da gravação.</p>}
        <p role="status">{status}</p>
        <ol>
          {reasonSlides.map(({ title }, step) => (
            <li key={title}>
              <button type="button" aria-pressed={step === index} onClick={() => choose(step)}>
                <span>{step + 1}. {title}</span>
                <span>{cues[step] === null ? 'A marcar' : formatTime(cues[step])}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
