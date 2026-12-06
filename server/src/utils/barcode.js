import Counter from "../models/Counter.js";

function checkDigit(first12) {
  const sum = [...first12].reduce((s, ch, i) => s + Number(ch) * (i % 2 === 0 ? 1 : 3), 0);
  return String((10 - (sum % 10)) % 10);
}

// "200" prefix = in-store range, so it never collides with manufacturer barcodes
export async function generateBarcode() {
  const counter = await Counter.findOneAndUpdate(
    { _id: "variantBarcode" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const body = "200" + String(counter.seq).padStart(9, "0");
  return body + checkDigit(body);
}