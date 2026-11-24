"""Fetch 2025 province populations (TÜİK ADNKS 2025, published 9 Feb 2026).

TÜİK's data portal does not offer an anonymous machine-readable download, so the
figures are read from the Turkish Wikipedia table "Nüfusuna göre Türkiye'nin
illeri", which transcribes the TÜİK ADNKS 2025 release
(https://veriportali.tuik.gov.tr/tr/press/53899). A fixed revision is used so the
result is reproducible, and the numbers are validated against figures stated in
TÜİK's release (national total and selected provinces).

Output: tools/raw/population_2025.json  {province_name: {"pop2025": int, "pop2024": int}}
"""
import json
import pathlib
import re
import urllib.request

REVID = 38669283  # revision of 2026-11-22
URL = ("https://tr.wikipedia.org/w/api.php?action=parse&oldid=%d"
       "&prop=wikitext&format=json&formatversion=2" % REVID)

# Figures reported in TÜİK's ADNKS 2025 press release (and widely quoted).
CHECKS = {
    "TOTAL": 86_092_168,
    "İstanbul": 15_754_053,
    "Bayburt": 82_836,
    "Tunceli": 85_083,
    "Ardahan": 90_392,
}

OUT = pathlib.Path(__file__).parent / "raw" / "population_2025.json"


def num(s):
    s = s.strip()
    return int(s.replace(".", "")) if re.fullmatch(r"[\d.]+", s) else None


def main():
    req = urllib.request.Request(URL, headers={"User-Agent": "deprem-nufus-edu-viz/1.0"})
    wikitext = json.load(urllib.request.urlopen(req, timeout=60))["parse"]["wikitext"]
    table = wikitext[wikitext.index("== İller listesi"):]
    table = table[: table.index("|}")]
    out = {}
    for row in table.split("\n|-")[1:]:
        m = re.search(r"\[\[(?:[^\]|]+\|)?([^\]]+)\]\]", row)
        if not m:
            continue
        name = m.group(1).strip()
        if not row.lstrip().startswith("|"):
            continue  # header / total rows use "!"
        # one cell per line: rank, name, 12 year columns (1927 ... 2024, 2025), change, region
        cells = [ln[1:].split("|")[-1].strip() for ln in row.strip().split("\n") if ln.startswith("|")]
        pop2024, pop2025 = num(cells[12]), num(cells[13])
        if pop2025 is None:
            continue  # former provinces listed for history (e.g. Doğubayazıt)
        out[name] = {"pop2025": pop2025, "pop2024": pop2024}
    assert len(out) == 81, f"expected 81 provinces, got {len(out)}"
    total = sum(v["pop2025"] for v in out.values())
    assert total == CHECKS["TOTAL"], f"total {total} != {CHECKS['TOTAL']}"
    for k, v in CHECKS.items():
        if k != "TOTAL":
            assert out[k]["pop2025"] == v, (k, out[k], v)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK: 81 provinces, total {total:,}")


if __name__ == "__main__":
    main()
