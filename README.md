# Portal Espacial

Portal de **blogs e relatórios técnicos espaciais** construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **Spaceflight News API v4** (pública, com CORS liberado e sem chave de API).

![Preview](docs/screenshot.png)

## Funcionalidades

- **Abas Blogs e Relatórios** (`/v4/blogs/` e `/v4/reports/`), com descrição e total de publicações de cada consulta.
- **Manchete** com a publicação mais recente em destaque, imagem grande e resumo.
- **Grade de publicações** com imagem, selo da fonte, data, tempo relativo ("há 2 horas"), título, resumo e autores. Imagens ausentes ou com erro ganham um fundo substituto.
- **Busca por palavra-chave** feita na API (parâmetro `search`), com opção de limpar.
- **Filtro por fonte** feito na API (parâmetro `news_site`), com as fontes conhecidas de cada aba (NASA, Planetary Society, United Launch Alliance, Boeing…).
- **Ordenação** pelas mais recentes, mais antigas ou atualizadas recentemente (parâmetro `ordering`).
- **Filtro local** nas publicações já carregadas (título, resumo, fonte ou autor) e resumo das fontes presentes na página.
- **Carregar mais** publicações seguindo o link `next` da paginação, com contador "X de Y".
- **Painel de leitura** lateral com imagem, data e hora (UTC), autores, resumo completo, estimativa de leitura, lançamentos/eventos relacionados, domínio da fonte e link para a publicação original. Fecha com `Esc`.
- **Lista de leitura** salva no `localStorage`, com contador e visão dedicada.
- Estados de carregamento, erro com nova tentativa e estado vazio. Layout responsivo, tema espacial escuro e interface em português (pt-BR).

## API utilizada

- `GET https://api.spaceflightnewsapi.net/v4/blogs/?limit=24&offset=0&ordering=-published_at` (aceita `search` e `news_site`)
- `GET https://api.spaceflightnewsapi.net/v4/reports/?limit=24&offset=0&ordering=-published_at` (aceita `search` e `news_site`)

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (PublicacaoCard, LeituraPainel, StatePanel)
├── composables/ (useLocalStorage)
├── services/ (spaceflightApi, http)
├── types/ (espaco)
├── utils/ (espaco: mapeamento, datas, tempo relativo e filtros)
├── test/ (fixtures)
├── config.ts (abas, fontes e chave do localStorage)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```
