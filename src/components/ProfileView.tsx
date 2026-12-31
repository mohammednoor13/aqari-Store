import React from "react";
import { PropertyItem } from "../lib/supabase";

interface ProfileViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  properties: PropertyItem[];
  onSelectProperty?: (property: PropertyItem) => void;
  onOpenAdd?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  darkMode,
  onToggleDarkMode,
  properties,
  onSelectProperty,
  onOpenAdd,
}) => {
  const formatPrice = (item: PropertyItem) => {
    if (item.price === null || item.price === undefined) {
      return "السعر حسب الاتفاق";
    }
    const symbol = item.currency === "USD" ? "$" : "د.ع";
    return `${item.price.toLocaleString()} ${symbol}`;
  };

  return (
    <div dir="rtl" className="space-y-4">
      {/* بطاقة الحساب */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e0f2fe] dark:bg-[#0c4a6e] text-lg font-bold text-[#0369a1] dark:text-[#38bdf8]">
            ع
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              عقاري ستور — لوحة التحكم
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              إدارة الإعلانات والمظهر
            </p>
          </div>
        </div>
        <span className="rounded-lg bg-[#e0f2fe] dark:bg-[#0c4a6e] px-2.5 py-1 text-xs font-bold text-[#0369a1] dark:text-[#38bdf8]">
          {properties.length} عقار
        </span>
      </div>

      {/* إعدادات المظهر (الوضع الليلي) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            الوضع الليلي
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            تبديل بين المظهر النهاري والليلي
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${
            darkMode ? "bg-[#0369a1]" : "bg-slate-300"
          }`}
          aria-label="تبديل الوضع الليلي"
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
              darkMode ? "-translate-x-6" : "-translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* قائمة العقارات المنشورة */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            عقاراتي المنشورة
          </h3>
          {onOpenAdd && (
            <button
              type="button"
              onClick={onOpenAdd}
              className="text-xs font-bold text-[#0369a1] dark:text-[#38bdf8]"
            >
              + إضافة عقار
            </button>
          )}
        </div>

        {properties.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-2">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              ماكو عقارات منشورة لحد الآن
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {properties.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectProperty && onSelectProperty(item)}
                className="cursor-pointer rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-3.5 flex items-center justify-between gap-2 transition hover:border-[#0284c7]"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.governorate ?? "العراق"}
                    {item.district ? ` • ${item.district}` : ""}
                  </div>
                </div>
                <div className="shrink-0 text-left">
                  <div className="text-xs font-extrabold text-[#0369a1] dark:text-[#38bdf8]">
                    {formatPrice(item)}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {item.listing_type === "rent" ? "للإيجار" : "للبيع"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
