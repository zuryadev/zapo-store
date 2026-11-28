import { validKeralaPincode } from "./validation";

export type PincodeLookup = {
  city: string;
  district: string;
  state: string;
  source: "postal" | "fallback";
};

// Used when the postal service is unreachable. Kerala PINs are stable by
// three-digit postal region, so this keeps autofill useful offline.
const DISTRICT_BY_PREFIX: Record<string, string> = {
  "670": "Kannur",
  "671": "Kasaragod",
  "673": "Kozhikode",
  "674": "Wayanad",
  "675": "Malappuram",
  "676": "Malappuram",
  "680": "Thrissur",
  "681": "Ernakulam",
  "682": "Ernakulam",
  "683": "Ernakulam",
  "685": "Kottayam",
  "686": "Kottayam",
  "688": "Alappuzha",
  "689": "Pathanamthitta",
  "690": "Alappuzha",
  "691": "Thiruvananthapuram",
  "692": "Kollam",
  "695": "Thiruvananthapuram",
  "696": "Thiruvananthapuram",
};

export function fallbackPincode(pincode: string): PincodeLookup | null {
  if (!validKeralaPincode(pincode)) return null;
  const district = DISTRICT_BY_PREFIX[pincode.slice(0, 3)];
  if (!district) return null;
  return { city: district, district, state: "Kerala", source: "fallback" };
}

export async function lookupPincode(pincode: string): Promise<PincodeLookup | null> {
  if (!validKeralaPincode(pincode)) return null;

  try {
    const response = await fetch(`/api/pincode?pin=${encodeURIComponent(pincode)}`);
    if (!response.ok) return fallbackPincode(pincode);
    const data = (await response.json()) as Partial<PincodeLookup>;
    if (!data.city || !data.district) return fallbackPincode(pincode);
    return {
      city: data.city,
      district: data.district,
      state: data.state ?? "Kerala",
      source: data.source === "fallback" ? "fallback" : "postal",
    };
  } catch {
    return fallbackPincode(pincode);
  }
}
