"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapPickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

// Custom pin icon built from inline HTML so we don't depend on Leaflet's
// default marker images (which break under webpack/Next.js bundling).
const pinIcon = L.divIcon({
  className: "",
  html: `<div style="font-size:26px;line-height:26px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))">📍</div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

export default function MapPicker({ lat, lng, onChange }: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  // Keep the latest onChange without re-initialising the map.
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Initialise the map exactly once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, { attributionControl: false }).setView(
      [lat, lng],
      14
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(map);
    marker.on("dragend", () => {
      const p = marker.getLatLng();
      onChangeRef.current(p.lat, p.lng);
    });
    map.on("click", (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      onChangeRef.current(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    // The container is often sized after mount (inside a modal); recalc tiles.
    const t = setTimeout(() => map.invalidateSize(), 80);

    return () => {
      clearTimeout(t);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to lat/lng coming from outside (e.g. geolocation). Move the marker,
  // and only re-centre when the new point falls outside the current view so
  // ordinary map clicks don't yank the viewport around.
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    const next = L.latLng(lat, lng);
    marker.setLatLng(next);
    if (!map.getBounds().contains(next)) {
      map.setView(next, map.getZoom());
    }
  }, [lat, lng]);

  return (
    <div
      ref={containerRef}
      className="h-72 w-full rounded-xl overflow-hidden border border-[var(--border)]"
      style={{ zIndex: 0 }}
    />
  );
}
