import { useEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiCheck, FiHeart, FiMic, FiSquare } from 'react-icons/fi';
import { reasonSlides } from '../reasons.js';
import { narrationOrdinals, slideCount } from '../narration.js';
import useMicrophone from './useMicrophone.js';
import './recorder.css';

const endpoint = '/__corazon/gravacoes';
const pad = (value) => String(value).padStart(2, '0');
const clock = (milliseconds) => {
  const seconds = Math.floor(milliseconds / 1000);
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
};

const numberOf = (index) => index + 1;
const nextPending = (takes, after = -1) => {
  const next = reasonSlides.findIndex((_, index) => index > after && !takes[numberOf(index)]);
  return next === -1 ? reasonSlides.findIndex((_, index) => !takes[numberOf(index)]) : next;
};

async function requestTakes(url, options) {
  const response = await fetch(url, options).catch((error) => {
    if (error.name === 'AbortError') throw error;
    throw new Error('Não foi possível alcançar o servidor local. Tente novamente.');
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || 'Não foi possível acessar as gravações.');
  return result;
}

function DraftAudio({ draft }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const source = URL.createObjectURL(draft.blob);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [draft]);
  return <audio src={url || undefined} controls preload="metadata" aria-label="Ouvir a tentativa atual" />;
}

export default function RecordingPage() {
  const microphone = useMicrophone();
  const [takes, setTakes] = useState({});
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [status, setStatus] = useState('');
  const [reloadCount, setReloadCount] = useState(0);
  const saveLock = useRef(false);
  const list = useRef(null);
  const current = numberOf(selected);
  const selectedTake = takes[current];
  const savedCount = Object.keys(takes).length;
  const slide = reasonSlides[selected];
  const draft = microphone.draft;
  const busy = microphone.phase !== 'idle' || saving;
  const canNavigate = !loading && !busy && !draft;
  const canRecord = microphone.supported && !loading && !loadError;
  const hasMoreToRecord = savedCount + (selectedTake ? 0 : 1) < slideCount;
  const opener = slide.narrationOpening ??
    `O ${narrationOrdinals[selected]} motivo é porque ${slide.title[0].toLocaleLowerCase('pt-BR')}${slide.title.slice(1)}.`;

  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Gravar os 25 motivos · Corazon';
    return () => { document.title = oldTitle; };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    requestTakes(endpoint, { signal: controller.signal }).then((files) => {
      if (controller.signal.aborted) return;
      const byNumber = Object.fromEntries(files.map((take) => [take.number, take]));
      setTakes(byNumber);
      setSelected(Math.max(0, nextPending(byNumber)));
      setLoading(false);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setLoadError(true);
        setLoading(false);
      }
    });
    return () => controller.abort();
  }, [reloadCount]);

  useEffect(() => {
    const menu = list.current;
    const item = menu.querySelector('[aria-current="step"]');
    const menuRect = menu.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (itemRect.top < menuRect.top) menu.scrollTop += itemRect.top - menuRect.top;
    else if (itemRect.bottom > menuRect.bottom) menu.scrollTop += itemRect.bottom - menuRect.bottom;
  }, [selected]);

  useEffect(() => {
    if (!draft && !busy) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [draft, busy]);

  function select(index) {
    if (!canNavigate || index < 0 || index >= slideCount) return;
    setSelected(index);
    setStatus('');
    setSaveError('');
    microphone.clearDraft();
  }

  function start() {
    setStatus('');
    setSaveError('');
    microphone.start();
  }

  function discardDraft() {
    microphone.clearDraft();
    setSaveError('');
    setStatus(selectedTake ? 'Tentativa descartada. A gravação salva continua disponível.' : 'Tentativa descartada. Você pode gravar novamente.');
  }

  async function saveDraft() {
    if (!draft || saveLock.current) return;
    saveLock.current = true;
    setSaving(true);
    setSaveError('');
    try {
      const take = await requestTakes(`${endpoint}/${current}`, { method: 'PUT', body: draft.blob });
      const updated = { ...takes, [current]: take };
      setTakes(updated);
      microphone.clearDraft();
      const next = nextPending(updated, selected);
      if (next >= 0) {
        setSelected(next);
        setStatus(`Motivo ${pad(current)} salvo.`);
      } else {
        setStatus('Os 25 motivos estão gravados e prontos para edição.');
      }
    } catch (error) {
      setSaveError(error.message || 'Não foi possível salvar. Tente de novo para manter esta tentativa.');
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  }

  function retryList() {
    setLoading(true);
    setLoadError(false);
    setReloadCount((attempt) => attempt + 1);
  }

  const error = saveError || microphone.error;

  return (
    <main className="recording-page">
      <div className="recording-shell">
        <header className="recording-header">
          <span className="recording-brand"><FiHeart aria-hidden="true" /> Corazon</span>
          <a className="recording-back" href="/25-motivos"><FiArrowLeft aria-hidden="true" /> Voltar à carta</a>
        </header>
        <div className="recording-intro">
          <h1>Grave os 25 motivos</h1>
          <div className="recording-progress">
            <label htmlFor="recording-progress">{savedCount} de {slideCount} gravados</label>
            <progress id="recording-progress" max={slideCount} value={savedCount} />
          </div>
        </div>
        <div className="recording-workspace">
          <section className="recording-studio" aria-label="Gravador de voz">
            <div className="recording-mic">
              <div>
                <label htmlFor="recording-device">Microfone</label>
                <select
                  id="recording-device"
                  value={microphone.deviceId}
                  onChange={(event) => microphone.setDeviceId(event.target.value)}
                  disabled={!microphone.supported || busy}
                >
                  <option value="">Microfone padrão</option>
                  {microphone.inputs.map((device, index) => (
                    <option key={device.deviceId} value={device.deviceId}>{device.label || `Microfone ${index + 1}`}</option>
                  ))}
                </select>
              </div>
              {microphone.supported && !microphone.inputs.some((input) => input.label) && (
                <button type="button" className="recording-secondary" disabled={busy} onClick={microphone.authorize}>
                  Identificar microfones
                </button>
              )}
            </div>
            {!microphone.supported && <p className="recording-alert" role="alert">Abra este painel no localhost em um navegador com suporte à gravação de áudio.</p>}
            {loadError && (
              <div className="recording-alert" role="alert">
                Não foi possível carregar as gravações locais. <button type="button" onClick={retryList}>Tentar de novo</button>
              </div>
            )}
            <article className="recording-script">
              <p className="recording-kicker">Motivo {pad(current)} de {slideCount} <span>·</span> {slide.chapter.name}</p>
              <h2>{opener}</h2>
              <p className="recording-script-body">{slide.description}</p>
            </article>
            <div className="recording-controls">
              {microphone.phase === 'recording' ? (
                <>
                  <button type="button" className="recording-primary recording-stop" onClick={microphone.stop}>
                    <FiSquare aria-hidden="true" /> Parar gravação
                  </button>
                  <span className="recording-timer" role="timer" aria-label="Tempo da gravação">{clock(microphone.elapsed)}</span>
                </>
              ) : draft && !busy ? (
                <>
                  <button type="button" className="recording-primary" onClick={saveDraft}>
                    <FiCheck aria-hidden="true" /> {hasMoreToRecord ? 'Salvar e avançar' : 'Salvar gravação'}
                  </button>
                  <button type="button" className="recording-secondary" onClick={start}>Regravar</button>
                  <button type="button" className="recording-secondary" onClick={discardDraft}>Descartar tentativa</button>
                </>
              ) : (
                <button type="button" className="recording-primary" onClick={start} disabled={busy || !canRecord}>
                  <FiMic aria-hidden="true" /> {saving ? 'Salvando…' : microphone.phase === 'opening' ? 'Aguardando microfone…' :
                    microphone.phase === 'finishing' ? 'Preparando áudio…' : selectedTake ? 'Regravar' : 'Começar a gravar'}
                </button>
              )}
            </div>
            <p className="recording-message" role="status">{status}</p>
            {error && <p className="recording-alert" role="alert">{error}</p>}
            {microphone.phase === 'idle' && (
              draft ? (
                <div className="recording-preview">
                  <span>Tentativa atual · {clock(draft.duration)}</span>
                  <DraftAudio draft={draft} />
                </div>
              ) : selectedTake && (
                <div className="recording-preview">
                  <span>Gravação salva</span>
                  <audio key={selectedTake.url} src={selectedTake.url} controls preload="metadata" aria-label={`Ouvir o motivo ${current} salvo`} />
                </div>
              )
            )}
            <div className="recording-pagination">
              <button type="button" className="recording-secondary" disabled={!canNavigate || selected === 0} onClick={() => select(selected - 1)}>Motivo anterior</button>
              <button type="button" className="recording-secondary" disabled={!canNavigate || selected === slideCount - 1} onClick={() => select(selected + 1)}>Próximo motivo</button>
            </div>
          </section>
          <nav className="recording-list" aria-label="Lista dos 25 motivos" ref={list}>
            <ol>
              {reasonSlides.map(({ set, title }, index) => {
                const recorded = !!takes[numberOf(index)];
                return (
                  <li key={set}>
                    <button
                      type="button"
                      onClick={() => select(index)}
                      disabled={!canNavigate && index !== selected}
                      aria-current={index === selected ? 'step' : undefined}
                      aria-label={`Motivo ${numberOf(index)}. ${title}. ${recorded ? 'Gravado' : 'Pendente'}`}
                    >
                      <span className="recording-number">{pad(numberOf(index))}</span>
                      <span>{title}</span>
                      {recorded && <FiCheck aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </div>
    </main>
  );
}
