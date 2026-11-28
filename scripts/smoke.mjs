// End-to-end smoke test against a running dev/production server.
// Usage: node scripts/smoke.mjs [baseUrl]

import fs from "node:fs";
import path from "node:path";

const base = process.argv[2] ?? "http://localhost:3100";
let userCookie = "";
let adminCookie = "";

function cookieFrom(response) {
  const values = response.headers.getSetCookie?.() ?? [];
  return values.map((value) => value.split(";")[0]).join("; ");
}

async function call(method, route, body, cookie = "") {
  const response = await fetch(`${base}${route}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const text = await response.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* HTML */ }
  return { response, text, json };
}

function assert(condition, label) {
  if (!condition) throw new Error(`FAIL: ${label}`);
  console.log(`ok   ${label}`);
}

const accessPath = path.join(process.cwd(), "data", "admin-access.txt");
assert(fs.existsSync(accessPath), "admin credentials file exists");
const access = fs.readFileSync(accessPath, "utf8");
const adminId = access.match(/Admin ID: (.+)/)?.[1].trim() ?? "";
const adminPassword = access.match(/Admin password: (.+)/)?.[1].trim() ?? "";
assert(Boolean(adminId && adminPassword), "admin credentials parsed");

for (const [route, marker] of [
  ["/", "Zapo Store"],
  ["/products", "Products"],
  ["/about", "About"],
  ["/contact", "Contact"],
]) {
  const page = await call("GET", route);
  assert(page.response.ok && page.text.includes(marker), `public ${route} renders without login`);
}

const gatedCheckout = await call("GET", "/checkout/line-follower");
assert(
  gatedCheckout.response.status === 307 &&
    (gatedCheckout.response.headers.get("location") ?? "").includes("next=%2Fcheckout%2Fline-follower"),
  "anonymous checkout redirects to sign-in with return path",
);

const checkoutLogin = await call("GET", "/login?next=%2Fcheckout%2Fline-follower");
assert(
  checkoutLogin.response.ok && checkoutLogin.text.includes("Sign in to continue to checkout"),
  "sign-in page keeps the checkout destination",
);

const unsafeLogin = await call("GET", "/login?next=https%3A%2F%2Fexample.com");
assert(
  unsafeLogin.response.ok && !unsafeLogin.text.includes("Sign in to continue to checkout"),
  "external return path is rejected",
);

const gatedProfile = await call("GET", "/profile");
assert(
  gatedProfile.response.status === 307 &&
    (gatedProfile.response.headers.get("location") ?? "").includes("next=%2Fprofile"),
  "anonymous profile redirects with return path",
);

const email = `smoke+${Date.now()}@example.com`;
const signup = await call("POST", "/api/auth/register", {
  name: "Smoke Tester",
  username: `smoke${Date.now().toString().slice(-6)}`,
  email,
  phone: "9876543210",
  password: "smoke-test-password",
});
assert(signup.response.ok, "shopper registration");
userCookie = cookieFrom(signup.response);
assert(userCookie.includes("zapo_session"), "shopper session cookie issued");

const signedInCheckout = await call("GET", "/checkout/line-follower", null, userCookie);
assert(signedInCheckout.response.ok && signedInCheckout.text.includes("Checkout"), "checkout opens after sign-in");

const home = await call("GET", "/", null, userCookie);
assert(home.response.ok && home.text.includes("Zapo"), "signed-in home page renders");

const profile = await call("PATCH", "/api/profile", {
  name: "Smoke Tester",
  username: `smoke${Date.now().toString().slice(-6)}`,
  alt_phone: "",
  address_line1: "Smoke Test House",
  address_line2: "Near Test Junction",
  city: "Alappuzha",
  district: "Alappuzha",
  pincode: "688001",
}, userCookie);
assert(profile.response.ok, "profile address saved");

const badPin = await call("PATCH", "/api/profile", {
  name: "Smoke Tester",
  username: "smoketest",
  pincode: "110001",
}, userCookie);
assert(badPin.response.status === 400, "non-Kerala pincode rejected");

const checkout = await call("POST", "/api/checkout", {
  slug: "line-follower",
  quantity: 2,
  address: {
    address_line1: "Smoke Test House",
    address_line2: "Near Test Junction",
    city: "Alappuzha",
    district: "Alappuzha",
    pincode: "688001",
  },
}, userCookie);
assert(checkout.response.ok && checkout.json?.mode === "demo", "demo checkout creates an order");
const orderId = checkout.json.orderId;

const confirmation = await call("GET", `/order/${orderId}`, null, userCookie);
assert(confirmation.response.ok && confirmation.text.includes(orderId), "order confirmation renders");

const adminLogin = await call("POST", "/api/admin/login", { id: adminId, password: adminPassword });
assert(adminLogin.response.ok, "admin sign-in");
adminCookie = cookieFrom(adminLogin.response);
assert(adminCookie.includes("zapo_admin"), "admin session cookie issued");

const orders = await call("GET", "/admin", null, adminCookie);
assert(orders.response.ok && orders.text.includes(orderId), "admin orders show the new order");

const date = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
const print = await call("GET", `/admin/print?date=${date}`, null, adminCookie);
assert(print.response.ok && print.text.includes("Smoke Test House") && print.text.includes("9876543210"), "dispatch sheet includes address and phone");

const update = await call("PATCH", `/api/admin/orders/${orderId}`, { status: "packed" }, adminCookie);
assert(update.response.ok, "admin can update fulfilment status");

for (const route of ["/admin/reports", "/admin/billing", "/admin/payments", "/admin/print"]) {
  const page = await call("GET", route, null, adminCookie);
  assert(page.response.ok, `${route} renders`);
}

const contact = await call("POST", "/api/contact", {
  name: "Smoke Tester",
  email,
  message: "This is an automated smoke test message.",
}, userCookie);
assert(contact.response.ok, "contact form stores a message");

console.log(`\nAll smoke checks passed. Sample order: ${orderId}`);
