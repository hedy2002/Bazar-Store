"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { getIntlLocale, localeNames, type ProductManagerCopy, type StoreLocale } from "@/lib/i18n";
import { prepareImageUpload } from "@/lib/client-image-upload";

const locales = ["en", "ar", "ckb"] as const;
type Locale = (typeof locales)[number];
type ProductTranslation = {
  locale: Locale;
  name: string;
  category: string;
  description: string | null;
};
type TranslationField = "name" | "category" | "description";
const maxProductImages = 12;
const imageAccept = "image/*,.heic,.heif,.avif,.tif,.tiff,.bmp,.svg";

function translationFieldKey(locale: Locale, field: TranslationField) {
  return `${locale}:${field}`;
}

type AdminProduct = {
  id: string;
  slug: string;
  priceCents: number;
  costPriceCents: number;
  currency: string;
  imageUrl: string | null;
  imageUrls: string[];
  specifications: Record<string, string | number | boolean> | null;
  stock: number;
  active: boolean;
  translations: ProductTranslation[];
};
type ProductForm = {
  slug: string;
  priceCents: string;
  costPriceCents: string;
  stock: string;
  currency: string;
  imageUrls: string[];
  active: boolean;
  specifications: string;
  translations: Record<Locale, { name: string; category: string; description: string }>;
};

function emptyForm(): ProductForm {
  return {
    slug: "",
    priceCents: "0",
    costPriceCents: "0",
    stock: "0",
    currency: "USD",
    imageUrls: [],
    active: true,
    specifications: "",
    translations: {
      en: { name: "", category: "", description: "" },
      ar: { name: "", category: "", description: "" },
      ckb: { name: "", category: "", description: "" },
    },
  };
}

function formatPrice(cents: number, currency: string, locale: StoreLocale) {
  return new Intl.NumberFormat(getIntlLocale(locale), { style: "currency", currency }).format(cents / 100);
}

