"""Ambil data gempa dari USGS Earthquake API lalu simpan sebagai data/gempa.json.

Jalankan:  python ambil_data.py
"""
import json
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = "https://earthquake.usgs.gov/fdsnws/event/1/query"
PARAMETER = {
    "format": "geojson",
    "starttime": "2021-01-01",
    "endtime": "2026-01-01",   # tidak termasuk, jadi data sampai 31 Des 2025
    "minmagnitude": 5,
    "minlatitude": -11.5,
    "maxlatitude": 6.5,
    "minlongitude": 94.5,
    "maxlongitude": 141.5,
    "eventtype": "earthquake",
    "orderby": "time-asc",
}

# Kotak koordinat di atas ikut mencakup negara tetangga, jadi hanya gempa yang
# berlabel Indonesia atau berada di laut pedalaman Indonesia yang dipakai.
LABEL_INDONESIA = ("Indonesia", "Banda Sea", "Molucca Sea", "Flores Sea",
                   "Savu Sea", "Arafura Sea")


def tentukan_wilayah(lat, lon):
    """Kelompokkan episentrum ke wilayah kepulauan (perkiraan dari koordinat)."""
    if lon >= 132:
        return "Papua"
    if (lat < -7.5 and 114.4 <= lon < 125.3) or (lat < -5 and 114.6 <= lon < 118.5):
        return "Bali & Nusa Tenggara"
    if lon >= 125.3 or (lat < -5 and lon >= 123):
        return "Maluku"
    if lon >= 118.5:
        return "Sulawesi"
    if lon < 104.5 or (lon < 106 and lat > -6.3):
        return "Sumatra"
    if lat < -5:
        return "Jawa"
    return "Kalimantan"


def main():
    url = API + "?" + urllib.parse.urlencode(PARAMETER)
    with urllib.request.urlopen(url, timeout=60) as respons:
        fitur = json.load(respons)["features"]

    baris = []
    for f in fitur:
        tempat = f["properties"]["place"] or ""
        if not any(label in tempat for label in LABEL_INDONESIA):
            continue
        lon, lat, kedalaman = f["geometry"]["coordinates"]
        waktu = datetime.fromtimestamp(f["properties"]["time"] / 1000, timezone.utc)
        baris.append({
            "waktu": waktu.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "lat": round(lat, 3),
            "lon": round(lon, 3),
            "kedalaman": round(kedalaman, 1),
            "mag": round(f["properties"]["mag"], 1),
            "wilayah": tentukan_wilayah(lat, lon),
            "tempat": tempat,
        })

    tujuan = Path(__file__).parent / "data" / "gempa.json"
    tujuan.parent.mkdir(exist_ok=True)
    isi = ",\n".join(json.dumps(b, ensure_ascii=False) for b in baris)
    tujuan.write_text("[\n" + isi + "\n]\n", encoding="utf-8")
    print(f"{len(baris)} gempa disimpan ke data/gempa.json (dari {len(fitur)} dalam kotak koordinat)")


if __name__ == "__main__":
    main()
