import { AMAZON_TAG_ES, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonProductVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonStoreRegion;
  partnerTag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  action: "bundle";
  country: "ES" | "US";
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonProductVariation[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: AmazonProductVariation[];
}

const MEMORY_CACHE_TTL_MS = 10 * 60 * 1000;
const ASIN_RE = /^[A-Z0-9]{10}$/;

const bundleCache = new Map<
  string,
  { expiresAt: number; data: AmazonBundleResponse }
>();
const inflightBundles = new Map<string, Promise<AmazonBundleResponse>>();

const variationCache = new Map<
  string,
  { expiresAt: number; data: AmazonVariationsResponse }
>();
const inflightVariations = new Map<string, Promise<AmazonVariationsResponse>>();

function emptyBundle(
  country: "ES" | "US" = "ES",
  partnerTag = AMAZON_TAG_ES
): AmazonBundleResponse {
  return {
    ok: false,
    action: "bundle",
    country,
    partner_tag: partnerTag,
    live: false,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

function normalizeAsins(asins?: string[]): string[] {
  if (!Array.isArray(asins)) return [];
  return Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);
}

function normalizeQueries(queries?: string[]): string[] {
  if (!Array.isArray(queries)) return [];
  return Array.from(
    new Set(
      queries
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  )
    .sort()
    .slice(0, 6);
}

export function ensureAffiliateTag(
  rawUrl: string | null | undefined,
  fallbackUrl: string,
  tag: string = AMAZON_TAG_ES
): string {
  if (!rawUrl) return fallbackUrl;
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.get("tag")) {
      parsed.searchParams.set("tag", tag);
    }
    return parsed.toString();
  } catch {
    return fallbackUrl;
  }
}

export function formatAmazonFetchedAt(iso?: string | null): string {
  if (!iso) return "";
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "";
  }
}

/**
 * Cliente deduplicado con caché en memoria hacia `amazon-products` (action: "bundle").
 * Soporta `asins` (GetItems), `search_queries` (hasta 6 SearchItems) y `variation_asin` (GetVariations).
 * Solo realiza consultas live para ES (`partner_tag: AMAZON_TAG_ES`); nunca inventa precios en US.
 */
export async function fetchAmazonBundle(
  params: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country: "ES" | "US" = params.country === "US" ? "US" : "ES";
  const partnerTag = params.partnerTag || AMAZON_TAG_ES;

  if (country !== "ES") {
    return emptyBundle("US", partnerTag);
  }

  const asins = normalizeAsins(params.asins);
  const searchQueries = normalizeQueries(params.searchQueries);
  const variationAsin =
    params.variationAsin && ASIN_RE.test(params.variationAsin.trim().toUpperCase())
      ? params.variationAsin.trim().toUpperCase()
      : "";

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return emptyBundle("ES", partnerTag);
  }

  const cacheKey = JSON.stringify({
    country,
    partnerTag,
    asins,
    searchQueries,
    variationAsin,
  });

  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const inflight = inflightBundles.get(cacheKey);
  if (inflight) {
    return inflight;
  }

  const promise = (async (): Promise<AmazonBundleResponse> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const payload: Record<string, unknown> = {
        action: "bundle",
        country: "ES",
        partner_tag: partnerTag,
      };
      if (asins.length > 0) payload.asins = asins;
      if (searchQueries.length > 0) payload.search_queries = searchQueries;
      if (variationAsin) payload.variation_asin = variationAsin;

      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        return emptyBundle("ES", partnerTag);
      }

      const raw = (await res.json()) as Partial<AmazonBundleResponse>;
      const normalized: AmazonBundleResponse = {
        ok: Boolean(raw.ok),
        action: "bundle",
        country: "ES",
        partner_tag: raw.partner_tag || partnerTag,
        live: Boolean(raw.live),
        reason: raw.reason,
        items: raw.items && typeof raw.items === "object" ? raw.items : {},
        searches:
          raw.searches && typeof raw.searches === "object" ? raw.searches : {},
        dimensions: Array.isArray(raw.dimensions) ? raw.dimensions : [],
        variations: Array.isArray(raw.variations) ? raw.variations : [],
      };

      bundleCache.set(cacheKey, {
        expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
        data: normalized,
      });

      if (variationAsin && normalized.variations.length > 0) {
        variationCache.set(`ES:${partnerTag}:${variationAsin}`, {
          expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
          data: {
            ok: true,
            live: true,
            asin: variationAsin,
            dimensions: normalized.dimensions,
            variations: normalized.variations,
          },
        });
      }

      return normalized;
    } catch {
      return emptyBundle("ES", partnerTag);
    } finally {
      clearTimeout(timeoutId);
      inflightBundles.delete(cacheKey);
    }
  })();

  inflightBundles.set(cacheKey, promise);
  return promise;
}

/**
 * Consulta deduplicada de variaciones (`GetVariations`) para un ASIN en Amazon.es
 * (packs 3/6 meses, espuma/líquido, tamaños).
 */
export async function fetchAmazonVariations(
  asin: string,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonVariationsResponse> {
  const cleanAsin = String(asin || "").trim().toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) {
    return { ok: false, live: false, asin: cleanAsin, dimensions: [], variations: [] };
  }

  const cacheKey = `ES:${partnerTag}:${cleanAsin}`;
  const cached = variationCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const inflight = inflightVariations.get(cacheKey);
  if (inflight) {
    return inflight;
  }

  const promise = (async (): Promise<AmazonVariationsResponse> => {
    try {
      const bundle = await fetchAmazonBundle({
        variationAsin: cleanAsin,
        country: "ES",
        partnerTag,
      });
      const result: AmazonVariationsResponse = {
        ok: bundle.ok,
        live: bundle.variations.length > 0,
        asin: cleanAsin,
        dimensions: bundle.dimensions,
        variations: bundle.variations,
      };
      variationCache.set(cacheKey, {
        expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
        data: result,
      });
      return result;
    } catch {
      return { ok: false, live: false, asin: cleanAsin, dimensions: [], variations: [] };
    } finally {
      inflightVariations.delete(cacheKey);
    }
  })();

  inflightVariations.set(cacheKey, promise);
  return promise;
}
