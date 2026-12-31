import React, { useState } from "react";
import {
  supabase,
  IRAQ_GOVERNORATES,
  toGeographyPoint,
  PropertyItem,
} from "../lib/supabase";

interface AddPropertyFormProps {
  onSuccess?: (newProperty: PropertyItem) => void;
}

export const AddPropertyForm: React.FC<AddPropertyFormProps> = ({
  onSuccess,
}) => {
  const [title, setTitle] = useState("");
  const [listingType, setListingType] = useState<"sale" | "rent">("sale");
  const [propertyType, setPropertyType] = useState("بيت");
  const [governorate, setGovernorate] = useState<string>("بغداد");
  const [district, setDistrict] = useState("");
  const [areaSqm, setAreaSqm] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<"IQD" | "USD">("IQD");
  const [contactPhone, setContactPhone] = useState("");
  const [description, setDescription] = useState("");
  const [lat, setLat] = useState("33.3152");
  const [lng, setLng] = useState("44.3661");

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMessage({
        type: "error",
        text: "المتصفح لا يدعم تحديد الموقع التلقائي.",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toFixed(6));
        setLng(position.coords.longitude.toFixed(6));
        setMessage({
          type: "success",
          text: "تم تحديد موقعك الحالي بنجاح.",
        });
      },
      () => {
        setMessage({
          type: "error",
          text: "تعذر الحصول على الموقع. تأكد من تفعيل الـ GPS.",
        });
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!title.trim()) {
      setMessage({ type: "error", text: "يرجى إدخال عنوان العقار." });
      return;
    }

    const numericLat = parseFloat(lat);
    const numericLng = parseFloat(lng);
    const hasValidCoords = !isNaN(numericLat) && !isNaN(numericLng);

    setSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        listing_type: listingType,
        property_type: propertyType,
        governorate,
        district: district.trim() || null,
        area_sqm: areaSqm ? Number(areaSqm) : null,
        price: price ? Number(price) : null,
        currency,
        contact_phone: contactPhone.trim() || null,
        description: description.trim() || null,
        lat: hasValidCoords ? numericLat : null,
        lng: hasValidCoords ? numericLng : null,
        location: hasValidCoords
          ? toGeographyPoint(numericLat, numericLng)
          : null,
      };

      const { data, error } = await supabase
        .from("properties")
        .insert([payload])
        .select()
        .single();

      if (error) {
        throw error;
      }

      setMessage({
        type: "success",
        text: "تم نشر العقار بنجاح!",
      });

      // تصفير الحقول بعد الإضافة
      setTitle("");
      setDistrict("");
      setAreaSqm("");
      setPrice("");
      setContactPhone("");
      setDescription("");

      if (data && onSuccess) {
        onSuccess(data as PropertyItem);
      }
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: "حدث خطأ أثناء حفظ العقار. تأكد من الاتصال بقاعدة البيانات.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-[#0369a1]";
  const labelClass =
    "mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300";

  return (
    <form
      dir="rtl"
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4"
    >
      <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          إضافة عقار جديد
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          املأ التفاصيل ليظهر العقار في الرئيسية وعلى الخريطة
        </p>
      </div>

      {message && (
        <div
          className={`rounded-xl px-3 py-2.5 text-xs font-semibold ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
              : "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* العنوان */}
      <div>
        <label className={labelClass}>عنوان الإعلان *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثال: دار حديث للبيع 200 متر"
          className={inputClass}
          required
        />
      </div>

      {/* نوع العرض ونوع العقار */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>نوع العرض</label>
          <select
            value={listingType}
            onChange={(e) =>
              setListingType(e.target.value as "sale" | "rent")
            }
            className={inputClass}
          >
            <option value="sale">للبيع</option>
            <option value="rent">للإيجار</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>نوع العقار</label>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className={inputClass}
          >
            <option value="بيت">بيت</option>
            <option value="شقة">شقة</option>
            <option value="قطعة أرض">قطعة أرض</option>
            <option value="مشتمل">مشتمل</option>
            <option value="محل تجاري">محل تجاري</option>
            <option value="مكتب">مكتب</option>
            <option value="مزرعة">مزرعة</option>
          </select>
        </div>
      </div>

      {/* المحافظة والمنطقة */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>المحافظة</label>
          <select
            value={governorate}
            onChange={(e) => setGovernorate(e.target.value)}
            className={inputClass}
          >
            {IRAQ_GOVERNORATES.map((gov) => (
              <option key={gov} value={gov}>
                {gov}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>المنطقة / الحي</label>
          <input
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="مثال: المنصور"
            className={inputClass}
          />
        </div>
      </div>

      {/* السعر والعملة والمساحة */}
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className={labelClass}>السعر</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>العملة</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as "IQD" | "USD")}
            className={inputClass}
          >
            <option value="IQD">د.ع</option>
            <option value="USD">دولار $</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>المساحة (م²)</label>
          <input
            type="number"
            value={areaSqm}
            onChange={(e) => setAreaSqm(e.target.value)}
            placeholder="200"
            className={inputClass}
          />
        </div>
      </div>

      {/* رقم الهاتف */}
      <div>
        <label className={labelClass}>رقم الهاتف للتواصل</label>
        <input
          type="tel"
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          placeholder="0770xxxxxxx"
          className={inputClass}
          dir="ltr"
        />
      </div>

      {/* الإحداثيات */}
      <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            موقع العقار على الخريطة
          </span>
          <button
            type="button"
            onClick={handleGetCurrentLocation}
            className="text-xs font-semibold text-[#0369a1] dark:text-[#38bdf8]"
          >
            📍 تحديد موقعي الحالي
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            placeholder="خط العرض (Lat)"
            className={inputClass}
            dir="ltr"
          />
          <input
            type="text"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            placeholder="خط الطول (Lng)"
            className={inputClass}
            dir="ltr"
          />
        </div>
      </div>

      {/* الوصف */}
      <div>
        <label className={labelClass}>تفاصيل إضافية</label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="اكتب مواصفات العقار، عدد الغرف، الواجهة..."
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-[#0369a1] hover:bg-[#0284c7] py-3 text-sm font-bold text-white transition disabled:opacity-60"
      >
        {submitting ? "جاري النشر..." : "نشر العقار"}
      </button>
    </form>
  );
};
