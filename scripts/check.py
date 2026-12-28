"""Check the unpacked extension and optionally build a reproducible release ZIP."""

import argparse
import hashlib
import json
import re
import struct
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "extension"
SCRIPTS = ["settings.js", "reading-position.js", "fold-images.js", "answer-catalog.js", "reading.js"]
STYLES = ["reading.css", "github-theme.css", "answer-catalog.css"]
SITES = {"https://zhihu.com/*", "https://www.zhihu.com/*", "https://zhuanlan.zhihu.com/*"}


def icons(*sizes):
    return {str(size): f"icons/sudu-{size}.png" for size in sizes}


APP_ICONS = icons(16, 32, 48, 128)
ACTION_ICONS = icons(16, 24, 32, 48)
# Never archive the working directory, which may contain private local files.
FILES = {
    "manifest.json", "popup.html", "popup.js", "popup.css", "icons/sudu.svg",
    *SCRIPTS, *STYLES, *APP_ICONS.values(), *ACTION_ICONS.values(),
}


def require(condition, message):
    if not condition:
        raise SystemExit(f"Check failed: {message}")


class PopupCheck(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ("src", "href"):
                require(value in FILES, f"unexpected {key} in popup.html")


def check():
    require(not SOURCE.is_symlink() and not (SOURCE / "icons").is_symlink(), "linked source directory")
    files = {}
    for name in sorted(FILES):
        path = SOURCE / name
        require(path.is_file() and not path.is_symlink(), f"missing or linked file: {name}")
        files[name] = path.read_bytes()

    manifest = json.loads(files["manifest.json"])
    version = manifest["version"]
    require(re.fullmatch(r"[0-9]+(?:\.[0-9]+){0,3}", version), "invalid version")
    require(manifest["manifest_version"] == 3, "expected Manifest V3")
    require(manifest["permissions"] == ["storage"], "unexpected permissions")
    for key in ("host_permissions", "optional_permissions", "optional_host_permissions"):
        require(not manifest.get(key), f"unexpected {key}")
    require(len(manifest["content_scripts"]) == 1, "expected one content script group")
    group = manifest["content_scripts"][0]
    require(group.get("run_at") == "document_start", "expected injection at document_start")
    require(set(group["matches"]) == SITES, "unexpected site access")
    require(group["js"] == SCRIPTS and group["css"] == STYLES, "check content files and order")
    require(manifest["action"]["default_popup"] == manifest["options_ui"]["page"] == "popup.html",
            "check popup paths")
    PopupCheck().feed(files["popup.html"].decode("utf-8"))

    require(manifest["icons"] == APP_ICONS, "check extension icon paths")
    require(manifest["action"]["default_icon"] == ACTION_ICONS, "check toolbar icon paths")
    for size, name in (APP_ICONS | ACTION_ICONS).items():
        data = files[name]
        require(data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR") and len(data) >= 24, name)
        require(struct.unpack(">II", data[16:24]) == (int(size), int(size)), f"wrong size: {name}")

    for name, data in files.items():
        if name.endswith(".js"):
            result = subprocess.run(["node", "--check", "-"], input=data)
            require(result.returncode == 0, f"syntax error in {name}")
    print(f"Sudu Reader {version}: checked {len(files)} files.")
    return version, files


def package(version, files):
    license_file = ROOT / "LICENSE"
    require(license_file.is_file() and not license_file.is_symlink(), "missing or linked license")
    files = {**files, "LICENSE": license_file.read_bytes()}
    path = ROOT / "dist" / f"sudu-reader-{version}.zip"
    path.parent.mkdir(exist_ok=True)
    with ZipFile(path, "w") as archive:
        for name in sorted(files):
            # ZipInfo defaults to a fixed 1980 timestamp. Normalize OS and mode too.
            entry = ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, files[name], compress_type=ZIP_DEFLATED, compresslevel=9)
    print(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package", action="store_true", help="also create the ZIP in dist/")
    args = parser.parse_args()
    version, files = check()
    if args.package:
        package(version, files)
