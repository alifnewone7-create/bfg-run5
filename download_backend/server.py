import os
import tempfile
import zipfile
from pathlib import Path

from fastapi import FastAPI, BackgroundTasks
from fastapi.responses import FileResponse

ROOT = Path(os.environ.get("SOURCE_ROOT", "/app"))
SKIP_DIRS = {"node_modules", ".git", "__pycache__", "build", ".cache", ".ruff_cache"}

app = FastAPI()


def build_zip() -> str:
    fd, path = tempfile.mkstemp(suffix=".zip")
    os.close(fd)
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as zf:
        for dirpath, dirnames, filenames in os.walk(ROOT):
            dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
            for name in filenames:
                full = Path(dirpath) / name
                if name.endswith(".zip"):
                    continue
                zf.write(full, full.relative_to(ROOT))
    return path


@app.get("/source-download/source.zip")
def download(background: BackgroundTasks):
    path = build_zip()
    background.add_task(os.remove, path)
    return FileResponse(path, filename="source.zip", media_type="application/zip")
