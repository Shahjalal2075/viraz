import "server-only";
import { v2 as cloudinary } from "cloudinary";

// One entry per place an image can be uploaded.
// folder: where it goes in Cloudinary. roles: who may upload. type "authenticated" = private (needs a signed link to view).
export const UPLOAD_PURPOSES = {
  "vendor-logo": { folder: "viraz/vendors/logo", roles: ["VENDOR"] },
  "vendor-banner": { folder: "viraz/vendors/banner", roles: ["VENDOR"] },
  "vendor-document": { folder: "viraz/vendors/documents", roles: ["VENDOR"], type: "authenticated" },
  "product-image": { folder: "viraz/products", roles: ["VENDOR", "ADMIN", "SUPER_ADMIN"], vendorMustBeApproved: true },
  "offer-image": { folder: "viraz/offers", roles: ["VENDOR", "ADMIN", "SUPER_ADMIN"], vendorMustBeApproved: true },
  banner: { folder: "viraz/banners", roles: ["ADMIN", "SUPER_ADMIN"] },
  "category-image": { folder: "viraz/categories", roles: ["ADMIN", "SUPER_ADMIN"] },
  "brand-logo": { folder: "viraz/brands", roles: ["ADMIN", "SUPER_ADMIN"] },
};

export const ALLOWED_FORMATS = "jpg,jpeg,png,webp";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function getCloudinaryConfig() {
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  };
}

export function isCloudinaryConfigured() {
  const c = getCloudinaryConfig();
  return Boolean(c.cloudName && c.apiKey && c.apiSecret);
}

// Everything the browser needs to upload ONE image straight to Cloudinary.
export function signUpload(purpose, now = Date.now()) {
  const def = UPLOAD_PURPOSES[purpose];
  if (!def) throw new Error("Unknown upload purpose");
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();

  const params = {
    timestamp: Math.floor(now / 1000),
    folder: def.folder,
    allowed_formats: ALLOWED_FORMATS,
    ...(def.type ? { type: def.type } : {}),
  };
  const signature = cloudinary.utils.api_sign_request(params, apiSecret);
  return { cloudName, apiKey, params, signature, maxBytes: MAX_IMAGE_BYTES };
}

// Server-side check of an image the browser says it uploaded:
// must be OUR Cloudinary account, the right folder, and the right visibility.
export function validateUploadedImage(purpose, { url, publicId }) {
  const def = UPLOAD_PURPOSES[purpose];
  const { cloudName } = getCloudinaryConfig();
  if (!def || !cloudName || !url || !publicId) return false;
  try {
    const u = new URL(url);
    const type = def.type ?? "upload";
    return (
      u.protocol === "https:" &&
      u.hostname === "res.cloudinary.com" &&
      u.pathname.startsWith(`/${cloudName}/image/${type}/`) &&
      publicId.startsWith(`${def.folder}/`) &&
      !publicId.includes("..") &&
      decodeURIComponent(u.pathname).includes(publicId)
    );
  } catch {
    return false;
  }
}

function configure() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
}

// Private (authenticated) images, like NID / trade license: a signed link for the admin to view.
export function privateImageUrl(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return null;
  configure();
  return cloudinary.url(publicId, { type: "authenticated", sign_url: true, secure: true, resource_type: "image" });
}

// Best effort: delete an image we no longer use. Never throws.
export async function destroyImage(publicId, type = "upload") {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    configure();
    await cloudinary.uploader.destroy(publicId, { type, resource_type: "image", invalidate: true });
  } catch {
    // leftover image in Cloudinary is harmless
  }
}
