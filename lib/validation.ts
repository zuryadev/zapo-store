export function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validIndianPhone(value: string) {
  return /^[6-9]\d{9}$/.test(value.replace(/[\s-]/g, ""));
}

// Kerala PIN codes begin with 67, 68 or 69.
export function validKeralaPincode(value: string) {
  return /^6[789]\d{4}$/.test(value.trim());
}

export function required(value: string, label: string) {
  if (!value.trim()) return `${label} is required.`;
  return null;
}
