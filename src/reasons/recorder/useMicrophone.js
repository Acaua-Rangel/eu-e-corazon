import { useCallback, useEffect, useRef, useState } from 'react';

const recordingTypes = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/wav'];
const microphoneErrors = {
  NotAllowedError: 'Permita o acesso ao microfone no navegador e tente de novo.',
  NotFoundError: 'Nenhum microfone foi encontrado.',
  NotReadableError: 'O microfone está indisponível. Confira se ele está conectado ou em uso por outro aplicativo.',
  OverconstrainedError: 'O microfone selecionado ficou indisponível. Escolha outro e tente de novo.',
};

const stopTracks = (stream) => stream?.getTracks().forEach((track) => track.stop());

export default function useMicrophone() {
  const devices = navigator.mediaDevices;
  const supported = !!devices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  const [inputs, setInputs] = useState([]);
  const [deviceId, setDeviceId] = useState('');
  const [phase, setPhase] = useState('idle');
  const [elapsed, setElapsed] = useState(0);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const mounted = useRef(false);
  const active = useRef(null);

  const refreshInputs = useCallback(async () => {
    if (!devices?.enumerateDevices) return;
    try {
      const available = await devices.enumerateDevices();
      const microphones = available.filter(({ kind, deviceId: id }) =>
        kind === 'audioinput' && id && id !== 'default' && id !== 'communications');
      if (!mounted.current) return;
      setInputs(microphones);
      setDeviceId((selected) => microphones.some(({ deviceId: id }) => id === selected) ? selected : '');
    } catch {
      // Recording can still use the browser's default input.
    }
  }, [devices]);

  useEffect(() => {
    mounted.current = true;
    refreshInputs();
    devices?.addEventListener('devicechange', refreshInputs);
    return () => {
      mounted.current = false;
      devices?.removeEventListener('devicechange', refreshInputs);
      const request = active.current;
      active.current = null;
      stopTracks(request?.stream);
    };
  }, [devices, refreshInputs]);

  useEffect(() => {
    if (phase !== 'recording') return;
    const timer = window.setInterval(() => {
      if (active.current?.startedAt) setElapsed(performance.now() - active.current.startedAt);
    }, 125);
    return () => window.clearInterval(timer);
  }, [phase]);

  async function openMicrophone(record) {
    if (!supported || active.current) return;
    const request = { stream: null, recorder: null, startedAt: 0, stoppedByUser: false, failed: false };
    active.current = request;
    setPhase('opening');
    setError('');
    try {
      const audio = {
        echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 1 },
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      };
      const stream = await devices.getUserMedia({ audio });
      if (active.current !== request) {
        stopTracks(stream);
        return;
      }
      request.stream = stream;
      if (!record) {
        await refreshInputs();
        stopTracks(stream);
        if (active.current === request) {
          active.current = null;
          setPhase('idle');
        }
        return;
      }

      const mimeType = recordingTypes.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, {
        audioBitsPerSecond: 128000,
        ...(mimeType ? { mimeType } : {}),
      });
      request.recorder = recorder;
      const chunks = [];
      let chunkType = '';
      recorder.ondataavailable = ({ data }) => {
        if (!data.size) return;
        chunks.push(data);
        chunkType ||= data.type;
      };
      recorder.onerror = () => { request.failed = true; };
      recorder.onstop = () => {
        stopTracks(stream);
        if (active.current !== request) return;
        active.current = null;
        setPhase('idle');
        const duration = performance.now() - request.startedAt;
        const blob = new Blob(chunks, { type: chunkType || recorder.mimeType || mimeType });
        if (request.failed || !blob.size || duration < 300) {
          setError('A gravação ficou vazia ou foi interrompida. Tente gravar o motivo novamente.');
          return;
        }
        setDraft({ blob, duration });
        if (!request.stoppedByUser) setError('O microfone foi interrompido. Confira o trecho antes de salvar.');
      };
      recorder.start(250);
      request.startedAt = performance.now();
      setDraft(null);
      setElapsed(0);
      setPhase('recording');
      refreshInputs();
    } catch (failure) {
      stopTracks(request.stream);
      if (active.current !== request) return;
      active.current = null;
      setPhase('idle');
      setError(microphoneErrors[failure.name] ?? 'Não foi possível iniciar a gravação.');
    }
  }

  function stop() {
    const request = active.current;
    if (!request || request.recorder?.state !== 'recording') return;
    request.stoppedByUser = true;
    setPhase('finishing');
    request.recorder.stop();
  }

  function clearDraft() {
    setDraft(null);
    setError('');
  }

  return {
    supported, inputs, deviceId, setDeviceId, phase, elapsed, draft, error,
    authorize: () => openMicrophone(false), start: () => openMicrophone(true), stop, clearDraft,
  };
}
