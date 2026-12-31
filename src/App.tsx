import React, { useEffect, useState } from "react";
import { supabase, PropertyItem } from "./lib/supabase";
import { HomeFeed } from "./components/HomeFeed";
import { MapView } from "./components/MapView";
import { AddPropertyForm } from "./components/AddPropertyForm";
import { ProfileView } from "./components/ProfileView";

type TabKey = "home" | "map" | "add" | "profile";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProperty, setSelectedProperty] = useState<PropertyItem | null>(
    null
  );

  // تطبيق الوضع الليلي على عنصر html
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  // جلب العقارات من Supabase
  const fetchProperties = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }
      setProperties((data as PropertyItem[]) || []);
    } catch (err) {
      console.error("Error fetching properties:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handlePropertyAdded = (newProperty: PropertyItem) => {
    setProperties((prev) => [newProperty, ...prev]);
    setActiveTab("home");
  };

  const formatPrice = (item: PropertyItem) => {
    if (item.price === null || item.price === undefined) {
      return "السعر حسب الاتفاق";
    }
    const symbol = item.currency === "USD" ? "$" : "د.ع";
    return `${item.price.toLocaleString()} ${symbol}`;
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-24 transition-colors"
    >
      {/* الهيدر العلوي */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-base font-extrabold text-[#0369a1] dark:text-[#38bdf8]">
              عقاري ستور
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              منصة العقارات الذكية
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
          >
            {darkMode ? "نهاري ☀️" : "ليلي 🌙"}
          </button>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="mx-auto max-w-2xl px-4 pt-4">
        {activeTab === "home" && (
          <HomeFeed
            properties={properties}
            loading={loading}
            onSelectProperty={setSelectedProperty}
            onOpenAdd={() => setActiveTab("add")}
          />
        )}

        {activeTab === "map" && (
          <MapView
            properties={properties}
            onSelectProperty={setSelectedProperty}
          />
        )}

        {activeTab === "add" && (
          <AddPropertyForm onSuccess={handlePropertyAdded} />
        )}

        {activeTab === "profile" && (
          <ProfileView
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            properties={properties}
            onSelectProperty={setSelectedProperty}
            onOpenAdd={() => setActiveTab("add")}
          />
        )}
      </main>

      {/* نافذة تفاصيل العقار */}
      {selectedProperty && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedProperty(null)}
        >
          <div
            className="w-full max-w-md space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {selectedProperty.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold"
              >
                إغلاق
              </button>
            </div>

            <div className="text-sm font-extrabold text-[#0369a1] dark:text-[#38bdf8]">
              {formatPrice(selectedProperty)}
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p>
                <strong>النوع:</strong>{" "}
                {selectedProperty.listing_type === "rent" ? "للإيجار" : "للبيع"}{" "}
                • {selectedProperty.property_type ?? "عقار"}
              </p>
              <p>
                <strong>الموقع:</strong>{" "}
                {selectedProperty.governorate ?? "العراق"}
                {selectedProperty.district
                  ? ` - ${selectedProperty.district}`
                  : ""}
              </p>
              {selectedProperty.area_sqm && (
                <p>
                  <strong>المساحة:</strong> {selectedProperty.area_sqm} م²
                </p>
              )}
              {selectedProperty.description && (
                <p className="pt-1 leading-relaxed">
                  {selectedProperty.description}
                </p>
              )}
            </div>

            {selectedProperty.contact_phone && (
              <a
                href={`tel:${selectedProperty.contact_phone}`}
                className="block w-full rounded-xl bg-[#0369a1] py-2.5 text-center text-sm font-bold text-white"
              >
                اتصال: {selectedProperty.contact_phone}
              </a>
            )}
          </div>
        </div>
      )}

      {/* شريط التنقل السفلي */}
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-4 gap-1 px-2 py-2">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              activeTab === "home"
                ? "bg-[#e0f2fe] text-[#0369a1] dark:bg-[#0c4a6e] dark:text-[#38bdf8]"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            الرئيسية
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("map")}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              activeTab === "map"
                ? "bg-[#e0f2fe] text-[#0369a1] dark:bg-[#0c4a6e] dark:text-[#38bdf8]"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            الخريطة
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("add")}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              activeTab === "add"
                ? "bg-[#e0f2fe] text-[#0369a1] dark:bg-[#0c4a6e] dark:text-[#38bdf8]"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            + إضافة
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              activeTab === "profile"
                ? "bg-[#e0f2fe] text-[#0369a1] dark:bg-[#0c4a6e] dark:text-[#38bdf8]"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            حسابي
          </button>
        </div>
      </nav>
    </div>
  );
}
