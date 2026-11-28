import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { validIndianPhone, validKeralaPincode } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const user = await requireUser();
  const body = (await request.json().catch(() => ({}))) as Record<string, string>;
  const name = body.name?.trim() ?? "";
  const username = body.username?.trim() ?? "";
  const altPhone = body.alt_phone?.trim() ?? "";
  const pincode = body.pincode?.trim() ?? "";

  if (!name || username.length < 3) {
    return NextResponse.json({ error: "Enter a name and a username of at least 3 characters." }, { status: 400 });
  }
  if (altPhone && !validIndianPhone(altPhone)) {
    return NextResponse.json({ error: "Alternative number must be a valid 10-digit mobile number." }, { status: 400 });
  }
  if (pincode && !validKeralaPincode(pincode)) {
    return NextResponse.json({ error: "Pincode must be a valid Kerala PIN (67xxxx, 68xxxx or 69xxxx)." }, { status: 400 });
  }

  const duplicate = await db.get<{ id: number }>(
    "SELECT id FROM users WHERE username = ? AND id != ?",
    username,
    user.id,
  );
  if (duplicate) {
    return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
  }

  await db.run(
    `UPDATE users SET name = ?, username = ?, alt_phone = ?, address_line1 = ?, address_line2 = ?,
     city = ?, district = ?, pincode = ? WHERE id = ?`,
    name,
    username,
    altPhone || null,
    body.address_line1?.trim() || null,
    body.address_line2?.trim() || null,
    body.city?.trim() || null,
    body.district?.trim() || null,
    pincode || null,
    user.id,
  );

  return NextResponse.json({ ok: true });
}
