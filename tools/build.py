"""Bake the site data from tools/raw/ into data/.

Run order:  python tools/fetch_sources.py
            python tools/fetch_population.py
            python tools/build.py          (needs shapely, pyproj, and npx for mapshaper)

Outputs
  data/provinces.topo.json  simplified province geometry (TopoJSON, object "il", id = plate code)
  data/provinces.json       per-province attributes (population, seismicity metrics, classes)
  data/quakes.json          USGS M>=6 events since 1900 in the study box
  data/meta.json            sources, parameters, generation date

Seismicity proxy (used because AFAD's 2018 hazard map could not be obtained as an
open, downloadable dataset): for each province, count USGS ComCat M>=5 epicentres
inside the province or within BUFFER_KM of its border, divided by the area of that
buffered region -> events per 10,000 km^2. Provinces are then put into five
quintile classes (1 = lowest observed density, 5 = highest).
"""
import datetime as dt
import json
import pathlib
import subprocess
import unicodedata

from pyproj import Transformer
from shapely.geometry import Point, shape
from shapely.ops import transform

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "tools" / "raw"
DATA = ROOT / "data"
BUFFER_KM = 50
MAPSHAPER = "mapshaper@0.6.119"

# Lambert azimuthal equal-area centred on Türkiye (metres): areas and buffers in true km.
to_laea = Transformer.from_crs("EPSG:4326", "+proj=laea +lat_0=39 +lon_0=35 +units=m",
                               always_xy=True).transform


# Common names of well-known events (keyed by USGS ComCat event id).
NAMES = {
    "iscgem16958205": ("1912 Mürefte–Şarköy depremi", "1912 Mürefte–Şarköy earthquake"),
    "iscgem902291": ("1939 Erzincan depremi", "1939 Erzincan earthquake"),
    "iscgem900102": ("1943 Tosya–Ladik depremi", "1943 Tosya–Ladik earthquake"),
    "iscgem899277": ("1944 Bolu–Gerede depremi", "1944 Bolu–Gerede earthquake"),
    "iscgem891561": ("1953 Yenice–Gönen depremi", "1953 Yenice–Gönen earthquake"),
    "iscgem844692": ("1966 Varto depremi", "1966 Varto earthquake"),
    "iscgem833573": ("1967 Mudurnu depremi", "1967 Mudurnu earthquake"),
    "iscgem798506": ("1970 Gediz depremi", "1970 Gediz earthquake"),
    "usp0000kf0": ("1976 Çaldıran depremi", "1976 Çaldıran earthquake"),
    "usp0009d4z": ("17 Ağustos 1999 Gölcük (Marmara) depremi", "17 August 1999 Gölcük (İzmit) earthquake"),
    "usp0009hev": ("12 Kasım 1999 Düzce depremi", "12 November 1999 Düzce earthquake"),
    "usp000j9rr": ("2011 Van depremi", "2011 Van earthquake"),
    "us60007ewc": ("2020 Elazığ (Sivrice) depremi", "2020 Elazığ (Sivrice) earthquake"),
    "us7000c7y0": ("2020 Sisam (Samos) depremi", "2020 Samos (Aegean Sea) earthquake"),
    "us6000jllz": ("6 Şubat 2023 Kahramanmaraş (Pazarcık) depremi", "6 February 2023 Kahramanmaraş (Pazarcık) earthquake"),
    "us6000jlqa": ("6 Şubat 2023 Kahramanmaraş (Elbistan) depremi", "6 February 2023 Kahramanmaraş (Elbistan) earthquake"),
    "us6000jqcn": ("20 Şubat 2023 Hatay depremi", "20 February 2023 Hatay earthquake"),
}


def norm(name):
    """Turkish-aware key: İ/ı/I -> i, drop diacritics (â, ç, ğ, ö, ş, ü)."""
    s = name.replace("İ", "i").replace("I", "i").replace("ı", "i").lower()
    s = unicodedata.normalize("NFKD", s)
    return "".join(c for c in s if not unicodedata.combining(c)).strip()


def classes(values, k):
    """Quantile classes 1..k; equal values always share a class."""
    srt = sorted(values)
    n = len(srt)
    breaks = [srt[int(round(i * n / k)) - 1] for i in range(1, k)]
    return [1 + sum(v > b for b in breaks) for v in values], breaks


