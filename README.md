# Deprem ve Nüfus / Earthquakes and Population

An educational, bilingual (Turkish / English) map comparing observed seismicity and population across Türkiye's 81 provinces.
**Not an official risk assessment.** For official information see [AFAD](https://deprem.afad.gov.tr).

Live: https://tugrulz.github.io/earthquake/

## Data
| Data | Source | Year | Licence |
|---|---|---|---|
| Province population | TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi 2025 (via the Turkish Wikipedia table, rev. 38669283; validated against TÜİK's national total 86,092,168) | 31 Dec 2025 | Official statistics, with attribution |
| Earthquakes M≥5 | USGS ComCat, FDSN event API | 1900–2026 | US public domain |
| Province boundaries | geoBoundaries gbOpen TUR ADM1 (OpenStreetMap) | 2021 | CC BY-SA 2.0 / ODbL |

The hazard indicator is an observed-seismicity proxy (M≥5 epicentres within a province or 50 km of it, per 10,000 km², in quintile classes), not AFAD's 2018 PGA hazard map. See the Method tab on the site.

## Rebuild
```
python tools/fetch_sources.py
python tools/fetch_population.py
python tools/build.py      # needs shapely, pyproj and npx (mapshaper)
python -m http.server
```
