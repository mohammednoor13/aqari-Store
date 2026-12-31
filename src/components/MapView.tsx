import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { PropertyItem, parseLocation } from "../lib/supabase";

interface MapViewProps {
  properties: PropertyItem[];
  onSelectProperty?: (property: PropertyItem) => void;
}

const IRAQ_CENTER: [number, number] = [33.3152, 44.3661];
const IRAQ_ZOOM = 6;

export const MapView: React.FC<MapViewProps> = ({
  properties,
  onSelectProperty,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current).setView(IRAQ_CENTER, IRAQ_ZOOM);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    properties.forEach((item) => {
      let lat = item.lat;
      let lng = item.lng;

      if (lat === null || lng === null) {
        const parsed = parseLocation(item.location);
        if (parsed) {
          lat = parsed.lat;
          lng = parsed.lng;
        }
      }

      if (lat === null || lng === null || isNaN(lat) || isNaN(lng)) return;

      const priceLabel =
        item.price !== null && item.price !== undefined
          ? `${item.price.toLocaleString()} ${
              item.currency === "USD" ? "$" : "د.ع"
            }`
          : "السعر حسب الاتفاق";

      const listingLabel = item.listing_type === "rent" ? "للإيجار" : "للبيع";

      const marker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: "#0369a1",
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9,
      });

      marker.bindPopup(`
        <div dir="rtl" style="text-align:right; font-family:inherit; min-width:150px;">
          <div style="font-weight:700; font-size:13px; margin-bottom:4px;">${item.title}</div>
          <div style="font-size:11px; color:#475569; margin-bottom:4px;">
            ${listingLabel} • ${item.governorate ?? "العراق"}
          </div>
          <div style="font-weight:700; font-size:12px; color:#0369a1;">${priceLabel}</div>
        </div>
      `);

      marker.on("click", () => {
        if (onSelectProperty) {
          onSelectProperty(item);
        }
      });

      marker.addTo(markersLayer);
    });
  }, [properties, onSelectProperty]);

  return (
    <div
      dir="rtl"
      className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a]"
    >
      <div className="border-b border-slate-100 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            خريطة العقارات
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            تصفح العقارات المتوفرة حسب الموقع في العراق
          </p>
        </div>
        <span className="rounded-lg bg-[#e0f2fe] dark:bg-[#0c4a6e] px-2.5 py-1 text-[11px] font-semibold text-[#0369a1] dark:text-[#38bdf8]">
          {properties.length} عقار
        </span>
      </div>
      <div ref={mapContainerRef} className="h-[460px] w-full z-0" />
    </div>
  );
};
