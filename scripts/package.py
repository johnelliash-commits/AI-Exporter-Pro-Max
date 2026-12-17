"""Validate AI Exporter Pro Max and create a repeatable, installable ZIP."""
import hashlib
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
src = root / "extension"
manifest = json.loads((src / "manifest.json").read_text())
if manifest["manifest_version"] != 3:
    raise ValueError("Unexpected manifest version")
for name in [manifest["action"]["default_popup"], *manifest["content_scripts"][0]["js"]]:
    if not (src / name).is_file():
        raise FileNotFoundError(name)
for line in (root / "vendor.sha256").read_text().splitlines():
    expected, name = line.split()
    if hashlib.sha256((root / name).read_bytes()).hexdigest() != expected:
        raise ValueError(f"Vendor checksum mismatch for {name}")
for js in src.glob("*.js"):
    subprocess.run(["node", "--check", str(js)], check=True)
out = root / "dist" / f'AI-Exporter-Pro-Max-{manifest["version"]}.zip'
out.parent.mkdir(exist_ok=True)
with ZipFile(out, "w") as archive:
    for file in sorted(src.rglob("*")):
        if file.is_file() and not file.name.startswith("."):
            entry = ZipInfo(file.relative_to(src).as_posix())
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, file.read_bytes(), compress_type=ZIP_DEFLATED)
print(out.name, hashlib.sha256(out.read_bytes()).hexdigest())
