"""Small geometry helpers for farm polygons (GeoJSON, lon/lat order)."""

from __future__ import annotations

import math

EARTH_R = 6_371_008.8  # metres


def _ring(geometry: dict) -> list[list[float]]:
    if geometry.get("type") != "Polygon" or not geometry.get("coordinates"):
        raise ValueError("farm must be a GeoJSON Polygon")
    ring = geometry["coordinates"][0]
    if len(ring) < 4:
        raise ValueError("polygon needs at least 3 corners")
    return ring


def area_m2(geometry: dict) -> float:
    """Polygon area on the sphere (good to <0.5% for farm-sized shapes)."""
    ring = _ring(geometry)
    total = 0.0
    for (lon1, lat1), (lon2, lat2) in zip(ring, ring[1:]):
        total += math.radians(lon2 - lon1) * (
            2 + math.sin(math.radians(lat1)) + math.sin(math.radians(lat2))
        )
    return abs(total) * EARTH_R**2 / 2


def centroid(geometry: dict) -> tuple[float, float]:
    """Simple vertex mean, returned as (lat, lon). Fine for weather lookup."""
    pts = _ring(geometry)[:-1]
    lon = sum(p[0] for p in pts) / len(pts)
    lat = sum(p[1] for p in pts) / len(pts)
    return lat, lon
