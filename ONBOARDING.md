# Onboarding — Diário Nutricional (Foco: Frontend / Design)

Bem-vindo! Este documento te coloca em dia em ~30 minutos. Foco: design e front-end. Backend é mínimo (Flask só serve arquivos estáticos e um endpoint de dados).

---

## 1. O que é o projeto

Um diário nutricional **local** (roda na máquina do usuário, sem cloud). Permite:

- Registrar refeições por dia (café, lanches, almoço, jantar, ceia).
- Acompanhar macros (kcal, proteína, carb, gordura, fibra, sódio) e micros (cálcio, ferro, vitaminas...).
- Calcular TMB/TDEE a partir de perfil corporal (Mifflin-St Jeor).
- Gerar tendências, heatmap de aderência, comparativo semanal.
- Cadastrar alimentos próprios e receitas (combos reutilizáveis).
- Buscar produtos industrializados via Open Food Facts.

**Idioma da UI:** PT-BR. Base de alimentos: TACO (Brasil) + bases francesas + OFF (mundo). O usuário mora em Paris.

---

## 2. Stack (curto e direto)

| Camada | Tecnologia |
|---|---|
| Backend | Python 3 + Flask (1 arquivo, ~200 linhas) |
| Frontend | **HTML + CSS + JavaScript vanilla** — sem build, sem framework, sem bundler |
| Gráficos | Chart.js 4 (via CDN) |
| Persistência | `data/nutri-data.json` (1 arquivo JSON; servidor faz gravação atômica + backups automáticos) |
| Dependências Python | Apenas `flask>=3.0` |

**Não tem:** React, Vue, Tailwind, TypeScript, Webpack, npm. Edite o `.css` e o `.js` direto e recarregue o navegador. Isso é intencional — manter zero fricção.

---

## 3. Estrutura do projeto

```
nutri-dashboard/
├── server.py              # Flask. Rotas: / (index), /api/data GET+POST, /api/backup POST
├── requirements.txt       # só flask>=3.0
├── run.bat                # atalho Windows: ativa venv e roda server.py
├── data/
│   ├── nutri-data.json    # dados do usuário (NÃO EDITAR à mão)
│   └── backups/           # snapshots automáticos (auto + manuais)
└── static/
    ├── index.html         # markup das 7 abas + 2 modais (467 linhas)
    ├── styles.css         # estilos completos (~1030 linhas, organizado por seções)
    ├── app.js             # toda a lógica do app (~2270 linhas)
    ├── taco-foods.js      # base alimentos brasileiros (dados estáticos)
    ├── french-foods.js    # base alimentos franceses
    ├── portions.js        # tabela de porções comuns (1 xícara, 1 colher, etc.)
    ├── manifest.json      # PWA manifest
    ├── sw.js              # service worker
    └── icons/             # ícones do app
```

**Sua área principal:** `static/index.html` e `static/styles.css`. Toque `app.js` apenas quando precisar mudar comportamento de renderização.

---

## 4. Como rodar localmente

```bash
cd nutri-dashboard
pip install -r requirements.txt
python server.py
```

Abre automaticamente em `http://localhost:5000`. Não precisa de hot reload — edita o arquivo e dá F5.

No Windows tem `run.bat` (ativa venv + roda).

---

## 5. Design tokens

