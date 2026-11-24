"""Download raw inputs into tools/raw/.

1. Province boundaries: geoBoundaries gbOpen TUR ADM1 (commit 9469f09; source:
   OpenStreetMap, licence CC BY-SA 2.0 per geoBoundaries metadata / ODbL per OSM).
2. Earthquakes: USGS ComCat via the FDSN event web service, M>=5.0 since
   1900-01-01, in a box around Türkiye (lat 34.5-43.0, lon 25.0-45.5).
"""
import json
import pathlib
import urllib.parse
import urllib.request

RAW = pathlib.Path(__file__).parent / "raw"
UA = {"User-Agent": "deprem-nufus-edu-viz/1.0"}

BOUNDARIES = ("https://github.com/wmgeolab/geoBoundaries/raw/9469f09/releaseData/"
              "gbOpen/TUR/ADM1/geoBoundaries-TUR-ADM1_simplified.geojson")
BBOX = dict(minlatitude=34.5, maxlatitude=43.0, minlongitude=25.0, maxlongitude=45.5)
USGS = "https://earthquake.usgs.gov/fdsnws/event/1/query?" + urllib.parse.urlencode(dict(
    format="geojson", starttime="1900-01-01", endtime="2026-11-23",
    minmagnitude=5.0, orderby="time-asc", limit=20000, **BBOX))


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180) as r:
        return r.read()


def main():
    RAW.mkdir(exist_ok=True)
    (RAW / "tur_adm1.geojson").write_bytes(get(BOUNDARIES))
    gj = json.loads(get(USGS))
    (RAW / "usgs_m5.geojson").write_text(json.dumps(gj), encoding="utf-8")
    print("boundaries + %d USGS events" % len(gj["features"]))


if __name__ == "__main__":
    main()
