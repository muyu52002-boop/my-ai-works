"""Run from a fresh extraction. Only build in a temporary directory."""
from pathlib import Path, PurePosixPath
import hashlib
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
GAME = Path("outputs") / "\u9010\u98ce.html"


def sha256(path):
    result = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            result.update(block)
    return result.hexdigest()


def main():
    manifest = (ROOT / "SHA256SUMS.txt").read_text(encoding="utf-8").splitlines()
    sources = []
    for entry in manifest:
        expected, name = entry.split("  ", 1)
        rel = PurePosixPath(name)
        path = (ROOT / rel).resolve()
        if ROOT not in path.parents or not path.is_file() or sha256(path) != expected:
            raise SystemExit("Missing or modified file: " + name)
        if rel.parent == PurePosixPath("work"):
            sources.append(path)
    print("Verified SHA-256 for", len(manifest), "files.", flush=True)
    with tempfile.TemporaryDirectory(prefix="windborne-") as folder:
        base = Path(folder)
        work = base / "work"
        work.mkdir()
        (base / "outputs").mkdir()
        for file in sources:
            shutil.copyfile(file, work / file.name)
        subprocess.run([sys.executable, "-X", "utf8", "build.py"], cwd=work, check=True, stdout=subprocess.PIPE)
        expected = (ROOT / GAME).read_bytes()
        actual = (base / GAME).read_bytes()
        if actual == expected:
            print("PASS | Rebuild is byte-identical to the packaged game.")
        elif actual.replace(b"\r\n", b"\n") == expected.replace(b"\r\n", b"\n"):
            print("PASS | Only platform line endings differ (LF vs CRLF).")
        else:
            raise SystemExit("FAIL | Rebuild differs from the packaged game.")


if __name__ == "__main__":
    main()
