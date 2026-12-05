# VocabStudio — Plataforma de Vocabulário em Inglês (`vocab-web-app`)

![React](https://img.shields.io/badge/React-19-18181b?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-18181b?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-SPA-18181b?style=flat-square&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-18181b?style=flat-square&logo=tailwindcss)
![Lighthouse Target](https://img.shields.io/badge/Lighthouse-95--100-15803d?style=flat-square&logo=lighthouse)

Aplicação Front-end desenvolvida para o desafio da disciplina **FIAP (11AOJR)** para prática de vocabulário em inglês por nível CEFR (`A2` a `C1`) e tema (`General`, `Technology`, `Business`, `Travel`, `Daily`), consumindo o BFF [`vocab-bff-api`](https://github.com/edsonjunior1/vocab-bff-api) com foco em resiliência, acessibilidade e pontuação máxima no **Google Lighthouse**.

---

## Integrantes

| Nome Completo | RM |
| :--- | :--- |
| **Edson Ascendino dos Santos Junior** | RM370578 |
| Bryan de Almeida Gonçalves | RM372929 |
| Heinar Kuulme Neto | RM370875 |
| Karine Haubert Cagliari | RM373548 |
| Thiago Augusto Lopes Alvim | RM373201 |
| Vitor Hugo de Souza Mascarenhas | RM371243 |

---

## Demonstração

- **Aplicação em Produção (Front-end):** https://vocab-web-app-liard.vercel.app
- **API BFF em Produção (`/ask`):** https://vocab-bff-api.onrender.com/ask
  *(plano gratuito do Render: a primeira requisição após inatividade pode demorar)*
- **Repositório da API (`vocab-bff-api`):** https://github.com/edsonjunior1/vocab-bff-api

---

## Funcionalidades

- **Cards estruturados de vocabulário:** exibição clara de `word`, `description` (em português) e `useCase` (frase contextual em inglês).
- **Modo Estudo (Flashcard):** oculta significado e exemplo para incentivar a memorização ativa antes de revelar cada card.
- **Pronúncia nativa (Web Speech API):** reprodução em áudio (`en-US`) tanto da palavra isolada quanto da frase de exemplo, com degradação graciosa caso o navegador não suporte síntese de voz.
- **Caderno de palavras salvas:** persistência em `localStorage` com aba dedicada (**Salvas**) e barra de progresso por lote.
- **Filtros controlados:** seleção por nível CEFR (`A2`–`C1`), tema e quantidade (`3` a `6` palavras).
- **Defesa contra abuso no cliente:**
  - Cancelamento automático de requisições concorrentes via `AbortController`.
  - Bloqueio de controles durante carregamento + **cooldown visual de 5 segundos** após cada geração.
  - Cache em `sessionStorage` para evitar novas requisições à API ao recarregar a página (`F5`). Lotes de fallback não são guardados, para que a página volte a consultar a API.
  - Validação defensiva do payload recebido com **Zod**.
  - Aviso informativo após `4s` cobrindo eventuais *cold starts* do servidor gratuito (Render), além de tratamento explícito de `429 Too Many Requests` com contagem regressiva.
  - Badge discreto exibindo a origem dos dados (`X-Data-Source`: IA, Cache da API, Cache da sessão ou Fallback).

---

## Stack e Decisões Arquiteturais

- **React 19 + TypeScript (Strict Mode) + Vite + Tailwind CSS v4:** gera um bundle enxuto e rápido, evitando sobrecarga de hidratação e dependências pesadas.
- **Isolamento do provedor de LLM via BFF:** nenhuma chave de API existe no front-end. O BFF aplica contrato fechado (sem texto livre, prevenindo *prompt injection*), cache em memória com TTL, deduplicação *single-flight*, rate limit por IP, teto diário de chamadas e dataset curado de fallback.
- **Performance e CLS = 0:** uso de *system font stack* (zero atraso de fontes externas), `WordSkeleton` com altura mínima fixa (`min-h-[252px]`) idêntica ao `WordCard`, e HTML semântico com contraste WCAG AA.

---

## Como Executar Localmente

### Pré-requisitos

- Node.js 20+
- O projeto [`vocab-bff-api`](https://github.com/edsonjunior1/vocab-bff-api) em execução local na porta `3333` (pode rodar sem chave de LLM usando o modo de fallback curado).

### Passo a passo

1. Clone este repositório e acesse a pasta:

```bash
git clone https://github.com/edsonjunior1/vocab-web-app.git
cd vocab-web-app
```

2. Instale as dependências:

```bash
npm install
```

3. Crie o arquivo `.env` a partir do modelo:

```bash
cp .env.example .env
```

4. Confira o valor em `.env`:

```env
VITE_API_URL=http://localhost:3333
```

5. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

6. Acesse `http://localhost:5173` no navegador.

### Scripts úteis

```bash
npm run typecheck   # Verificação estrita de tipos TypeScript
npm run build       # Gera o bundle otimizado de produção em dist/
npm run preview     # Pré-visualiza o bundle de produção localmente
```

---

## Como Realizar o Deploy (Vercel / Netlify)

### Vercel

1. Faça um fork deste repositório (ou publique uma cópia no seu GitHub).
2. Acesse o painel da **Vercel**, importe o repositório e mantenha o preset **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
3. Em **Environment Variables**, cadastre:
   - `VITE_API_URL` = URL pública do seu `vocab-bff-api` (ex: `https://vocab-bff-api.onrender.com`, sem barra no final).
4. Realize o deploy e copie a URL final gerada pela Vercel.
5. **Importante:** atualize a variável `ALLOWED_ORIGINS` no seu BFF (`vocab-bff-api`) incluindo a URL pública do front-end.

### Netlify

1. Importe o repositório no **Netlify** com `Build command: npm run build` e `Publish directory: dist`.
2. Configure `VITE_API_URL` nas variáveis de ambiente do site e publique.

---

## Métricas de Web Vitals (Lighthouse)

Auditoria feita com o Lighthouse 13.7.0 (linha de comando, Chrome headless) contra a URL de produção.

| Métrica | Mobile | Desktop |
| :--- | :--- | :--- |
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| FCP | 1,2 s | 0,3 s |
| LCP | 1,2 s | 0,3 s |
| TBT | 0 ms | 0 ms |
| CLS | 0 | 0 |
| Speed Index | 1,8 s | 0,5 s |

### Relatórios Visuais

| Perfil | Print da Auditoria |
| :--- | :--- |
| **Mobile** | ![Lighthouse Mobile](./docs/lighthouse-mobile.png) |
| **Desktop** | ![Lighthouse Desktop](./docs/lighthouse-desktop.png) |

- Relatório completo em PDF (perfil Mobile): [docs/lighthouse-report.pdf](./docs/lighthouse-report.pdf)

### Explicação Técnica das Métricas Avaliadas

- **FCP (*First Contentful Paint*):** mede o tempo entre o início do carregamento e a renderização do primeiro elemento visual (texto, cabeçalho ou skeleton) na tela. O uso de CSS crítico enxuto e *system font stack* garante exibição praticamente imediata.
- **LCP (*Largest Contentful Paint*):** mede quanto tempo leva para o maior bloco visível acima da dobra terminar de renderizar. Como o título principal, os controles e os skeletons/cards são renderizados imediatamente sem imagens pesadas, o LCP permanece bem abaixo de `2.5s`.
- **TBT (*Total Blocking Time* — proxy de laboratório para INP):** soma o tempo acima de `50ms` em que a thread principal fica bloqueada por scripts durante o carregamento. Em auditorias sintéticas do Lighthouse (lab), o TBT atua como proxy direto para o **INP (*Interaction to Next Paint*)** de campo, garantindo interatividade fluida em cliques e trocas de filtro.
- **CLS (*Cumulative Layout Shift*):** quantifica deslocamentos visuais inesperados enquanto a página carrega ou atualiza. Os cards (`WordCard`) e placeholders (`WordSkeleton`) compartilham altura mínima fixa (`min-h-[252px]`), mantendo o CLS próximo de `0.000`.
- **Speed Index:** indica a rapidez com que o conteúdo visível da página é preenchido progressivamente durante o carregamento inicial.
