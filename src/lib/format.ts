const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** ইংরেজি সংখ্যা → বাংলা সংখ্যা */
export function toBn(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** বাংলা সংখ্যা → ইংরেজি সংখ্যা */
export function toEn(input: string): string {
  return input.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** ৳১,২৫০ ফরম্যাট (বাংলা সংখ্যায়) */
export function taka(n: number): string {
  return "৳" + toBn(Math.round(n).toLocaleString("en-IN"));
}

/** মোবাইল নম্বর পরিষ্কার করে ০১XXXXXXXXX ফরম্যাটে আনে; ভুল হলে null */
export function normalizePhone(raw: string): string | null {
  let p = toEn(raw).replace(/[\s\-()]/g, "");
  if (p.startsWith("+880")) p = p.slice(3);
  else if (p.startsWith("880")) p = p.slice(2);
  return /^01[3-9]\d{8}$/.test(p) ? p : null;
}
