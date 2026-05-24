# Diário Nutricional

Um diário nutricional **local** — roda na sua máquina, seus dados ficam no seu disco. Sem cloud, sem conta, sem telemetria.

## O que faz

- Registra refeições por dia (café, lanches, almoço, jantar, ceia).
- Acompanha macros (kcal, proteína, carbo, gordura, fibra, sódio) e micros (cálcio, ferro, vitaminas).
- Calcula TMB/TDEE a partir do perfil corporal (Mifflin-St Jeor).
- Gera tendências, heatmap de aderência e comparativo semanal.
- Cadastra alimentos próprios e receitas (combos reutilizáveis).
- Busca produtos industrializados via Open Food Facts.

**Bases de alimentos incluídas:** TACO (Brasil) + ANSES-CIQUAL (França) + Open Food Facts (mundo).

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | Python 3 + Flask (1 arquivo, ~200 linhas) |
| Frontend | HTML + CSS + JavaScript vanilla — sem build, sem framework, sem bundler |
| Gráficos | Chart.js 4 (via CDN) |
| Persistência | `data/nutri-data.json` (1 arquivo JSON com gravação atômica + backups automáticos) |

## Como rodar

Pré-requisito: [Python 3.10+](https://www.python.org/downloads/) instalado.

```bash
git clone https://github.com/<seu-user>/nutri-dashboard.git
cd nutri-dashboard
pip install -r requirements.txt
python server.py
```

O navegador abre automaticamente em `http://localhost:5000`.

### Windows — atalho de área de trabalho

Depois de rodar a primeira vez, execute `setup_shortcut.bat` para criar atalhos no Desktop e no Menu Iniciar. O atalho abre o app em janela standalone (sem barra do navegador).

## Onde ficam meus dados

Tudo em `data/nutri-data.json`, na pasta do projeto. Backups automáticos em `data/backups/` (rotação dos 30 mais recentes). Nenhum dado sai da sua máquina.

Pra mover pra outra máquina: copie a pasta `data/`. Pra apagar tudo: delete `data/`.

## Avisos

- Projeto pessoal, sem garantias.
- **Não é aconselhamento nutricional.** Para metas e restrições reais, consulte um(a) nutricionista.
- A base TACO é oficial; a base francesa é ANSES-CIQUAL. Open Food Facts é colaborativa — qualidade varia por produto.

## Licença

[MIT](LICENSE).
