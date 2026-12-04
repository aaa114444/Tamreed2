export function normalizeContactNumber(value: string): string {
  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  // Convert Egyptian local numbers to international format.
  if (digits.startsWith("0")) {
    digits = `20${digits.slice(1)}`;
  }

  return digits;
}

export function getWhatsAppUrl(
  phoneNumber: string,
  isArabic: boolean
): string {
  const number = normalizeContactNumber(phoneNumber);

  const message = isArabic
    ? "مرحباً تمريد، أود الاستفسار عن خدمات الرعاية المنزلية."
    : "Hello Tamreed, I would like to ask about your home healthcare services.";

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
