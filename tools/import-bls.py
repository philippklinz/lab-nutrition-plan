"""Convert the two BLS 4.0 workbooks to local, file:// compatible data scripts."""
import argparse
import base64
import gzip
import hashlib
import json
from pathlib import Path

from openpyxl import load_workbook

OUTPUT = Path(__file__).resolve().parents[1] / "data" / "bls"
FILES = {
    "BLS_4_0_Daten_2025_DE.xlsx": "524bbefe25b691f5cb3de7a9f3e27fa2967aebfeabf217d99414ba7806e78c60",
    "BLS_4_0_Components_DE_EN.xlsx": "359aefcd2086f45e62ff3dbd0c8536306e594a5806ac325d8bf86f484561bdf4",
}
BLOCKS = ("BCDE", "FGH", "KMNP", "QRST", "UVW", "X", "Y")
SYMBOLS = (None, "-", "TR", "<LOD", "<LOQ", "<LOD or <LOQ")
NOTICE = """// Max Rubner-Institut (2025), Bundeslebensmittelschlüssel 4.0, Karlsruhe.
// https://doi.org/10.25826/Data20251217-134202-0 · https://creativecommons.org/licenses/by/4.0/
// Repacked as gzip/base64 JSON by tools/import-bls.py. See README.md.
"""


def sheet(directory, name):
    path = directory / name
    if hashlib.sha256(path.read_bytes()).hexdigest() != FILES[name]:
        raise ValueError(f"Unexpected workbook {name}. Review the release before updating the checksum.")
    book = load_workbook(path, read_only=True, data_only=True)
    try:
        yield from book.active.values
    finally:
        book.close()


def read_source(directory):
    data, definitions = (sheet(directory, name) for name in FILES)
    headings = next(data)
    next(definitions)
    components = []
    for index, code, de, en, unit, group_de, group_en, *_ in definitions:
        if index is None:
            continue
        column = index * 3
        header, origin, reference = headings[column:column + 3]
        if (index != len(components) + 1 or header.split()[0] != code
                or not header.endswith(f"[{unit}/100g]") or origin != code + " Datenherkunft"
                or reference != code + " Referenz"):
            raise ValueError(f"Unexpected columns for {code}")
        components.append(dict(code=code, de=de.strip(), en=en.strip(), unit=unit,
                               group=[group_de.split(";")[0], group_en.split(";")[0]]))
    if len(components) != 138 or headings[-1] != "Hinweis":
        raise ValueError("Unexpected BLS schema")

    foods, sources = {}, {}
    for code, de, en, *cells in data:
        if code in foods or code[0] not in "".join(BLOCKS) or len(cells) != 415:
            raise ValueError(f"Unexpected food row {code}")
        note = cells.pop()
        values, provenance = [], []
        for value, origin, reference in zip(cells[::3], cells[1::3], cells[2::3]):
            if not isinstance(value, (int, float)) and value not in SYMBOLS:
                raise ValueError(f"Unknown value {code} {value}")
            values.append(value)
            provenance.append(sources.setdefault((origin, reference), len(sources)))
        foods[code] = [code, de, en, note, values, provenance]
    if len(foods) != 7140:
        raise ValueError("Unexpected food count")
    return dict(components=components, sources=list(sources)), foods


def pack(payload):
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    compressed = gzip.compress(raw.encode(), compresslevel=9, mtime=0)
    return base64.b64encode(compressed).decode("ascii")


def build(directory, check):
    metadata, foods = read_source(directory)
    scripts = {"catalog": 'globalThis.BLS4 = { catalog: "' + pack(metadata) + '", blocks: [] };'}
    for block in BLOCKS:
        rows = [foods[key] for key in sorted(foods) if key[0] in block]
        scripts[block.lower()] = 'BLS4.blocks.push("' + pack(rows) + '");'
    if not check:
        OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, script in scripts.items():
        path = OUTPUT / (name + ".js")
        content = (NOTICE + script + "\n").encode()
        if check:
            if path.read_bytes() != content:
                raise ValueError(f"Outdated data in {path}")
        else:
            path.write_bytes(content)
    print(f"{len(foods)} foods, {len(metadata['components'])} components, "
          f"{len(metadata['sources'])} origin/reference pairs")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="directory with the original BLS 4.0 workbooks")
    parser.add_argument("--check", action="store_true", help="compare without writing")
    options = parser.parse_args()
    build(options.directory, options.check)