Definidos em [static/styles.css:1-14](nutri-dashboard/static/styles.css#L1-L14). Use sempre as variáveis CSS, nunca cores hard-coded:

```css
--bg: #0f1419          /* fundo geral (dark) */
--surface: #1a2029     /* cards */
--surface-2: #232b38   /* inputs, chips, subcards */
--border: #2d3748      /* bordas */
--text: #e4e9f2        /* texto principal */
--text-dim: #9aa5b8    /* texto secundário, hints */
--primary: #4ade80     /* verde — ação principal */
--primary-dark: #22c55e
--accent: #60a5fa      /* azul — links, highlights */
--danger: #f87171      /* vermelho */
--warning: #fbbf24     /* amarelo */
--radius: 10px         /* raio padrão de cards */
```

Tema é **dark only** hoje. Se quiser propor light mode, é uma boa primeira discussão de design (não está no roadmap atual).

Cores dos macros (definidas em JS, [app.js:50-57](nutri-dashboard/static/app.js#L50-L57)) — espelhe-as no CSS quando relevante:
- kcal verde `#4ade80` · proteína azul `#60a5fa` · carb amarelo `#fbbf24` · gordura vermelha `#f87171` · fibra roxa `#a855f7` · sódio cinza `#94a3b8`.

---

## 6. Padrões de componentes

Convenções visuais já estabelecidas em [styles.css](nutri-dashboard/static/styles.css):

- **`.card`** — container padrão (surface + border + padding 20px + margem inferior 20px).
- **`.primary-btn`** — ação principal (verde). **`.secondary-btn`** — neutra. **`.danger-btn`** — destrutiva. **`.icon-btn`** — botão quadrado para ícones (38px).
- **`.chip`** — pill com borda, usado em porções e presets. Hover vira accent.
- **`.hint`** — texto pequeno (13px, dim) abaixo de títulos.
- **`.modal`** + `.modal-content` — modais (busca online, copiar dia).
- **`.search-results`** — dropdown de autocomplete (absolute, max-height 260px).
- **`.toast`** — notificações no canto.

CSS está **organizado por blocos** com comentários `/* Bloco */` — siga essa convenção ao adicionar coisas. Ver índice no início do arquivo: Inputs, Buttons, Totals, Form, Meals, Heatmap, Profile, Trends, Modal, Toast, Mobile.

**Responsivo:** breakpoint em 600px (mobile). Grid de macros já cai para 2 colunas. Ver `@media (max-width: 600px)` em [styles.css:179](nutri-dashboard/static/styles.css#L179) e [styles.css:1021](nutri-dashboard/static/styles.css#L1021).

---

## 7. As 7 abas (mapa mental)

Visíveis na nav superior, definidas em [index.html:22-30](nutri-dashboard/static/index.html#L22-L30):

| Aba | O que faz | Onde mexer |
|---|---|---|
| **Diário** | Adicionar alimentos no dia, ver totais e barras de progresso | `<section id="tab-diary">` |
| **Tendência** | Gráficos (Chart.js), heatmap, comparativo semanal, evolução de peso, export CSV | `<section id="tab-trends">` |
| **Receitas** | Criar combos reutilizáveis de ingredientes | `<section id="tab-recipes">` |
| **Alimentos** | Cadastrar alimentos custom + tabela da base completa | `<section id="tab-foods">` |
| **Metas** | Definir metas diárias + backup/import/export JSON | `<section id="tab-goals">` |
| **Perfil** | Sexo/idade/altura/peso/atividade → calcula TMB/TDEE/macros | `<section id="tab-profile">` |
| **Histórico** | Lista dos últimos dias com totais | `<section id="tab-history">` |

Cada aba é uma `<section class="tab-panel">`. A troca é só `.active` via JS ([app.js:1664](nutri-dashboard/static/app.js#L1664) `switchTab()`).

---

## 8. Fluxo de dados (resumido)

```
┌──────────────┐    GET /api/data    ┌────────────┐
│   app.js     │ ──────────────────> │ server.py  │
│  (state em   │                     │            │
│   memória)   │ <────── JSON ────── │  data/     │
│              │                     │  nutri-    │
│              │ ── POST /api/data ─>│  data.json │
└──────────────┘    (debounced)      └────────────┘
```

- `state` global em [app.js:75-88](nutri-dashboard/static/app.js#L75-L88) é a fonte de verdade no runtime.
- `loadData()` puxa do servidor no boot ([app.js:130](nutri-dashboard/static/app.js#L130)).
- `saveData()` envia o `state` inteiro de volta ([app.js:152](nutri-dashboard/static/app.js#L152)) — backend faz snapshot automático antes se necessário.
- **Toda interação que muda dados** chama `saveData()` no final.

---

## 9. Regras importantes (não negociáveis)

1. **Nunca POST endpoints `/api/data` com payload de teste durante exploração.** Sempre `GET` e leia. Se precisar testar mutação, snapshot primeiro. Os dados são reais.
2. **Não editar `data/nutri-data.json` à mão** com o servidor rodando — usa lock + gravação atômica.
3. **Manter zero-build.** Não introduzir Tailwind/PostCSS/bundlers sem discussão. A simplicidade é uma feature.
4. **PT-BR em toda UI nova.** O usuário fala português.
5. **Mobile-aware.** O app é usado no celular para registrar refeições no momento. Teste em viewport ≤ 600px.

---

## 10. Fora de escopo (não comece por aí)

Roadmap acordado é Phases 1-4 apenas. Fora:
- Integrações Strava/Garmin (existem em outras partes do repo `/Dashboard`, mas não no nutri-dashboard).
- PWA / instalável (manifest e sw existem mas não é prioridade).
- Sincronização cloud / multi-usuário.
- Reescrita em framework.

---

## 11. Boas primeiras tarefas para um designer

Sugestões para se familiarizar editando código real:

1. **Audit de espaçamento e tipografia** — abrir cada aba, anotar inconsistências, propor uma escala unificada (talvez usar variáveis CSS para `--space-*` e `--font-*`).
2. **Estados vazios** — várias listas (`#meals-container`, `#weight-log-table`, `#history-list`) ficam em branco quando não há dado. Desenhar empty states.
3. **Melhorar o heatmap** — [styles.css:623](nutri-dashboard/static/styles.css#L623). Tooltip mais informativo, legenda visual.
4. **Mobile polish** — testar em 375px de largura, ver o que quebra.
5. **Light mode** (se houver interesse) — todas as cores estão em vars, é viável.

Para qualquer mudança visual: edite `.css`/`.html`, F5, valide os 7 fluxos das abas, e abra um PR com screenshot antes/depois.

---

## 12. Quem é o usuário-alvo

- 1 pessoa: o dono do projeto (uso pessoal).
- Brasileiro vivendo em Paris — usa alimentos das duas bases.
- Já registra peso, treina, monitora cut/bulk.
- Usa principalmente desktop, mas adiciona refeições pelo celular.

Design para alguém que vai abrir esse app **todos os dias por anos**: priorize legibilidade a longo prazo, baixa fricção para o registro diário, e dados densos sem virar uma planilha hostil.

---

Dúvidas? Comece pelo `index.html` e `styles.css` — em uma tarde dá pra entender 80% do app.
