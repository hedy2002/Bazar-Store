import { Prisma } from "@prisma/client";
import { storeLocales, type StoreLocale } from "@/lib/catalog";

export const maxProductImages = 12;

export type AdminProductInput = {
  slug: string;
  priceCents: number;
  costPriceCents: number;
  stock: number;
  currency: string;
  imageUrl: string | null;
  imageUrls: string[];
  active: boolean;
  specifications: Prisma.InputJsonValue | typeof Prisma.JsonNull;
  translations: {
    locale: StoreLocale;
    name: string;
    description: string | null;
    category: string;
  }[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown, label: string, maximum = 500) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maximum) {
    throw new Error(`${label} is required and must be ${maximum} characters or fewer.`);
  }
  return value.trim();
}

function localizedText(value: unknown, label: string, maximum: number) {
  if (typeof value !== "string") throw new Error(`${label} must be text.`);
  if (value.trim().length > maximum) {
    throw new Error(`${label} must be ${maximum} characters or fewer.`);
  }
  return value.trim();
}

function slugifyProductName(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

function integer(value: unknown, label: string) {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > 2_147_483_647
  ) {
    throw new Error(`${label} must be a whole number between 0 and 2,147,483,647.`);
  }
  return value;
}

function specifications(value: unknown): Prisma.InputJsonValue | typeof Prisma.JsonNull {
  if (value === undefined || value === null || value === "") return Prisma.JsonNull;
  let parsed = value;
  if (typeof value === "string") {
    const text = value.trim();
    if (!text) return Prisma.JsonNull;
    if (!text.startsWith("{") && !text.startsWith("[")) {
      parsed = { details: text };
    } else {
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error("Specifications must be a valid JSON object or plain text.");
      }
    }
  }
  if (!isRecord(parsed)) throw new Error("Specifications must be a JSON object or plain text.");

  const entries = Object.entries(parsed);
  if (entries.length > 40) throw new Error("Add no more than 40 specification fields.");
  for (const [key, item] of entries) {
    if (!key.trim() || key.length > 60) throw new Error("Specification names must be 1 to 60 characters.");
    if (
      typeof item !== "string" &&
      typeof item !== "number" &&
      typeof item !== "boolean"
    ) {
      throw new Error("Each specification value must be text, a number, or true/false.");
    }
    if (typeof item === "string" && item.length > 500) {
      throw new Error("Specification values must be 500 characters or fewer.");
    }
    if (typeof item === "number" && !Number.isFinite(item)) {
      throw new Error("Specification numbers must be finite.");
    }
  }
  if (JSON.stringify(parsed).length > 8_000) {
    throw new Error("Specifications must be 8 KB or smaller.");
  }
  return parsed as Prisma.InputJsonObject;
}

export function parseAdminProductInput(value: unknown): AdminProductInput {
  if (!isRecord(value)) throw new Error("Product details must be an object.");

  const currency = requiredText(value.currency, "Currency", 3).toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Currency must be a 3-letter code.");

  const rawImageUrls = value.imageUrls === undefined
    ? value.imageUrl === null || value.imageUrl === undefined || value.imageUrl === ""
      ? []
      : [value.imageUrl]
    : value.imageUrls;
  if (!Array.isArray(rawImageUrls)) throw new Error("Product images must be a list of HTTPS URLs.");
  if (rawImageUrls.length > maxProductImages) {
    throw new Error(`Add no more than ${maxProductImages} product images.`);
  }
  const imageUrls = rawImageUrls.map((image, index) => {
    if (typeof image !== "string" || !image.trim()) {
      throw new Error(`Image ${index + 1} must be an HTTPS URL.`);
    }
    try {
      const url = new URL(image);
      if (url.protocol !== "https:") throw new Error();
      return url.toString();
    } catch {
      throw new Error(`Image ${index + 1} must be an HTTPS URL.`);
    }
  });
  const imageUrl = imageUrls[0] ?? null;

  if (typeof value.active !== "boolean") throw new Error("Active must be true or false.");
  const translationValues = value.translations;
  if (!Array.isArray(translationValues)) throw new Error("Translations are required for every language.");
  const parsedTranslations = storeLocales.map((locale) => {
    const translation = translationValues.find(
      (item: unknown) => isRecord(item) && item.locale === locale,
    );
    if (!isRecord(translation)) throw new Error(`Add a ${locale} translation.`);
    const description = translation.description;
    if (description !== undefined && description !== null && typeof description !== "string") {
      throw new Error(`The ${locale} description must be text.`);
    }
    if (typeof description === "string" && description.length > 5_000) {
      throw new Error(`The ${locale} description must be 5,000 characters or fewer.`);
    }
    return {
      locale,
      name: localizedText(translation.name, `${locale} product name`, 200),
      category: localizedText(translation.category, `${locale} category`, 100),
      description: typeof description === "string" && description.trim() ? description.trim() : null,
    };
  });

  const nameFallback = parsedTranslations.find((translation) => translation.name)?.name ?? "";
  const categoryFallback = parsedTranslations.find((translation) => translation.category)?.category ?? "";
  const translations = parsedTranslations.map((translation) => ({
    ...translation,
    name: translation.name || nameFallback,
    category: translation.category || categoryFallback,
  }));
  const nameForSlug = translations.find((translation) => translation.locale === "en")?.name
    || translations.find((translation) => translation.locale === "ar")?.name
    || translations.find((translation) => translation.locale === "ckb")?.name
    || "";
  const providedSlug = typeof value.slug === "string" ? value.slug.trim() : "";
  const slug = slugifyProductName(providedSlug)
    || slugifyProductName(nameForSlug)
    || `item-${Date.now()}`;

  return {
    slug,
    priceCents: integer(value.priceCents, "Price"),
    costPriceCents: integer(value.costPriceCents, "Cost price"),
    stock: integer(value.stock, "Stock"),
    currency,
    imageUrl,
    imageUrls,
    active: value.active,
    specifications: specifications(value.specifications),
    translations,
  };
}
