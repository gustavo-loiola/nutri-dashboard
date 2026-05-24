"""
Servidor local do Diário Nutricional.

Uso:
    python server.py

Depois acesse http://localhost:5000 no navegador.

Dados ficam salvos em data/nutri-data.json (criado automaticamente).
"""
from __future__ import annotations

import json
import shutil
import threading
import time
import webbrowser
from datetime import datetime
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

ROOT = Path(__file__).parent.resolve()
STATIC_DIR = ROOT / "static"
DATA_DIR = ROOT / "data"
DATA_FILE = DATA_DIR / "nutri-data.json"
BACKUPS_DIR = DATA_DIR / "backups"

DATA_DIR.mkdir(exist_ok=True)
BACKUPS_DIR.mkdir(exist_ok=True)

DEFAULT_DATA = {
    "customFoods": [],
    "diary": {},
    "recipes": [],
    "weightLog": [],  # [{date: "YYYY-MM-DD", weightKg: 70.5, note: "..."}]
    "goals": {
        "kcal": 2200,
        "protein": 150,
        "carb": 250,
        "fat": 70,
        "fiber": 25,
        "sodium": 2000,
    },
    "profile": {
        # vazio por padrão; usuário preenche na aba Perfil
        "sex": None,                  # "M" ou "F"
        "age": None,                  # anos
        "heightCm": None,
        "weightKg": None,
        "activityLevel": "moderate",  # sedentary | light | moderate | active | very_active
        "goalType": "maintain",       # maintain | cut | bulk
        "macroDist": {"protein": 30, "carb": 40, "fat": 30},  # %
        "trainingDays": [],           # ex: [1, 3, 5] -> seg, qua, sex (0=domingo)
        "trainingKcalBonus": 0,       # kcal extras em dias de treino
    },
}

_lock = threading.Lock()

app = Flask(__name__, static_folder=str(STATIC_DIR), static_url_path="/static")


def load_data() -> dict:
    if not DATA_FILE.exists():
        return json.loads(json.dumps(DEFAULT_DATA))
    try:
        with DATA_FILE.open("r", encoding="utf-8") as f:
            data = json.load(f)
    except (json.JSONDecodeError, OSError):
        return json.loads(json.dumps(DEFAULT_DATA))
    for k, v in DEFAULT_DATA.items():
        data.setdefault(k, v)
    return data


def _count_entries(data: dict) -> int:
    return sum(len(v) for v in (data.get("diary") or {}).values())


def _auto_snapshot_if_needed(new_data: dict) -> None:
    """Cria backup automático antes de salvar quando:
       - faz >24h desde o último backup (qualquer tipo); OU
       - a mudança parece destrutiva (entradas do diário caem >50%, ou
         alimentos custom / receitas / metas zeram tendo existido antes).
       Mantém os últimos 30 backups automáticos.
    """
    if not DATA_FILE.exists():
        return
    try:
        current = load_data()
    except Exception:
        return

    backups = sorted(BACKUPS_DIR.glob("*.json"), key=lambda p: p.stat().st_mtime)
    last_mtime = backups[-1].stat().st_mtime if backups else 0
    age_hours = (time.time() - last_mtime) / 3600 if last_mtime else 9999

    cur_entries = _count_entries(current)
    new_entries = _count_entries(new_data)
    destructive = (
        (cur_entries > 0 and new_entries < cur_entries * 0.5)
        or (len(current.get("customFoods", [])) > 0 and len(new_data.get("customFoods", [])) == 0)
        or (len(current.get("recipes", [])) > 0 and len(new_data.get("recipes", [])) == 0)
    )

    if age_hours >= 24 or destructive:
        kind = "destructive" if destructive else "auto"
        name = f"{kind}-{datetime.now().strftime('%Y%m%d-%H%M%S')}.json"
        try:
            shutil.copy2(DATA_FILE, BACKUPS_DIR / name)
        except OSError:
            pass

    # Rotação: mantém os 30 mais recentes (auto + manuais)
    backups = sorted(BACKUPS_DIR.glob("*.json"), key=lambda p: p.stat().st_mtime)
    for old in backups[:-30]:
        try:
            old.unlink()
        except OSError:
            pass


def save_data(data: dict) -> None:
    with _lock:
        _auto_snapshot_if_needed(data)
        tmp = DATA_FILE.with_suffix(".json.tmp")
        with tmp.open("w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        tmp.replace(DATA_FILE)


@app.route("/")
def index():
    return send_from_directory(STATIC_DIR, "index.html")


@app.route("/manifest.json")
def manifest():
    return send_from_directory(STATIC_DIR, "manifest.json", mimetype="application/manifest+json")


@app.route("/sw.js")
def service_worker():
    # Service worker precisa ser servido na raiz para o scope cobrir tudo.
    resp = send_from_directory(STATIC_DIR, "sw.js", mimetype="application/javascript")
    resp.headers["Service-Worker-Allowed"] = "/"
    return resp


@app.route("/favicon.ico")
def favicon():
    return send_from_directory(STATIC_DIR / "icons", "favicon.ico", mimetype="image/x-icon")


@app.route("/api/data", methods=["GET"])
def get_data():
    return jsonify(load_data())


@app.route("/api/data", methods=["POST"])
def post_data():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "JSON inválido"}), 400
    for k in ("customFoods", "diary", "recipes", "goals", "profile", "weightLog"):
        if k not in payload:
            payload[k] = DEFAULT_DATA[k]
    save_data(payload)
    return jsonify({"ok": True})


@app.route("/api/backup", methods=["POST"])
def make_backup():
    """Snapshot timestamped do estado atual, para histórico de backups."""
    data = load_data()
    name = f"manual-{datetime.now().strftime('%Y%m%d-%H%M%S')}.json"
    path = BACKUPS_DIR / name
    with path.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return jsonify({"ok": True, "file": str(path.relative_to(ROOT))})


def main():
    url = "http://localhost:5000"
    print(f"Diário Nutricional rodando em {url}")
    print(f"Dados salvos em: {DATA_FILE}")
    print("Pressione Ctrl+C para encerrar.")
    try:
        webbrowser.open(url)
    except Exception:
        pass
    app.run(host="127.0.0.1", port=5000, debug=False, use_reloader=False)


if __name__ == "__main__":
    main()
