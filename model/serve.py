"""قبلك — عرض حي لمحرّك القرار.

التشغيل:
    pip install scikit-learn pandas joblib
    python3 serve.py
ثم افتح http://localhost:8000

الصفحة ترسل قراءات المشترك للنموذج المحلي، ويرجع السبب والثقة والإجراء حسب حدود الصلاحية.
ما فيه أي اتصال بخدمة خارجية: النموذج يشتغل على نفس الجهاز.
"""
import json, pathlib
from http.server import BaseHTTPRequestHandler, HTTPServer
import numpy as np
import pandas as pd
import joblib
from generate_data import CLASSES, FEATURES
import train_eval as T

HERE = pathlib.Path(__file__).parent


def load_or_train():
    path = HERE / "qablak_decision_model.joblib"
    try:
        m = joblib.load(path)
        m.predict_proba(pd.DataFrame([{f: 0.0 for f in FEATURES}]))
        return m
    except Exception:
        print("أدرّب النموذج من جديد (حوالي 20 ثانية)...")
        T.main()
        return joblib.load(path)


MODEL = load_or_train()
RISK = {"benign": "لا إجراء", "quota": "لا إجراء", "profile": "ينفّذه الوكيل لحاله",
        "congestion": "يوقف عند مدير الشبكة", "outage": "ينفّذه الوكيل لحاله", "device": "يتحوّل لموظف"}


def decide(readings):
    row = {f: (np.nan if readings.get(f) is None else float(readings[f])) for f in FEATURES}
    proba = MODEL.predict_proba(pd.DataFrame([row])[FEATURES])[0]
    i = int(proba.argmax()); c = CLASSES[i]; conf = float(proba[i])
    gated = (i in T.OP_FAULT) and conf < T.TAU
    return {"cause": T.AR[c], "confidence": round(conf, 4),
            "action": "مراجعة بشرية: الثقة دون العتبة" if gated else T.ACTION[c],
            "authority": "مراجعة بشرية" if gated else RISK[c], "tau": T.TAU,
            "probabilities": [{"cause": T.AR[k], "p": round(float(p), 4)} for k, p in zip(CLASSES, proba)]}


class H(BaseHTTPRequestHandler):
    def _send(self, body, ctype="application/json; charset=utf-8", code=200):
        data = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code); self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)

    def do_GET(self):
        if self.path in ("/", "/index.html"):
            self._send((HERE / "demo.html").read_bytes(), "text/html; charset=utf-8")
        elif self.path == "/cases":
            self._send((HERE / "eval_cases.json").read_bytes())
        elif self.path == "/metrics":
            self._send((HERE / "metrics.json").read_bytes())
        else:
            self._send({"error": "not found"}, code=404)

    def do_POST(self):
        if self.path != "/predict":
            return self._send({"error": "not found"}, code=404)
        n = int(self.headers.get("Content-Length", 0))
        try:
            self._send(decide(json.loads(self.rfile.read(n) or b"{}")))
        except Exception as e:
            self._send({"error": str(e)}, code=400)

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    print("قبلك — محرّك القرار شغّال على http://localhost:8000")
    HTTPServer(("127.0.0.1", 8000), H).serve_forever()
