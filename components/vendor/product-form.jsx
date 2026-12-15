"use client";

import Link from "next/link";
import { useState } from "react";
import { saveProductAction } from "@/app/actions/products";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { ImageListUploader } from "@/components/uploads/image-list-uploader";

const keyOf = (sizeId, colorId) => `${sizeId ?? ""}|${colorId ?? ""}`;

function Chips({ legend, items, selected, onToggle, swatch }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">{legend}</legend>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">The admin has not added any yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <label key={item.id} className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-accent/40">
              <input type="checkbox" checked={selected.includes(item.id)} onChange={() => onToggle(item.id)} className="size-4 accent-[var(--primary)]" />
              {swatch && item.colorHex ? <span className="size-3.5 rounded-full border" style={{ backgroundColor: item.colorHex }} aria-hidden /> : null}
              {item.value}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

// Add / edit a product. mode="admin" is the admin editing a vendor's product (cannot add new ones).
export function ProductForm({ options, product, mode = "vendor", cancelHref }) {
  const [state, formAction, onSubmit, pending] = useActionForm(saveProductAction, {});
  const e = state.fieldErrors ?? {};
  const p = product;

  const [unit, setUnit] = useState(p?.unit ?? "PCS");
  const [discountType, setDiscountType] = useState(p?.discountType ?? "");

  // variations
  const initialSizes = [...new Set((p?.variants ?? []).map((v) => v.sizeValueId).filter(Boolean))];
  const initialColors = [...new Set((p?.variants ?? []).map((v) => v.colorValueId).filter(Boolean))];
  const [useSizes, setUseSizes] = useState(initialSizes.length > 0);
  const [useColors, setUseColors] = useState(initialColors.length > 0);
  const [sizes, setSizes] = useState(initialSizes);
  const [colors, setColors] = useState(initialColors);
  const [stock, setStock] = useState(() => Object.fromEntries((p?.variants ?? []).map((v) => [keyOf(v.sizeValueId, v.colorValueId), v.stock])));

  const sizeList = useSizes ? sizes : [null];
  const colorList = useColors ? colors : [null];
  const combos = sizeList.flatMap((s) => colorList.map((c) => ({ sizeValueId: s, colorValueId: c })));
  const variantsJson = JSON.stringify(combos.map((c) => ({ ...c, stock: stock[keyOf(c.sizeValueId, c.colorValueId)] ?? "" })));

  const toggle = (setter) => (id) => setter((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const sizeName = (id) => options.sizes.find((x) => x.id === id)?.value;
  const colorName = (id) => options.colors.find((x) => x.id === id)?.value;
  const label = (c) => [c.sizeValueId ? sizeName(c.sizeValueId) : null, c.colorValueId ? colorName(c.colorValueId) : null].filter(Boolean).join(" / ") || "All";
  const unitLabel = unit === "KG" ? "kg" : "pcs";

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-8">
      {p ? <input type="hidden" name="productId" value={p.id} /> : null}
      <input type="hidden" name="variants" value={variantsJson} />
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {p?.status === "REJECTED" ? (
        <Alert variant="destructive" className="grid gap-1">
          <strong>This product is restricted. Customers cannot see it.</strong>
          <span>Reason: {p.rejectReason}</span>
          {mode === "vendor" ? <span>Only the admin can allow it again.</span> : null}
        </Alert>
      ) : null}
      {mode === "admin" && p ? <Alert>You are editing a product of <strong>{p.shopName}</strong>. The vendor will be told.</Alert> : null}

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Basic information</h2>
        <FormField label="Product name" htmlFor="name" error={e.name}>
          <Input id="name" name="name" defaultValue={p?.name ?? ""} aria-invalid={e.name ? true : undefined} required />
        </FormField>
        <FormField label="Description" htmlFor="description" error={e.description}>
          <Textarea id="description" name="description" rows={5} defaultValue={p?.description ?? ""} aria-invalid={e.description ? true : undefined} required />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Category" htmlFor="categoryId" error={e.categoryId}>
            <NativeSelect id="categoryId" name="categoryId" defaultValue={p?.categoryId ?? ""} aria-invalid={e.categoryId ? true : undefined} required>
              <option value="">Select category</option>
              {options.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField label="Brand (optional)" htmlFor="brandId" error={e.brandId}>
            <NativeSelect id="brandId" name="brandId" defaultValue={p?.brandId ?? ""}>
              <option value="">No brand</option>
              {options.brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </NativeSelect>
          </FormField>
        </div>
        <ImageListUploader defaults={p?.images ?? []} error={e.images} />
      </section>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Price</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Sold by" htmlFor="unit" error={e.unit}>
            <NativeSelect id="unit" name="unit" value={unit} onChange={(ev) => setUnit(ev.target.value)}>
              <option value="PCS">Piece (pcs)</option>
              <option value="KG">Weight (kg)</option>
            </NativeSelect>
          </FormField>
          <FormField label={unit === "KG" ? "Price per kg (Tk)" : "Price per piece (Tk)"} htmlFor="price" error={e.price}>
            <Input id="price" name="price" inputMode="decimal" defaultValue={p ? String(p.price) : ""} aria-invalid={e.price ? true : undefined} required />
          </FormField>
        </div>
        {unit === "KG" ? <p className="text-sm text-muted-foreground">Customers can order in steps of 0.5 kg (0.5, 1, 1.5 ...).</p> : null}

        <div className="grid gap-4 sm:grid-cols-4">
          <FormField label="Discount (optional)" htmlFor="discountType" error={e.discountType}>
            <NativeSelect id="discountType" name="discountType" value={discountType} onChange={(ev) => setDiscountType(ev.target.value)}>
              <option value="">No discount</option>
              <option value="PERCENT">Percent (%)</option>
              <option value="FIXED">Fixed amount (Tk)</option>
            </NativeSelect>
          </FormField>
          {discountType ? (
            <>
              <FormField label={discountType === "PERCENT" ? "Discount (%)" : "Discount (Tk)"} htmlFor="discountValue" error={e.discountValue}>
                <Input id="discountValue" name="discountValue" inputMode="decimal" defaultValue={p?.discountValue ?? ""} aria-invalid={e.discountValue ? true : undefined} />
              </FormField>
              <FormField label="From (optional)" htmlFor="discountStartsAt" error={e.discountStartsAt}>
                <Input id="discountStartsAt" name="discountStartsAt" type="date" defaultValue={p?.discountStartsAt ?? ""} />
              </FormField>
              <FormField label="Until (optional)" htmlFor="discountEndsAt" error={e.discountEndsAt}>
                <Input id="discountEndsAt" name="discountEndsAt" type="date" defaultValue={p?.discountEndsAt ?? ""} />
              </FormField>
            </>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Sizes, colours and stock</h2>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={useSizes} onChange={(ev) => setUseSizes(ev.target.checked)} className="size-4 accent-[var(--primary)]" />
            This product comes in different sizes
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={useColors} onChange={(ev) => setUseColors(ev.target.checked)} className="size-4 accent-[var(--primary)]" />
            This product comes in different colours
          </label>
        </div>
        {useSizes ? <Chips legend="Sizes" items={options.sizes} selected={sizes} onToggle={toggle(setSizes)} /> : null}
        {useColors ? <Chips legend="Colours" items={options.colors} selected={colors} onToggle={toggle(setColors)} swatch /> : null}

        {combos.length === 0 ? (
          <p className="text-sm text-muted-foreground">Select at least one {useSizes && sizes.length === 0 ? "size" : "colour"} to enter its stock.</p>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">{combos.length === 1 && !useSizes && !useColors ? "Stock" : "Size / colour"}</th>
                  <th className="px-3 py-2">Stock ({unitLabel})</th>
                </tr>
              </thead>
              <tbody>
                {combos.map((c) => {
                  const k = keyOf(c.sizeValueId, c.colorValueId);
                  return (
                    <tr key={k} className="border-b last:border-b-0">
                      <td className="px-3 py-2 font-medium">{label(c)}</td>
                      <td className="px-3 py-2">
                        <Input
                          aria-label={`Stock for ${label(c)}`}
                          inputMode="decimal"
                          value={stock[k] ?? ""}
                          onChange={(ev) => setStock((s) => ({ ...s, [k]: ev.target.value }))}
                          className="h-8 w-32"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {e.variants ? (
          <p className="text-xs text-destructive" role="alert">
            {e.variants}
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground">0 stock shows &quot;Out of stock&quot; to customers.</p>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pending={pending} pendingText="Saving...">
          {p ? "Save changes" : "Add product"}
        </SubmitButton>
        <Link href={cancelHref} className="text-sm text-muted-foreground hover:underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
