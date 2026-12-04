import { createReadStream } from 'node:fs';
import { lstat, mkdir, open, readdir, rename, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { reasonSlides } from '../src/reasons/reasons.js';

const endpoint = '/__corazon/gravacoes';
const folder = '.gravacoes.local';
const fileTypes = { webm: 'audio/webm', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav' };
const extensions = Object.keys(fileTypes);
const byteLimit = 32 * 1024 * 1024;
const localAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

class RecordingError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function allowLocal(request) {
  if (!localAddresses.has(request.socket.remoteAddress) || !request.headers.host) return false;
  const protocol = request.socket.encrypted ? 'https' : 'http';
  const url = new URL(`${protocol}://${request.headers.host}`);
  const { origin, 'sec-fetch-site': fetchSite } = request.headers;
  return localHosts.has(url.hostname) && (!origin || origin === url.origin) &&
    (!fetchSite || fetchSite === 'same-origin' || fetchSite === 'none');
}

function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function readTake(directory, filename) {
  const [digits, extension] = filename.split('.');
  const path = join(directory, filename);
  const info = await lstat(path).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  const number = Number(digits);
  if (!info?.isFile() || !info.size || number < 1 || number > reasonSlides.length) return null;
  return {
    path, extension, version: info.mtimeMs, size: info.size, number,
    filename, url: `${endpoint}/${number}?v=${info.mtimeMs}`,
  };
}

async function listTakes(directory) {
  const names = await readdir(directory).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return [];
  });
  const found = await Promise.all(names
    .filter((name) => /^\d{2}\.[a-z0-9]+$/.test(name) && extensions.includes(name.split('.')[1]))
    .map((name) => readTake(directory, name)));
  const byNumber = new Map();
  for (const take of found) {
    if (take && take.version >= (byNumber.get(take.number)?.version ?? 0)) {
      byNumber.set(take.number, take);
    }
  }
  return byNumber;
}

function publicTake({ number, filename, url }) {
  return { number, filename, url };
}

async function saveTake(directory, number, request) {
  const mime = request.headers['content-type']?.split(';')[0].trim().toLowerCase();
  const extension = extensions.find((value) => fileTypes[value] === mime);
  if (!extension) throw new RecordingError(415, 'Formato de áudio incompatível.');
  if (Number(request.headers['content-length']) > byteLimit) {
    throw new RecordingError(413, 'A gravação passou do limite de 32 MB.');
  }

  await mkdir(directory, { recursive: true, mode: 0o700 });
  const stem = String(number).padStart(2, '0');
  const filename = `${stem}.${extension}`;
  const temporary = join(directory, `.${stem}.${randomUUID()}.tmp`);
  const file = await open(temporary, 'wx', 0o600);
  try {
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > byteLimit) throw new RecordingError(413, 'A gravação passou do limite de 32 MB.');
      await file.writeFile(chunk);
    }
    if (!size) throw new RecordingError(400, 'A gravação chegou vazia.');
    await file.sync();
    await file.close();
    await rename(temporary, join(directory, filename));
    // A take in a different format is removed only after the replacement has been saved.
    await Promise.allSettled(extensions
      .filter((value) => value !== extension)
      .map((value) => rm(join(directory, `${stem}.${value}`), { force: true })));
    return publicTake(await readTake(directory, filename));
  } finally {
    await file.close();
    await rm(temporary, { force: true });
  }
}

function byteRange(header, size) {
  if (!header) return { start: 0, end: size - 1 };
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return Number.isSafeInteger(start) && start < size && start <= end ? { start, end } : null;
}

async function sendTake(request, response, take) {
  const range = byteRange(request.headers.range, take.size);
  if (!range) {
    response.writeHead(416, { 'Content-Range': `bytes */${take.size}` });
    response.end();
    return;
  }

  const { start, end } = range;
  const headers = {
    'Content-Type': fileTypes[take.extension],
    'Content-Length': end - start + 1,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Content-Disposition': `inline; filename="${take.filename}"`,
  };
  if (request.headers.range) headers['Content-Range'] = `bytes ${start}-${end}/${take.size}`;
  response.writeHead(request.headers.range ? 206 : 200, headers);
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  await pipeline(createReadStream(take.path, { start, end }), response);
}

export function createRecordingMiddleware(directory) {
  const saving = new Set();
  return async (request, response, next) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path !== endpoint && !path.startsWith(`${endpoint}/`)) return next();
    try {
      if (!allowLocal(request)) throw new RecordingError(403, 'Abra o gravador pelo localhost.');
      if (path === endpoint && request.method === 'GET') {
        const takes = [...(await listTakes(directory)).values()].map(publicTake);
        return sendJson(response, 200, takes);
      }
      const suffix = path.slice(endpoint.length + 1);
      const number = Number(suffix);
      if (!/^\d{1,2}$/.test(suffix) || number < 1 || number > reasonSlides.length) {
        throw new RecordingError(404, 'Motivo não encontrado.');
      }
      if (request.method === 'PUT') {
        if (saving.has(number)) throw new RecordingError(409, 'Já existe um salvamento em andamento para este motivo.');
        saving.add(number);
        try {
          return sendJson(response, 200, await saveTake(directory, number, request));
        } finally {
          saving.delete(number);
        }
      }
      if (request.method === 'GET' || request.method === 'HEAD') {
        const take = (await listTakes(directory)).get(number);
        if (!take) throw new RecordingError(404, 'Ainda não há gravação para este motivo.');
        return await sendTake(request, response, take);
      }
      throw new RecordingError(405, 'Operação incompatível.');
    } catch (error) {
      if (response.headersSent || response.destroyed) return;
      request.resume();
      const known = error instanceof RecordingError;
      sendJson(response, known ? error.status : 500, { error: known ? error.message : 'Não foi possível acessar as gravações locais.' });
    }
  };
}

export default function localRecordings() {
  return {
    name: 'corazon-local-recordings',
    apply: 'serve',
    config: () => ({ server: { watch: { ignored: [`**/${folder}/**`] } } }),
    configResolved({ server }) {
      server.fs.deny.push(`**/${folder}/**`);
    },
    configureServer(server) {
      server.middlewares.use(createRecordingMiddleware(join(server.config.root, folder)));
    },
  };
}