export function AdminProductManager({
  token,
  locale,
  labels,
}: {
  token: string;
  locale: StoreLocale;
  labels: ProductManagerCopy;
}) {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [translationSource, setTranslationSource] = useState<Locale>(locale);
  const [autoFilledFields, setAutoFilledFields] = useState<Set<string>>(() => new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [imageUrlDraft, setImageUrlDraft] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const loadProducts = useCallback(async (): Promise<AdminProduct[]> => {
    const response = await fetch("/api/admin/products", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Could not load products.");
    return result.products;
  }, [token]);

  const refreshProducts = useCallback(async () => {
    setProducts(await loadProducts());
    setError("");
  }, [loadProducts]);

  useEffect(() => {
    let active = true;
    void loadProducts()
      .then((loadedProducts) => {
        if (active) setProducts(loadedProducts);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load products.");
      });
    return () => {
      active = false;
    };
  }, [loadProducts]);

  function editProduct(product: AdminProduct) {
    setImageUrlDraft("");
    setAutoFilledFields(new Set());
    const translations = emptyForm().translations;
    for (const translation of product.translations) {
      translations[translation.locale] = {
        name: translation.name,
        category: translation.category,
        description: translation.description ?? "",
      };
    }
    setEditingId(product.id);
    setForm({
      slug: product.slug,
      priceCents: String(product.priceCents),
      costPriceCents: String(product.costPriceCents),
      stock: String(product.stock),
      currency: product.currency,
      imageUrls: product.imageUrls?.length
        ? [...product.imageUrls]
        : product.imageUrl
          ? [product.imageUrl]
          : [],
      active: product.active,
      specifications: product.specifications ? JSON.stringify(product.specifications, null, 2) : "",
      translations,
    });
    setError("");
    setNotice("");
  }

  function cancelEdit() {
    setEditingId(null);
    setAutoFilledFields(new Set());
    setImageUrlDraft("");
    setForm(emptyForm());
    setError("");
  }

  function updateTranslation(language: Locale, field: TranslationField, value: string) {
    const translations = { ...form.translations };
    translations[language] = { ...translations[language], [field]: value };
    const nextAutoFilledFields = new Set(autoFilledFields);
    nextAutoFilledFields.delete(translationFieldKey(language, field));

    if (language === translationSource) {
      for (const target of locales) {
        if (target === translationSource) continue;
        const key = translationFieldKey(target, field);
        const targetValue = translations[target][field];
        if (!targetValue.trim() || nextAutoFilledFields.has(key)) {
          translations[target] = { ...translations[target], [field]: value };
          nextAutoFilledFields.add(key);
        }
      }
    }

    setForm({ ...form, translations });
    setAutoFilledFields(nextAutoFilledFields);
  }

  function changeTranslationSource(source: Locale) {
    const translations = { ...form.translations };
    const nextAutoFilledFields = new Set(autoFilledFields);
    const sourceValues = translations[source];

    for (const field of ["name", "category", "description"] as const) {
      nextAutoFilledFields.delete(translationFieldKey(source, field));
      if (!sourceValues[field].trim()) continue;
      for (const target of locales) {
        if (target === source) continue;
        const key = translationFieldKey(target, field);
        if (!translations[target][field].trim() || nextAutoFilledFields.has(key)) {
          translations[target] = { ...translations[target], [field]: sourceValues[field] };
          nextAutoFilledFields.add(key);
        }
      }
    }

    setTranslationSource(source);
    setForm({ ...form, translations });
    setAutoFilledFields(nextAutoFilledFields);
  }

  function copyMissingTranslations() {
    const translations = { ...form.translations };
    const nextAutoFilledFields = new Set(autoFilledFields);
    const sourceValues = translations[translationSource];

    for (const field of ["name", "category", "description"] as const) {
      if (!sourceValues[field].trim()) continue;
      for (const target of locales) {
        if (target === translationSource || translations[target][field].trim()) continue;
        translations[target] = { ...translations[target], [field]: sourceValues[field] };
        nextAutoFilledFields.add(translationFieldKey(target, field));
      }
    }

    setForm({ ...form, translations });
    setAutoFilledFields(nextAutoFilledFields);
  }

  async function uploadImages(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (!files.length) return;
    if (form.imageUrls.length + files.length > maxProductImages) {
      setError(labels.imageLimit);
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    let uploaded = 0;
    try {
      for (const [index, file] of files.entries()) {
        setNotice(
          labels.uploadingImages
            .replace("{current}", String(index + 1))
            .replace("{total}", String(files.length)),
        );
        const preparedFile = await prepareImageUpload(file);
        const body = new FormData();
        body.set("file", preparedFile);
        const response = await fetch("/api/admin/products/image", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(`${file.name}: ${result.error ?? "Image upload failed."}`);
        setForm((current) => ({ ...current, imageUrls: [...current.imageUrls, result.imageUrl] }));
        uploaded += 1;
      }
      setNotice(labels.imageUploaded.replace("{count}", String(uploaded)));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  }

  function addImageUrl() {
    if (form.imageUrls.length >= maxProductImages) {
      setError(labels.imageLimit);
      return;
    }
    try {
      const url = new URL(imageUrlDraft.trim());
      if (url.protocol !== "https:") throw new Error();
      setForm((current) => ({ ...current, imageUrls: [...current.imageUrls, url.toString()] }));
      setImageUrlDraft("");
      setError("");
    } catch {
      setError(labels.imageUrlInvalid);
    }
  }

  function moveImage(index: number, offset: -1 | 1) {
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= form.imageUrls.length) return;
    setForm((current) => {
      const imageUrls = [...current.imageUrls];
      [imageUrls[index], imageUrls[nextIndex]] = [imageUrls[nextIndex], imageUrls[index]];
      return { ...current, imageUrls };
    });
  }

  function makePrimaryImage(index: number) {
    if (index < 1 || index >= form.imageUrls.length) return;
    setForm((current) => {
      const imageUrls = [...current.imageUrls];
      imageUrls.unshift(imageUrls.splice(index, 1)[0]);
      return { ...current, imageUrls };
    });
  }

  function removeImage(index: number) {
    setForm((current) => ({
      ...current,
      imageUrls: current.imageUrls.filter((_, imageIndex) => imageIndex !== index),
    }));
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        ...form,
        priceCents: Number(form.priceCents),
        costPriceCents: Number(form.costPriceCents),
        stock: Number(form.stock),
        imageUrls: form.imageUrls,
        specifications: form.specifications || null,
        translations: locales.map((locale) => ({ locale, ...form.translations[locale] })),
        ...(editingId ? { id: editingId } : {}),
      };
      const response = await fetch("/api/admin/products", {
        method: editingId ? "PATCH" : "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save product.");
      setNotice(editingId ? labels.productUpdated : labels.productCreated);
      setEditingId(null);
      setForm(emptyForm());
      setAutoFilledFields(new Set());
      await refreshProducts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save product.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(product: AdminProduct) {
    if (!window.confirm(labels.confirmDelete.replace("{slug}", product.slug))) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not delete product.");
      setNotice(labels.productDeleted);
      if (editingId === product.id) cancelEdit();
      await refreshProducts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete product.");
    }
  }

  const filteredProducts = products.filter((product) => {
    const translationText = product.translations
      .map((translation) => `${translation.name} ${translation.category} ${translation.description ?? ""}`)
      .join(" ");
    const specificationText = Object.entries(product.specifications ?? {})
      .map(([key, value]) => `${key} ${value}`)
      .join(" ");
    return `${product.slug} ${translationText} ${specificationText}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <section className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)]">
      <div className="rounded-2xl bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">{labels.products}</h2>
            <p className="mt-1 text-sm text-ink/60">{labels.catalogProducts.replace("{count}", String(products.length))}</p>
          </div>
          <label className="text-sm">
            <span className="sr-only">{labels.search}</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={labels.findProduct}
              className="w-full rounded-xl border border-ink/15 px-3 py-2 sm:w-56"
            />
          </label>
        </div>
        <div className="mt-4 max-h-[42rem] space-y-3 overflow-y-auto">
          {filteredProducts.map((product) => {
            const name = product.translations.find((item) => item.locale === locale)?.name
              ?? product.translations.find((item) => item.locale === "en")?.name
              ?? product.slug;
            return (
              <article key={product.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt=""
                      width={56}
                      height={56}
                      unoptimized
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-lg bg-cream" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{name}</p>
                    <p className="text-xs text-ink/55">{product.slug} · {labels.stock} {product.stock}</p>
                    <p className="text-xs text-forest">{formatPrice(product.priceCents, product.currency, locale)}{!product.active ? ` · ${labels.hidden}` : ""}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => editProduct(product)} className="min-h-11 rounded-full border border-ink/15 px-3 py-2 text-sm font-semibold">{labels.edit}</button>
                  <button type="button" onClick={() => void deleteProduct(product)} className="min-h-11 rounded-full border border-red-200 px-3 py-2 text-sm font-semibold text-red-700">{labels.delete}</button>
                </div>
              </article>
            );
          })}
          {!filteredProducts.length && <p className="py-6 text-center text-sm text-ink/55">{labels.noMatches}</p>}
        </div>
      </div>

      <form onSubmit={saveProduct} className="min-w-0 rounded-2xl bg-white p-4 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">{editingId ? labels.editProduct : labels.addProduct}</h2>
            <p className="mt-1 text-sm text-ink/60">{labels.enterTranslations}</p>
          </div>
          {editingId && <button type="button" onClick={cancelEdit} className="text-sm font-semibold text-forest underline">{labels.cancel}</button>}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="sm:col-span-2 text-sm font-medium">{labels.slug}
            <input required value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} placeholder="usb-c-cable" className="mt-1 w-full min-w-0 rounded-xl border border-ink/15 px-3 py-2.5" />
          </label>
          <label className="text-sm font-medium">{labels.priceCents}
            <input required type="number" min="0" step="1" value={form.priceCents} onChange={(event) => setForm({ ...form, priceCents: event.target.value })} className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2.5" />
          </label>
          <label className="text-sm font-medium">{labels.costCents}
            <input required type="number" min="0" step="1" value={form.costPriceCents} onChange={(event) => setForm({ ...form, costPriceCents: event.target.value })} className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2.5" />
          </label>
          <label className="text-sm font-medium">Stock
            <input required type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2.5" />
          </label>
          <label className="text-sm font-medium">{labels.currency}
            <input required minLength={3} maxLength={3} value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value.toUpperCase() })} className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2.5" />
          </label>
          <div className="sm:col-span-2 min-w-0">
            <p className="text-sm font-medium">{labels.image}</p>
            <p className="mt-1 text-xs leading-5 text-ink/55">{labels.imageHelp}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                id="product-gallery-files"
                type="file"
                accept={imageAccept}
                multiple
                disabled={busy || form.imageUrls.length >= maxProductImages}
                onChange={uploadImages}
                className="sr-only"
              />
              <label
                htmlFor="product-gallery-files"
                className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold ${busy || form.imageUrls.length >= maxProductImages ? "pointer-events-none opacity-50" : ""}`}
              >
                {labels.gallery}
              </label>
              <input
                id="product-camera-capture"
                type="file"
                accept={imageAccept}
                capture="environment"
                disabled={busy || form.imageUrls.length >= maxProductImages}
                onChange={uploadImages}
                className="sr-only"
              />
              <label
                htmlFor="product-camera-capture"
                className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold ${busy || form.imageUrls.length >= maxProductImages ? "pointer-events-none opacity-50" : ""}`}
              >
                {labels.camera}
              </label>
            </div>
            <div className="mt-3 flex min-w-0 flex-col gap-2 sm:flex-row">
              <input
                value={imageUrlDraft}
                onChange={(event) => setImageUrlDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addImageUrl();
                  }
                }}
                placeholder={labels.imageUrl}
                inputMode="url"
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-ink/15 px-3 py-2.5"
              />
              <button
                type="button"
                onClick={addImageUrl}
                disabled={busy || form.imageUrls.length >= maxProductImages}
                className="min-h-11 rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {labels.addImageUrl}
              </button>
            </div>
            {form.imageUrls.length > 0 && (
              <ol className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2">
                {form.imageUrls.map((imageUrl, index) => (
                  <li key={`${imageUrl}-${index}`} className="flex min-w-0 flex-wrap items-center gap-3 rounded-xl border border-ink/10 p-2">
                    <Image
                      src={imageUrl}
                      alt={`${labels.image} ${index + 1}`}
                      width={72}
                      height={72}
                      unoptimized
                      className="h-[72px] w-[72px] shrink-0 rounded-lg bg-cream object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-ink/60">{index === 0 ? labels.primaryImage : `${index + 1} / ${form.imageUrls.length}`}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {index > 0 && (
                          <button type="button" onClick={() => moveImage(index, -1)} aria-label={`${labels.moveImageEarlier} ${index + 1}`} className="min-h-11 rounded-lg border border-ink/15 px-2 text-xs">
                            ↑
                          </button>
                        )}
                        {index === 0 ? (
                          <span className="inline-flex min-h-10 items-center rounded-lg bg-forest/10 px-2 text-xs font-semibold text-forest">{labels.primaryImage}</span>
                        ) : (
                          <button type="button" onClick={() => makePrimaryImage(index)} className="min-h-11 rounded-lg border border-ink/15 px-2 text-xs font-semibold">
                            {labels.setPrimaryImage}
                          </button>
                        )}
                        {index < form.imageUrls.length - 1 && (
                          <button type="button" onClick={() => moveImage(index, 1)} aria-label={`${labels.moveImageLater} ${index + 1}`} className="min-h-11 rounded-lg border border-ink/15 px-2 text-xs">
                            ↓
                          </button>
                        )}
                        <button type="button" onClick={() => removeImage(index)} className="min-h-11 rounded-lg border border-red-200 px-2 text-xs font-semibold text-red-700">
                          {labels.removeImage}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <label className="col-span-full flex min-h-11 items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
            {labels.showInStore}
          </label>
        </div>

        <div className="mt-6 rounded-xl bg-cream/60 p-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <label className="text-sm font-medium">
              {labels.translationSource}
              <select
                value={translationSource}
                onChange={(event) => {
                  const source = locales.find((language) => language === event.target.value);
                  if (source) changeTranslationSource(source);
                }}
                disabled={busy}
                className="mt-1 min-h-11 w-full rounded-lg border border-ink/15 bg-white px-3 py-2 sm:w-auto"
              >
                {locales.map((language) => (
                  <option key={language} value={language}>{localeNames[language]}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={copyMissingTranslations}
              disabled={busy}
              className="min-h-11 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {labels.copyMissingTranslations}
            </button>
          </div>
          <p className="mt-2 text-xs leading-5 text-ink/60">{labels.translationHelp}</p>
        </div>

        <div className="mt-4 space-y-4">
          {locales.map((language) => (
            <fieldset key={language} className="rounded-xl border border-ink/10 p-3">
              <legend className="px-1 text-sm font-semibold uppercase">{language}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm">{labels.name}
                  <input required dir={language === "en" ? "ltr" : "rtl"} value={form.translations[language].name} onChange={(event) => updateTranslation(language, "name", event.target.value)} className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2" />
                </label>
                <label className="text-sm">{labels.category}
                  <input required dir={language === "en" ? "ltr" : "rtl"} value={form.translations[language].category} onChange={(event) => updateTranslation(language, "category", event.target.value)} className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2" />
                </label>
                <label className="text-sm sm:col-span-2">{labels.description}
                  <textarea rows={2} dir={language === "en" ? "ltr" : "rtl"} value={form.translations[language].description} onChange={(event) => updateTranslation(language, "description", event.target.value)} className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2" />
                </label>
              </div>
            </fieldset>
          ))}
        </div>

        <label className="mt-5 block text-sm font-medium">{labels.specifications}
          <textarea
            rows={5}
            value={form.specifications}
            onChange={(event) => setForm({ ...form, specifications: event.target.value })}
            placeholder={'{\n  "brand": "Example",\n  "model": "X1",\n  "compatibility": "USB-C devices",\n  "color": "Black"\n}'}
            className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2.5 font-mono text-xs"
          />
        </label>
        <p className="mt-1 text-xs text-ink/55">{labels.specificationsHelp}</p>

        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>}
        <button disabled={busy} className="mt-5 min-h-12 w-full rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? labels.saving : editingId ? labels.saveChanges : labels.addProduct}
        </button>
      </form>
    </section>
  );
}