def main():
    DATA.mkdir(exist_ok=True)
    gj = json.loads((RAW / "tur_adm1.geojson").read_text(encoding="utf-8"))
    pop = json.loads((RAW / "population_2025.json").read_text(encoding="utf-8"))
    pop_by_key = {norm(k): (k, v) for k, v in pop.items()}
    quakes = json.loads((RAW / "usgs_m5.geojson").read_text(encoding="utf-8"))["features"]

    provs = []
    for f in gj["features"]:
        p = f["properties"]
        code = int(p["shapeISO"].split("-")[1])
        key = norm(p["shapeName"])
        assert key in pop_by_key, f"no population match for {p['shapeName']}"
        tr_name, pv = pop_by_key[key]
        geom = shape(f["geometry"])
        g = transform(to_laea, geom)
        buf = g.buffer(BUFFER_KM * 1000)
        rp = geom.representative_point()
        provs.append(dict(code=code, name=tr_name, geom=g, buf=buf,
                          area_km2=g.area / 1e6, buf_km2=buf.area / 1e6,
                          label=[round(rp.x, 3), round(rp.y, 3)], **pv))
    assert len(provs) == 81 and len({p["code"] for p in provs}) == 81
    assert {p["name"] for p in provs} == set(pop), "province name sets differ"

    events = []
    for q in quakes:
        lon, lat = q["geometry"]["coordinates"][:2]
        depth = q["geometry"]["coordinates"][2]
        pr = q["properties"]
        pt = Point(to_laea(lon, lat))
        near = [p["code"] for p in provs if p["buf"].contains(pt)]
        inside = next((p["code"] for p in provs if p["geom"].contains(pt)), None)
        # (fromtimestamp fails for pre-1970 times on Windows)
        t = dt.datetime(1970, 1, 1) + dt.timedelta(milliseconds=pr["time"])  # UTC
        events.append(dict(id=q["id"], lon=round(lon, 3), lat=round(lat, 3),
                           depth=None if depth is None else round(depth, 1),
                           mag=round(pr["mag"], 1), magType=pr["magType"],
                           date=t.strftime("%Y-%m-%d"), year=t.year,
                           place=pr["place"], url=pr["url"], inside=inside, near=near))

    for p in provs:
        mine = [e for e in events if p["code"] in e["near"]]
        p["n5"] = len(mine)
        p["n6"] = sum(e["mag"] >= 6 for e in mine)
        p["n7"] = sum(e["mag"] >= 7 for e in mine)
        p["n5_inside"] = sum(e["inside"] == p["code"] for e in mine)
        top = max(mine, key=lambda e: e["mag"], default=None)
        p["max_mag"] = top["mag"] if top else None
        p["max_mag_date"] = top["date"] if top else None
        p["density"] = round(p["n5"] / p["buf_km2"] * 1e4, 3)

    hz, hz_breaks = classes([p["density"] for p in provs], 5)
    h3, h3_breaks = classes([p["density"] for p in provs], 3)
    p3, p3_breaks = classes([p["pop2025"] for p in provs], 3)
    out = []
    for p, a, b, c in zip(provs, hz, h3, p3):
        out.append(dict(code=p["code"], name=p["name"], pop2025=p["pop2025"], pop2024=p["pop2024"],
                        area_km2=round(p["area_km2"]), density_pop=round(p["pop2025"] / p["area_km2"], 1),
                        n5=p["n5"], n6=p["n6"], n7=p["n7"], n5_inside=p["n5_inside"],
                        max_mag=p["max_mag"], max_mag_date=p["max_mag_date"],
                        seis_density=p["density"], hazard_class=a,
                        exposure=p["pop2025"] * a, bi_h=b, bi_p=c, label=p["label"]))
    out.sort(key=lambda d: d["code"])
    (DATA / "provinces.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")),
                                         encoding="utf-8")

    # M>=6 events whose epicentre is inside a province or within BUFFER_KM of one.
    big = []
    for e in events:
        if e["mag"] < 6.0 or not e["near"]:
            continue
        d = dict((k, e[k]) for k in ("id", "lon", "lat", "depth", "mag", "magType", "date",
                                     "year", "url", "inside", "near"))
        # ComCat 'place' strings sometimes carry '?' for Turkish letters; drop those.
        d["place"] = None if "?" in e["place"] else e["place"]
        if e["id"] in NAMES:
            d["name_tr"], d["name_en"] = NAMES[e["id"]]
        big.append(d)
    assert all(k in {e["id"] for e in big} for k in NAMES), "a named event is missing"
    (DATA / "quakes.json").write_text(json.dumps(big, ensure_ascii=False, separators=(",", ":")),
                                      encoding="utf-8")

    # Geometry: keep only the plate code, simplify with topology preserved.
    slim = {"type": "FeatureCollection", "features": [
        {"type": "Feature", "properties": {"code": int(f["properties"]["shapeISO"].split("-")[1])},
         "geometry": f["geometry"]} for f in gj["features"]]}
    tmp = RAW / "slim.geojson"
    tmp.write_text(json.dumps(slim), encoding="utf-8")
    subprocess.run(["npx", "-y", MAPSHAPER, str(tmp), "name=il", "-simplify", "8%", "keep-shapes",
                    "-o", str(DATA / "provinces.topo.json"), "format=topojson", "id-field=code",
                    "quantization=1e5", "force"], check=True, shell=True)

    meta = dict(
        generated=dt.date.today().isoformat(), buffer_km=BUFFER_KM,
        n_events_m5=len(events), n_events_m6=len(big),
        hazard_breaks=hz_breaks, bi_hazard_breaks=h3_breaks, bi_pop_breaks=p3_breaks,
        total_pop=sum(p["pop2025"] for p in out),
        usgs_box=[25.0, 34.5, 45.5, 43.0], usgs_period=["1900-01-01", "2026-11-23"])
    (DATA / "meta.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    print(json.dumps(meta, indent=1))


if __name__ == "__main__":
    main()
