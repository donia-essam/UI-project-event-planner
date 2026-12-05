export const required = (v) =>
  String(v ?? "").trim() ? "" : "This field is required";

export const email = (v) =>
  /^\S+@\S+\.\S+$/.test(v || "") ? "" : "Enter a valid email";

export const password = (v) => {
  if ((v || "").length < 8) return "Password must be at least 8 characters";
  if (!/\d/.test(v)) return "Password must contain a number";
  return "";
};

export const match =
  (other, msg = "Passwords do not match") =>
  (v) =>
    v === other ? "" : msg;

export const endAfterStart = (start) => (end) =>
  !start || !end || end > start ? "" : "End time must be after start time";

export const nonNegative = (v) =>
  Number(v) >= 0 ? "" : "Price cannot be negative";

export const notPast = (v) => {
  if (!v) return "";
  const t = new Date();
  const today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  return v >= today ? "" : "Date cannot be in the past";
};

export function validate(values, rules) {
  const errors = {};
  for (const field in rules) {
    for (const rule of rules[field]) {
      const msg = rule(values[field]);
      if (msg) {
        errors[field] = msg;
        break;
      }
    }
  }
  return errors;
}
