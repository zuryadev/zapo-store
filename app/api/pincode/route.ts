import { NextResponse } from "next/server";
import { fallbackPincode, type PincodeLookup } from "@/lib/pincode";
import { validKeralaPincode } from "@/lib/validation";

export const runtime = "nodejs";

type PostalResponse = Array<{
  Status?: string;
  PostOffice?: Array<{
    Name?: string;
    District?: string;
    State?: string;
    DeliveryStatus?: string;
  }>;
}>;

const cache = new Map<string, PincodeLookup | null>();

export async function GET(request: Request) {
  const pincode = new URL(request.url).searchParams.get("pin")?.trim() ?? "";

  if (!validKeralaPincode(pincode)) {
    return NextResponse.json({ error: "Enter a valid Kerala PIN code." }, { status: 400 });
  }

  if (cache.has(pincode)) {
    const cached = cache.get(pincode) ?? null;
    return cached
      ? NextResponse.json(cached)
      : NextResponse.json({ error: "PIN code not found." }, { status: 404 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: controller.signal,
    });
    if (response.ok) {
      const payload = (await response.json()) as PostalResponse;
      const offices = payload[0]?.PostOffice ?? [];
      const office = offices.find((item) => item.DeliveryStatus === "Delivery") ?? offices[0];
      const district = office?.District?.trim() ?? "";

      if (district) {
        const result: PincodeLookup = {
          city: office?.Name?.trim() || district,
          district,
          state: office?.State?.trim() || "Kerala",
          source: "postal",
        };
        cache.set(pincode, result);
        return NextResponse.json(result);
      }
    }
  } catch {
    // The local fallback below keeps autofill working without network access.
  } finally {
    clearTimeout(timeout);
  }

  const fallback = fallbackPincode(pincode);
  cache.set(pincode, fallback);
  if (!fallback) {
    return NextResponse.json({ error: "PIN code not found." }, { status: 404 });
  }
  return NextResponse.json(fallback);
}
