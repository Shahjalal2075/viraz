"use client";

import { useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, X } from "lucide-react";
import { uploadImage } from "@/lib/upload-client";
import { Button } from "@/components/ui/button";

// One picture. Sends two hidden fields with the form: `${name}Url` and `${name}PublicId`.
// isPrivate = documents (NID / trade license): not shown back as a picture, only "uploaded".
export function ImageUploader({ purpose, name, label, defaultUrl = "", defaultPublicId = "", isPrivate = false, required = false, error, hint }) {
  const [value, setValue] = useState({ url: defaultUrl, publicId: defaultPublicId });
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const shown = problem || error;

  async function onFile(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setProblem("");
    try {
      const result = await uploadImage(purpose, file);
      setValue(result);
      setPreview(isPrivate ? "" : URL.createObjectURL(file));
    } catch (e) {
      setProblem(e.message);
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  const src = preview || (!isPrivate && value.url ? value.url : "");
  return (
    <div className="grid gap-1.5">
      <span className="text-sm font-medium">
        {label}
        {required ? <span className="text-destructive"> *</span> : null}
      </span>
      <input type="hidden" name={`${name}Url`} value={value.url} />
      <input type="hidden" name={`${name}PublicId`} value={value.publicId ?? ""} />
      <div className="flex flex-wrap items-center gap-3">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={label} className="size-20 rounded-md border object-cover" />
        ) : value.url ? (
          <span className="flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 className="size-4" /> Uploaded
          </span>
        ) : null}
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {busy ? "Uploading..." : value.url ? "Change" : "Choose picture"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} disabled={busy} aria-label={label} />
        </label>
        {value.url && !required ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => { setValue({ url: "", publicId: "" }); setPreview(""); }}>
            <X /> Remove
          </Button>
        ) : null}
      </div>
      {hint && !shown ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {shown ? (
        <p className="text-xs text-destructive" role="alert">
          {shown}
        </p>
      ) : null}
    </div>
  );
}
