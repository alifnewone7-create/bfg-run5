# Source download endpoint (/source-download/source.zip) - validity + freshness
import io
import os
import zipfile
import uuid
import requests
import pytest

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')
URL = f"{BASE_URL}/source-download/source.zip"


def fetch_zip():
    r = requests.get(URL, timeout=120)
    assert r.status_code == 200, r.status_code
    assert 'zip' in r.headers.get('content-type', '')
    zf = zipfile.ZipFile(io.BytesIO(r.content))
    assert zf.testzip() is None
    return r, zf


def test_zip_valid_and_structure():
    r, zf = fetch_zip()
    names = zf.namelist()
    assert 'source.zip' in r.headers.get('content-disposition', '')
    for top in ('frontend/', 'backend/', 'download_backend/'):
        assert any(n.startswith(top) for n in names), top
    assert not any('node_modules' in n.split('/') for n in names)
    assert not any('.git' in n.split('/') for n in names)
    assert 'download_backend/server.py' in names
    print("entries", len(names), "bytes", len(r.content))


def test_freshness_add_then_remove():
    fname = f"TEST_freshness_{uuid.uuid4().hex[:8]}.txt"
    path = f"/app/download_backend/{fname}"
    marker = uuid.uuid4().hex
    try:
        with open(path, 'w') as f:
            f.write(marker)
        _, zf = fetch_zip()
        assert f"download_backend/{fname}" in zf.namelist()
        assert zf.read(f"download_backend/{fname}").decode() == marker
    finally:
        if os.path.exists(path):
            os.remove(path)
    _, zf2 = fetch_zip()
    assert f"download_backend/{fname}" not in zf2.namelist()
