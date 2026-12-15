// Small helpers for reading a submitted form.
export const str = (formData, key) => String(formData.get(key) ?? "");

export function parseJsonList(value) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
