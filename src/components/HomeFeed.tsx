import React, { useMemo, useState } from "react";
import { IRAQ_GOVERNORATES, PropertyItem } from "../lib/supabase";

interface HomeFeedProps {
  properties: PropertyItem[];
  loading?: boolean;
  onSelectProperty?: (property: PropertyItem) => void;
  onOpenAdd?: () => void;
}

export const HomeFeed: React.FC<HomeFeedProps> = ({
  properties,
  loading = false,
  onSelectProperty,
  onOpenAdd,
}) => {
  const [listingFilter, setListingFilter] = useState<"all" | "sale" | "rent">(
    "all"
  );
  const [govFilter, setGovFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProperties = useMemo(() => {
    return properties.filter((item) => {
      if (listingFilter !== "all" && item.listing_type !== listingFilter) {
        return false;
      }
      if (govFilter !== "all" && item.governorate !== govFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.title} ${item.governorate ?? ""} ${
          item.district ?? ""
        } ${item.property_type ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, listingFilter, govFilter, searchQuery]);

  const formatPrice = (item: PropertyItem) => {
    if (item.price === null || item.price === undefined) {
      return "السعر حسب الاتفاق";
    }
    const symbol = item.currency === "USD" ? "$" : "د.ع";
    return `${item.price.toLocaleString()} ${symbol}`;
  };

  return (
    <div dir="rtl" className="space-y-4">
      {/* شريط البحث والفلاتر */}
      <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-3.5">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث عن منطقة، بيت، قطعة أرض..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-[#0369a1]"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setListingFilter("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              listingFilter === "all"
                ? "bg-[#0369a1] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            الكل
          </button>
          <button
            type="button"
            onClick={() => setListingFilter("sale")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              listingFilter === "sale"
                ? "bg-[#0369a1] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            للبيع
          </button>
          <button
            type="button"
            onClick={() => setListingFilter("rent")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              listingFilter === "rent"
                ? "bg-[#0369a1] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            للإيجار
          </button>

          <select
            value={govFilter}
            onChange={(e) => setGovFilter(e.target.value)}
            className="ms-auto rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="all">كل المحافظات</option>
            {IRAQ_GOVERNORATES.map((gov) => (
              <option key={gov} value={gov}>
                {gov}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* حالة التحميل أو عدم وجود نتائج */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            ماكو عقارات مطابقة للفلتر الحالي
          </p>
          {onOpenAdd && (
            <button
              type="button"
              onClick={onOpenAdd}
              className="rounded-xl bg-[#0369a1] px-4 py-2 text-xs font-bold text-white"
            >
              إضافة أول عقار
            </button>
          )}
        </div>
      ) : (
        /* الشبكة الرئيسية للعقارات */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredProperties.map((item) => (
            <article
              key={item.id}
              onClick={() => onSelectProperty && onSelectProperty(item)}
              className="cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4 transition hover:border-[#0284c7] space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                  {item.title}
                </h3>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    item.listing_type === "rent"
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      : "bg-[#e0f2fe] text-[#0369a1] dark:bg-[#0c4a6e] dark:text-[#38bdf8]"
                  }`}
                >
                  {item.listing_type === "rent" ? "للإيجار" : "للبيع"}
                </span>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400">
                {item.governorate ?? "العراق"}
                {item.district ? ` • ${item.district}` : ""}
                {item.area_sqm ? ` • ${item.area_sqm} م²` : ""}
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="text-sm font-extrabold text-[#0369a1] dark:text-[#38bdf8]">
                  {formatPrice(item)}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {item.property_type ?? "عقار"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
