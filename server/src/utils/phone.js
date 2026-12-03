export const isPhone = (v) => /^\d{10}$/.test(String(v ?? ""))
export const isCode = (v) => /^\+\d{1,4}$/.test(String(v ?? ""))