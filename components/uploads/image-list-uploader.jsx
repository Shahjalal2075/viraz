"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { uploadImage } from "@/lib/upload-client";

// Up to `max` product pictures. The first one is the main picture.
// Sends ONE hidden field `images` = JSON list of { url, publicId }.
export function ImageListUploader({ purpose = "product-image", name = "images", label = "Pictures", defaults = [], max = 6, error }) {
  const [images, setImages] = useState(defaults);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const shown = problem || error;

  async function onFiles(event) {
    const input = event.target;
    const files = [...(input.files ?? [])];
    if (files.length === 0) return;
    setBusy(true);
    setProblem("");
    const added = [];
    try {
      for (const file of files) {
        if (images.length + added.length >= max) {
          setProblem(`You can add at most ${max} pictures.`);
          break;
        }
        added.push(await uploadImage(purpose, file));
      }
    } catch (e) {
      setProblem(e.message);
    } finally {
      if (added.length) setImages((list) => [...list, ...added]);
      setBusy(false);
      input.value = "";
    }
  }

  function move(index, delta) {
    setImages((list) => {
      const next = [...list];
      const target = index + delta;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium">
        {label} <span className="text-destructive">*</span>
      </span>
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      <ul className="flex flex-wrap gap-3">
        {images.map((img, index) => (
          <li key={img.url} className="grid w-28 gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={`Picture ${index + 1}`} className="size-28 rounded-md border object-cover" />
            <div className="flex items-center justify-between">
              <button type="button" aria-label={`Move picture ${index + 1} left`} disabled={index === 0} onClick={() => move(index, -1)} className="rounded p-1 hover:bg-accent disabled:opacity-30">
                <ArrowLeft className="size-4" />
              </button>
              <span className="text-xs text-muted-foreground">{index === 0 ? "Main" : index + 1}</span>
              <button type="button" aria-label={`Move picture ${index + 1} right`} disabled={index === images.length - 1} onClick={() => move(index, 1)} className="rounded p-1 hover:bg-accent disabled:opacity-30">
                <ArrowRight className="size-4" />
              </button>
              <button type="button" aria-label={`Remove picture ${index + 1}`} onClick={() => setImages((list) => list.filter((_, i) => i !== index))} className="rounded p-1 text-destructive hover:bg-accent">
                <Trash2 className="size-4" />
              </button>
            </div>
          </li>
        ))}
        {images.length < max ? (
          <li>
            <label className="flex size-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed text-sm text-muted-foreground hover:bg-accent">
              {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
              {busy ? "Uploading" : "Add"}
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFiles} disabled={busy} aria-label={`Add ${label.toLowerCase()}`} />
            </label>
          </li>
        ) : null}
      </ul>
      <p className="text-xs text-muted-foreground">
        JPG, PNG or WebP, up to 5 MB each, at most {max}. The first picture is the main one.
      </p>
      {shown ? (
        <p className="text-xs text-destructive" role="alert">
          {shown}
        </p>
      ) : null}
    </div>
  );
}
