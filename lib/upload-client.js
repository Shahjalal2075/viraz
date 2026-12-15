// Browser side: send ONE picture straight to Cloudinary using a ticket signed by our server.
export const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function uploadImage(purpose, file) {
  if (!TYPES.includes(file.type)) throw new Error("Use a JPG, PNG or WebP picture.");
  if (file.size > MAX_BYTES) throw new Error("The picture must be smaller than 5 MB.");

  const signRes = await fetch("/api/uploads/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ purpose }),
  });
  const ticket = await signRes.json().catch(() => ({}));
  if (!signRes.ok) throw new Error(ticket.error ?? "Could not start the upload.");

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", ticket.apiKey);
  form.append("signature", ticket.signature);
  for (const [key, value] of Object.entries(ticket.params)) form.append(key, String(value));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${ticket.cloudName}/image/upload`, { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) throw new Error(data?.error?.message ?? "The upload failed. Please try again.");
  return { url: data.secure_url, publicId: data.public_id };
}
