# Nossa História ❤️

## Carta dos 25 motivos

Rode `npm install` e `npm run dev`. Abra `/25-motivos` no endereço mostrado pelo Vite ou use o link na página inicial.

### Abertura e narração

Para gravar cada motivo separadamente, abra `/25-motivos/gravar` com o Vite rodando no localhost. O painel mostra o texto da carta, permite escolher o microfone e gravar, parar, ouvir e regravar cada motivo. **Salvar e avançar** guarda a tomada aceita e abre o próximo motivo pendente. Ao regravar, a tomada anterior continua disponível até você salvar a nova.

Os áudios brutos são armazenados em `.gravacoes.local/`, numerados de `01` a `25` no formato escolhido pelo navegador. Eles ficam fora do Git. O painel e a API de gravação existem no servidor de desenvolvimento e ficam fora do build de produção. Depois da captação, use os arquivos brutos para editar e montar a faixa final com as marcações dos slides.

A abertura usa segmentos HLS de aproximadamente dois segundos em `public/videos/abertura-25-motivos/v1/`. A versão 1080p preserva os fluxos de vídeo e áudio da gravação. O `fallback.mp4` é para navegadores sem suporte a HLS. Ao trocar o vídeo, atualize a pasta versionada, o caminho em `src/reasons/introPlayer.js` e os cabeçalhos em `vercel.json`.

O player mantém o quadro inteiro no celular. Se o navegador pedir um toque para tocar com som, use **Assistir à abertura**.

1. Grave a narração em um único áudio. Diga “O primeiro motivo…”, “O segundo motivo…” e assim por diante, até “O vigésimo quinto motivo…”. Você pode mudar as palavras do texto à vontade.
2. Com o Vite em execução, abra `/25-motivos?preparar-narracao`. Escolha a gravação final. Use **Marcar motivo** no começo de cada trecho ou importe uma legenda com tempos (`.srt` ou `.vtt`). A importação procura as frases numeradas e preenche os tempos encontrados. Você pode remarcar qualquer motivo.
3. Use **Baixar sincronização** e salve o arquivo como `src/reasons/narration-cues.json`. Coloque a gravação escolhida em `public/audio/`, com o mesmo nome. Use MP3 ou M4A para abrir no celular.

Quando o vídeo termina, o primeiro slide aparece e a narração começa. Os slides seguintes acompanham as marcações do áudio. As setas, o teclado e o arraste continuam funcionando e levam a narração ao trecho selecionado.

Os textos e as poses ficam em `src/reasons/reasons.js`. Para testar pela rede local, use `npm run dev -- --host 0.0.0.0` e abra no celular o endereço de rede exibido pelo Vite.

Site estático, sem framework. **Primeiro carregamento: 12,2 KB** (HTML + CSS + JS, tudo inline,
uma única requisição). As fotos entram depois, sob demanda.

## Rodar

```bash
npm install          # só o sharp, usado para otimizar as fotos
npm run all          # otimiza as imagens + monta o dist/
npm run serve        # sobe o dist/ e mostra o IP pra abrir no celular
```

- `npm run images` — regera `dist/images/` a partir de `originals/` (só precisa rodar quando trocar fotos)
- `npm run build` — regera `dist/index.html`
- `npm run dev` — build + servidor

## Estrutura

```
originals/                 fotos originais (29,5 MB) — NÃO vão pro ar
src/page.html              template: HTML + CSS + JS da página inteira
src/data/storyData.js      os textos da linha do tempo
scripts/optimize-images.mjs  gera AVIF + WebP e extrai a cor dominante
scripts/serve.mjs          servidor estático com gzip
build.mjs                  junta template + textos + imagens -> dist/index.html
image-manifest.json        dimensões e cor de cada foto (gerado)
dist/                      >>> é isso que vai pro ar <<<
legacy-react/              versão React antiga, guardada só por precaução
```

## Editar

- **Textos e ordem dos momentos:** `src/data/storyData.js` → `npm run build`
- **Layout, cores, animações:** `src/page.html` → `npm run build`
- **Trocar/adicionar foto:** joga o arquivo em `originals/`, aponta o campo `image` no
  `storyData.js` para ele e roda `npm run all`

## Publicar

Suba **só a pasta `dist/`** (Vercel, Netlify, GitHub Pages, Cloudflare Pages — qualquer um serve).
Não precisa de build no servidor.

Para o carregamento ficar realmente em ~12 KB, o servidor precisa entregar o HTML com
**gzip ou brotli** — todas as hospedagens citadas fazem isso sozinhas.

## Decisões de performance

| | |
|---|---|
| Sem React / GSAP / Tailwind / react-icons | eram ~85 KB gzip só de JS; tudo virou CSS + ~2 KB de JS |
| Sem Google Fonts | eliminava 2 preconnects, 1 CSS e ~60 KB de fontes bloqueando o render |
| CSS e JS inline | uma requisição só: a página pinta no primeiro round-trip |
| AVIF + WebP, lado maior 1200px | 29,5 MB → ~1,0 MB (−95%) |
| `loading="lazy"` + `aspect-ratio` | só baixa a foto que você vai ver, e sem layout shift |
| Cor dominante como fundo da moldura | a foto "aparece" dentro de um quadro colorido em vez de um buraco preto |
| Rolagem nativa com `scroll-snap` | sem JS de scroll: fluido de verdade no celular |
