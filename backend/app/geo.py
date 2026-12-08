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


def _cross(o, a, b) -> float:
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def _segments_cross(p1, p2, p3, p4) -> bool:
    d1, d2 = _cross(p3, p4, p1), _cross(p3, p4, p2)
    d3, d4 = _cross(p1, p2, p3), _cross(p1, p2, p4)
    return d1 * d2 < 0 and d3 * d4 < 0


def check_simple(geometry: dict) -> None:
    """Reject outlines whose edges cross (a bow-tie / hourglass), because the
    area of such a shape is meaningless. The app re-orders corners before
    sending, so this only guards direct API use."""
    pts = _ring(geometry)[:-1]
    n = len(pts)
    for i in range(n):
        a1, a2 = pts[i], pts[(i + 1) % n]
        for j in range(i + 2, n):
            if i == 0 and j == n - 1:
                continue  # these two edges share the first corner
            if _segments_cross(a1, a2, pts[j], pts[(j + 1) % n]):
                raise ValueError("the outline crosses itself; tap the corners in order around the farm")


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
