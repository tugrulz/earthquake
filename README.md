# Deprem ve Nüfus / Earthquakes and Population

An educational, bilingual (Turkish / English) map comparing earthquake hazard (AFAD) and population across Türkiye's 81 provinces.
**Not an official risk assessment.** For official information see [AFAD](https://deprem.afad.gov.tr).

Live: https://tugrulz.github.io/earthquake/

## Data
| Data | Source | Year | Licence |
|---|---|---|---|
| Province population | TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi 2025 (via the Turkish Wikipedia table, rev. 38669283; validated against TÜİK's national total 86,092,168) | 31 Dec 2025 | Official statistics, with attribution |
| Earthquakes M≥5 | USGS ComCat, FDSN event API | 1900–2026 | US public domain |
| Province boundaries | geoBoundaries gbOpen TUR ADM1 (OpenStreetMap) | 2021 | CC BY-SA 2.0 / ODbL |

Hazard is the province-average PGA (10% in 50 years) from AFAD's 2018 Türkiye Earthquake Hazard Map parameter file (tdth.afad.gov.tr), in absolute classes (<0.1, 0.1–0.2, 0.2–0.3, 0.3–0.4, ≥0.4 g). Observed USGS seismicity is kept as a secondary metric. See the Method tab on the site.

## Rebuild
```
python tools/fetch_sources.py
python tools/fetch_population.py
python tools/build.py      # needs shapely, pyproj and npx (mapshaper)
python -m http.server
```
