#!/usr/bin/env python3
"""Same-origin static server and small Blender job bridge for the lab."""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
BLENDER_SCRIPT = ROOT / "scripts" / "blender_fuse.py"
# Keep the browser-optimised Draco files for Three.js, but feed Blender the
# original Meshy exports. Debian's Blender build intentionally ships without
# the optional Draco decoder, while these originals import losslessly.
MODEL_DIR = ROOT / "artifacts" / "sculpture" / "models-meshy"
BLENDER_MODEL_DIR = ROOT / "artifacts" / "sculpture" / "models-blender"
OUTPUT_DIR = DIST / "assets" / "generated" / "blender"
MODEL_ID = re.compile(r"^S-0(?:[0-4][0-9]|50)$")


def blender_command(arguments: list[str], timeout: int) -> dict:
    process = subprocess.run(
        ["blender", "-b", "--factory-startup", "--python", str(BLENDER_SCRIPT), "--", *arguments],
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        timeout=timeout,
        check=False,
    )
    payload = None
    for line in process.stdout.splitlines():
        if line.startswith("BLENDER_BRIDGE_JSON:"):
            payload = json.loads(line.split(":", 1)[1])
    if process.returncode or not payload or not payload.get("ok"):
        tail = "\n".join(process.stdout.splitlines()[-24:])
        message = (payload or {}).get("error") or tail or f"Blender exited {process.returncode}"
        raise RuntimeError(message)
    return payload


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def send_json(self, payload: dict, status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path == "/api/blender/health":
            try:
                self.send_json(blender_command(["--health"], timeout=45))
            except Exception as error:
                self.send_json({"ok": False, "error": str(error)}, HTTPStatus.SERVICE_UNAVAILABLE)
            return
        super().do_GET()

    def do_POST(self) -> None:
        if self.path != "/api/blender/fuse":
            self.send_json({"ok": False, "error": "Not found"}, HTTPStatus.NOT_FOUND)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 32_768:
                raise ValueError("Invalid request body")
            request = json.loads(self.rfile.read(length))
            models = request.get("models", [])
            if not isinstance(models, list) or not 2 <= len(models) <= 12:
                raise ValueError("Select between 2 and 12 sculpture models")
            if any(not isinstance(item, str) or not MODEL_ID.fullmatch(item) for item in models):
                raise ValueError("Invalid sculpture model id")
            inputs = [(BLENDER_MODEL_DIR / f"{item}.glb") if (BLENDER_MODEL_DIR / f"{item}.glb").is_file() else (MODEL_DIR / f"{item}.glb") for item in models]
            if any(not path.is_file() for path in inputs):
                raise FileNotFoundError("One or more source GLBs are missing")

            twist = max(0.0, min(1.0, float(request.get("twist", 0.58))))
            bend = max(0.0, min(1.0, float(request.get("bend", 0.42))))
            palette = request.get("palette", ["#f0d7bf", "#d88968", "#e3bb57", "#6d9caa", "#52689b", "#df88a7"])
            if not isinstance(palette, list) or not 3 <= len(palette) <= 8 or any(not isinstance(color, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", color) for color in palette):
                raise ValueError("Palette must contain 3–8 hexadecimal colours")
            signature = json.dumps({"models": models, "twist": twist, "bend": bend, "palette": palette, "pipeline": 3}, sort_keys=True)
            job_id = hashlib.sha256(signature.encode()).hexdigest()[:12]
            output = OUTPUT_DIR / f"fusion-{job_id}.glb"
            if not output.is_file():
                arguments = ["--inputs", *map(str, inputs), "--output", str(output), "--twist", str(twist), "--bend", str(bend), "--palette", *palette]
                result = blender_command(arguments, timeout=600)
            else:
                result = {"ok": True, "engine": "Blender", "cached": True, "bytes": output.stat().st_size}
            result.update({"url": f"assets/generated/blender/{output.name}", "jobId": job_id, "models": models})
            self.send_json(result)
        except (ValueError, json.JSONDecodeError) as error:
            self.send_json({"ok": False, "error": str(error)}, HTTPStatus.BAD_REQUEST)
        except subprocess.TimeoutExpired:
            self.send_json({"ok": False, "error": "Blender fusion timed out"}, HTTPStatus.GATEWAY_TIMEOUT)
        except Exception as error:
            self.send_json({"ok": False, "error": str(error)}, HTTPStatus.INTERNAL_SERVER_ERROR)


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    print(f"Blender bridge serving {DIST} on http://0.0.0.0:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
