import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const IRAQ_GOVERNORATES = [
  "بغداد",
  "البصرة",
  "نينوى",
  "أربيل",
  "السليمانية",
  "دهوك",
  "النجف",
  "كربلاء",
  "بابل",
  "ذي قار",
  "ديالى",
  "الأنبار",
  "صلاح الدين",
  "واسط",
  "ميسان",
  "المثنى",
  "القادسية",
  "كركوك",
] as const;

export interface PropertyItem {
  id: string;
  user_id?: string | null;
  title: string;
  listing_type: "sale" | "rent";
  property_type?: string | null;
  status?: string | null;
  governorate: string | null;
  district?: string | null;
  area_sqm?: number | null;
  price: number | null;
  currency: "IQD" | "USD";
  contact_phone?: string | null;
  description?: string | null;
  lat: number | null;
  lng: number | null;
  location?: unknown;
  created_at?: string;
}

export function toGeographyPoint(lat: number, lng: number): string {
  return `POINT(${lng} ${lat})`;
}

export function parseLocation(
  location: unknown
): { lat: number; lng: number } | null {
  if (!location) return null;

  if (typeof location === "string") {
    const match = location.match(/POINT\(([-\d.]+)\s+([-\d.]+)\)/i);
    if (match) {
      return { lng: Number(match[1]), lat: Number(match[2]) };
    }
    return null;
  }

  if (typeof location === "object") {
    const obj = location as {
      coordinates?: [number, number];
      lat?: number;
      lng?: number;
    };
    if (Array.isArray(obj.coordinates) && obj.coordinates.length === 2) {
      return { lng: Number(obj.coordinates[0]), lat: Number(obj.coordinates[1]) };
    }
    if (typeof obj.lat === "number" && typeof obj.lng === "number") {
      return { lat: obj.lat, lng: obj.lng };
    }
  }

  return null;
}
