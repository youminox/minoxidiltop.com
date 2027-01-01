"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProductRecommendation,
  AmazonStoreRegion,
  buildAmazonSearchUrl,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import {
  type AmazonBundleResponse,
  type AmazonLiveProduct,
  type AmazonProductVariation,
  ensureAffiliateTag,
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
} from "@/lib/amazon-creators-client";

interface AmazonAffiliateBoxProps {
  variant: "inline" | "showcase" | "sidebar" | "verdict" | "vs";
  sectionTitle: string;
  sectionSubtitle: string;
  products:
    | [
        AmazonProductRecommendation,
        AmazonProductRecommendation,
        AmazonProductRecommendation,
      ]
    | AmazonProductRecommendation[];
}

export function AmazonBrandButton({
  queryUS,
  queryES,
  label = "🛒 Ver en Amazon ↗",
  className = "",
}: {
  queryUS: string;
  queryES: string;
  label?: string;
  className?: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const url = buildAmazonSearchUrl(queryUS, queryES, region);

  return (
    <a
      href={url}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      className={
        className ||
        "inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-3 text-center text-xs font-black text-slate-950 shadow-sm transition"
      }
    >
      <span>{label}</span>
    </a>
  );
}

function CategoryIcon({
  type,
  size = "md",
}: {
  type: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
}) {
  const icons: Record<AmazonProductRecommendation["categoryType"], string> = {
    microneedling: "⚡",
    shampoo: "🧴",
    beard: "💈",
    supplement: "💊",
    applicator: "🎯",
    skincare: "🛡️",
    minoxidil: "🇺🇸",
  };
  const dims =
    size === "sm"
      ? "h-11 w-11 text-lg"
      : size === "lg"
        ? "h-16 w-16 text-2xl"
        : "h-12 w-12 text-xl";

  return (
    <div
      className={`flex ${dims} shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-800 border border-amber-300/70 font-bold`}
    >
      {icons[type] || "🛒"}
    </div>
  );
}

function ProductVisual({
  imageUrl,
  alt,
  categoryType,
  size = "md",
  failedImages,
  onImageError,
}: {
  imageUrl: string | null | undefined;
  alt: string;
  categoryType: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
  failedImages: Record<string, boolean>;
  onImageError: (url: string) => void;
}) {
  if (!imageUrl || failedImages[imageUrl]) {
    return <CategoryIcon type={categoryType} size={size} />;
  }

  const frameClass =
    size === "sm"
      ? "h-14 w-14 p-1"
      : size === "lg"
        ? "h-36 w-full p-3"
        : "h-20 w-20 p-1.5";

  return (
    <div
      className={`flex ${frameClass} shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        onError={() => onImageError(imageUrl)}
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
}

interface ResolvedProductState {
  product: AmazonProductRecommendation;
  liveItem: AmazonLiveProduct | null;
  alternatives: AmazonLiveProduct[];
  variations: AmazonProductVariation[];
  selectedVariation: AmazonProductVariation | null;
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean;
  isOutOfStock: boolean;
  hasLiveOffer: boolean;
  ctaUrl: string;
  fetchedAt: string | null;
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle,
  sectionSubtitle,
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [variationsByAsin, setVariationsByAsin] = useState<
    Record<string, AmazonProductVariation[]>
  >({});
  const [selectedVariationByProduct, setSelectedVariationByProduct] = useState<
    Record<string, string>
  >({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const productsKey = useMemo(
    () =>
      products
        .map((p) => `${p.id}:${p.asinES || ""}:${p.queryES || ""}`)
        .join("|"),
    [products]
  );

  // Fetch Amazon Creators API ES bundle (deduplicated & cached in memory)
  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      return;
    }

    let cancelled = false;

    const asins = products
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const searchQueries = Array.from(
      new Set(products.map((p) => p.queryES).filter(Boolean))
    ).slice(0, 6);
    const initialVariationAsin = asins[0] || undefined;

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: initialVariationAsin,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    }).then((res) => {
      if (cancelled) return;
      setBundle(res);

      if (initialVariationAsin && res.variations.length > 0) {
        setVariationsByAsin((prev) => ({
          ...prev,
          [initialVariationAsin]: res.variations,
        }));
      }

      // If bundle is live and products resolved ASINs via SearchItems, fetch variations for up to 3 resolved ASINs
      if (res.live) {
        const resolvedAsins = Array.from(
          new Set(
            products
              .map((p) => {
                if (p.asinES && res.items[p.asinES]) return p.asinES;
                return res.searches[p.queryES]?.[0]?.asin || "";
              })
              .filter(Boolean)
          )
        ).slice(0, variant === "inline" ? 1 : 3);

        for (const asin of resolvedAsins) {
          if (asin === initialVariationAsin) continue;
          fetchAmazonVariations(asin, AMAZON_TAG_ES).then((vRes) => {
            if (cancelled || !vRes.live || vRes.variations.length <= 1) return;
            setVariationsByAsin((prev) => ({
              ...prev,
              [asin]: vRes.variations,
            }));
          });
        }
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, productsKey, variant]);

  const handleImageError = (url: string) => {
    setFailedImages((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const isLiveES = region === "ES" && Boolean(bundle?.live);
  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  const resolvedProducts: ResolvedProductState[] = useMemo(() => {
    return products.map((product) => {
      const fallbackUrl = buildAmazonUrl(product, region);

      if (!isLiveES || !bundle) {
        return {
          product,
          liveItem: null,
          alternatives: [],
          variations: [],
          selectedVariation: null,
          imageUrl: null,
          priceDisplay: null,
          listPriceDisplay: null,
          savingsPercentage: null,
          inStock: false,
          isOutOfStock: false,
          hasLiveOffer: false,
          ctaUrl: fallbackUrl,
          fetchedAt: null,
        };
      }

      const searchMatches = bundle.searches[product.queryES] || [];
      const liveItem =
        (product.asinES ? bundle.items[product.asinES] : undefined) ||
        searchMatches[0] ||
        null;

      const resolvedAsin = liveItem?.asin || product.asinES || "";
      const variations =
        (resolvedAsin && variationsByAsin[resolvedAsin]) || [];

      const selectedVarAsin = selectedVariationByProduct[product.id];
      const selectedVariation =
        variations.find((v) => v.asin === selectedVarAsin) || null;

      const alternatives = searchMatches
        .filter(
          (item) =>
            item.in_stock &&
            !item.is_out_of_stock &&
            item.asin !== (selectedVariation?.asin || liveItem?.asin)
        )
        .slice(0, 2);

      const imageUrl =
        selectedVariation?.image_url ||
        liveItem?.image_large_url ||
        liveItem?.image_medium_url ||
        null;

      const priceDisplay =
        selectedVariation?.price_display ?? liveItem?.price_display ?? null;
      const listPriceDisplay =
        selectedVariation?.list_price_display ??
        liveItem?.list_price_display ??
        null;
      const savingsPercentage =
        selectedVariation?.savings_percentage ??
        liveItem?.savings_percentage ??
        null;
      const inStock = selectedVariation
        ? selectedVariation.in_stock
        : Boolean(liveItem?.in_stock);
      const isOutOfStock = selectedVariation
        ? selectedVariation.is_out_of_stock
        : Boolean(liveItem?.is_out_of_stock);

      const rawUrl =
        selectedVariation?.detail_page_url || liveItem?.detail_page_url || null;
      const ctaUrl = ensureAffiliateTag(rawUrl, fallbackUrl, AMAZON_TAG_ES);

      return {
        product,
        liveItem,
        alternatives,
        variations,
        selectedVariation,
        imageUrl,
        priceDisplay,
        listPriceDisplay,
        savingsPercentage,
        inStock,
        isOutOfStock,
        hasLiveOffer: Boolean(priceDisplay),
        ctaUrl,
        fetchedAt: liveItem?.fetched_at || null,
      };
    });
  }, [products, region, isLiveES, bundle, variationsByAsin, selectedVariationByProduct]);

  const latestFetchedAt = useMemo(() => {
    if (!isLiveES) return "";
    const timestamps = resolvedProducts
      .map((r) => r.fetchedAt)
      .filter((t): t is string => Boolean(t))
      .sort()
      .reverse();
    return timestamps[0] ? formatAmazonFetchedAt(timestamps[0]) : "";
  }, [isLiveES, resolvedProducts]);

  const primaryResolved = resolvedProducts[0];
  if (!primaryResolved) return null;

  const renderLivePriceAndStock = (item: ResolvedProductState, compact = false) => {
    if (!isLiveES) return null;

    if (item.isOutOfStock) {
      return (
        <div className="mt-2 space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 border border-amber-300 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
            <span>⚠️</span>
            <span>Temporalmente sin stock</span>
          </div>

          {!compact && item.alternatives.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-2.5 space-y-2">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-amber-900">
                Alternativas disponibles en stock en Amazon.es:
              </p>
              {item.alternatives.map((alt) => {
                const altUrl = ensureAffiliateTag(
                  alt.detail_page_url,
                  buildAmazonUrl(item.product, "ES"),
                  AMAZON_TAG_ES
                );
                return (
                  <a
                    key={alt.asin}
                    href={altUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg bg-white border border-amber-200/80 px-2.5 py-1.5 hover:border-amber-400 transition"
                  >
                    <span className="text-[11px] font-bold text-slate-800 line-clamp-1">
                      {alt.title || "Alternativa en stock"}
                    </span>
                    <span className="shrink-0 text-[11px] font-black text-emerald-700">
                      {alt.price_display ? `${alt.price_display} ↗` : "Ver ↗"}
                    </span>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (!item.priceDisplay) return null;

    return (
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span
          className={`${
            compact ? "text-sm" : "text-lg"
          } font-black text-slate-900 tracking-tight`}
        >
          {item.priceDisplay}
        </span>

        {item.listPriceDisplay && item.listPriceDisplay !== item.priceDisplay && (
          <span className="text-xs font-semibold text-slate-400 line-through">
            {item.listPriceDisplay}
          </span>
        )}

        {typeof item.savingsPercentage === "number" &&
          item.savingsPercentage > 0 && (
            <span className="inline-flex items-center rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-black text-white">
              -{item.savingsPercentage}%
            </span>
          )}

        {item.inStock && (
          <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
            ✓ En stock
          </span>
        )}
      </div>
    );
  };

  const renderVariationsSelector = (item: ResolvedProductState) => {
    if (!isLiveES || item.variations.length <= 1) return null;

    const activeAsin = item.selectedVariation?.asin || item.liveItem?.asin;

    return (
      <div className="mt-3 pt-2.5 border-t border-slate-100">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
          Elige formato / pack:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {item.variations.slice(0, 6).map((v) => {
            const isSelected = v.asin === activeAsin;
            return (
              <button
                key={v.asin}
                type="button"
                onClick={() =>
                  setSelectedVariationByProduct((prev) => ({
                    ...prev,
                    [item.product.id]: v.asin,
                  }))
                }
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400 hover:bg-amber-50"
                }`}
              >
                <span>{v.label}</span>
                {v.price_display && (
                  <span
                    className={`ml-1 ${
                      isSelected ? "text-amber-300" : "text-emerald-700"
                    }`}
                  >
                    ({v.price_display})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // 1. INLINE VARIANT (Mid-article high-CTR card)
  if (variant === "inline") {
    const primaryProduct = primaryResolved.product;

    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-8 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-amber-50/90 via-white to-amber-50/60 p-5 sm:p-6 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-950 border border-amber-400/50">
            {primaryProduct.badge}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "US"
                  ? "bg-amber-400 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title={`Ver en Amazon USA / Global (${AMAZON_TAG_US})`}
            >
              🇺🇸 US
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "ES"
                  ? "bg-amber-400 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title={`Ver en Amazon España (${AMAZON_TAG_ES})`}
            >
              🇪🇸 ES
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <ProductVisual
              imageUrl={primaryResolved.imageUrl}
              alt={primaryProduct.title}
              categoryType={primaryProduct.categoryType}
              size="md"
              failedImages={failedImages}
              onImageError={handleImageError}
            />
            <div className="min-w-0">
              <h4 className="text-base font-extrabold text-slate-900 leading-snug">
                {primaryProduct.title}
              </h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {primaryProduct.subtitle}
              </p>
              {renderLivePriceAndStock(primaryResolved)}
              {renderVariationsSelector(primaryResolved)}
              <p className="mt-1.5 text-[11px] font-bold text-amber-800">
                Disponible en {storeName} • Tag afiliado: {activeTag}
              </p>
            </div>
          </div>

          <div className="sm:shrink-0">
            <a
              href={primaryResolved.ctaUrl}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-3.5 text-sm font-black text-slate-950 shadow-sm transition hover:from-amber-300 hover:to-amber-400 hover:shadow-md"
            >
              <span>{primaryProduct.ctaLabel}</span>
              <span>↗</span>
            </a>
          </div>
        </div>

        {isLiveES && latestFetchedAt && (
          <p className="mt-3 pt-2 border-t border-amber-200/70 text-[10px] text-slate-500">
            Precio y disponibilidad en Amazon.es consultados el {latestFetchedAt}. Los precios pueden variar.
          </p>
        )}
      </aside>
    );
  }

  // 2. SIDEBAR VARIANT (Sticky right column on article pages)
  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-amber-50/80 to-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            🛒 Top Complementos en {storeName}
          </span>
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200">
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${
                region === "US" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇺🇸 US
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer ${
                region === "ES" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇪🇸 ES
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {resolvedProducts.map((item) => (
            <div
              key={item.product.id}
              className="rounded-xl border border-amber-200/80 bg-white p-3.5 shadow-2xs"
            >
              <div className="flex items-start gap-2.5">
                {item.imageUrl && !failedImages[item.imageUrl] && (
                  <ProductVisual
                    imageUrl={item.imageUrl}
                    alt={item.product.title}
                    categoryType={item.product.categoryType}
                    size="sm"
                    failedImages={failedImages}
                    onImageError={handleImageError}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <span className="inline-block text-[10px] font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    {item.product.badge}
                  </span>
                  <h4 className="mt-1.5 text-xs font-extrabold text-slate-900 leading-snug">
                    {item.product.title}
                  </h4>
                  {renderLivePriceAndStock(item, true)}
                </div>
              </div>
              <a
                href={item.ctaUrl}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-black text-slate-950 transition hover:bg-amber-300"
              >
                <span>Ver en {storeName}</span>
                <span>↗</span>
              </a>
            </div>
          ))}
        </div>

        <p className="mt-3 text-[10px] text-slate-500 leading-tight text-center">
          Enlaces oficiales de Afiliado de Amazon ({activeTag}).
          {isLiveES && latestFetchedAt
            ? ` Precios Amazon.es consultados el ${latestFetchedAt}.`
            : ""}
        </p>
      </div>
    );
  }

  // 3. SHOWCASE / VERDICT / VS VARIANTS (Full comparison grid + Tarjetas / Tabla Comparativa toggle)
  return (
    <section
      aria-label="Selección de productos recomendados en Amazon"
      className="my-12 rounded-3xl border-2 border-amber-400/80 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 sm:p-8 text-white shadow-xl"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
            🛒 Selección Verificada MinoxidilTop.com · Disponible en {storeName}
          </span>
          <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            {sectionSubtitle}
          </p>
        </div>

        {/* Controls: View Mode Toggle (Tarjetas / Tabla Comparativa) + Store Switcher */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-center">
          <div
            className="rounded-xl bg-white/10 p-1 border border-white/15 text-xs flex items-center gap-1"
            role="group"
            aria-label="Modo de visualización"
          >
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                viewMode === "cards"
                  ? "bg-emerald-400 text-slate-950 shadow-2xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              🗂️ Tarjetas
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                viewMode === "table"
                  ? "bg-emerald-400 text-slate-950 shadow-2xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              📊 Tabla Comparativa
            </button>
          </div>

          <div className="rounded-xl bg-white/10 p-1 border border-white/15 text-xs flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                region === "US"
                  ? "bg-amber-400 text-slate-950 shadow-2xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              🇺🇸 Amazon.com
            </button>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                region === "ES"
                  ? "bg-amber-400 text-slate-950 shadow-2xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
          </div>
        </div>
      </div>

      {viewMode === "table" ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/15 bg-white text-slate-900 shadow-lg">
          <table className="min-w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="px-4 py-3.5 font-extrabold">Producto</th>
                <th className="px-4 py-3.5 font-extrabold">Ventaja Clave</th>
                <th className="px-4 py-3.5 font-extrabold">
                  {isLiveES ? "Precio (Amazon.es)" : `Tienda (${storeName})`}
                </th>
                <th className="px-4 py-3.5 font-extrabold">Disponibilidad</th>
                <th className="px-4 py-3.5 font-extrabold text-right">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {resolvedProducts.map((item, idx) => (
                <tr
                  key={item.product.id}
                  className={idx === 0 ? "bg-amber-50/60" : "bg-white"}
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <ProductVisual
                        imageUrl={item.imageUrl}
                        alt={item.product.title}
                        categoryType={item.product.categoryType}
                        size="sm"
                        failedImages={failedImages}
                        onImageError={handleImageError}
                      />
                      <div>
                        <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 mb-1">
                          {item.product.badge}
                        </span>
                        <div className="font-extrabold text-slate-900 leading-snug">
                          {item.product.title}
                        </div>
                        {item.variations.length > 1 && isLiveES && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {item.variations.slice(0, 4).map((v) => {
                              const activeAsin =
                                item.selectedVariation?.asin ||
                                item.liveItem?.asin;
                              const isSel = v.asin === activeAsin;
                              return (
                                <button
                                  key={v.asin}
                                  type="button"
                                  onClick={() =>
                                    setSelectedVariationByProduct((prev) => ({
                                      ...prev,
                                      [item.product.id]: v.asin,
                                    }))
                                  }
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold border cursor-pointer ${
                                    isSel
                                      ? "bg-slate-900 text-white border-slate-900"
                                      : "bg-slate-100 text-slate-700 border-slate-200"
                                  }`}
                                >
                                  {v.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700 max-w-xs">
                    {item.product.features[0] || item.product.subtitle}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {isLiveES && item.priceDisplay ? (
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-black text-slate-900">
                            {item.priceDisplay}
                          </span>
                          {typeof item.savingsPercentage === "number" &&
                            item.savingsPercentage > 0 && (
                              <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                                -{item.savingsPercentage}%
                              </span>
                            )}
                        </div>
                        {item.listPriceDisplay &&
                          item.listPriceDisplay !== item.priceDisplay && (
                            <span className="text-[11px] text-slate-400 line-through">
                              {item.listPriceDisplay}
                            </span>
                          )}
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500">
                        Consultar en {storeName}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {isLiveES && item.isOutOfStock ? (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                        ⚠️ Temporalmente sin stock
                      </span>
                    ) : isLiveES && item.inStock ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                        ✓ En stock
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-600">
                        Ver oferta en {storeName}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <a
                      href={item.ctaUrl}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-black transition shadow-2xs ${
                        idx === 0
                          ? "bg-amber-400 hover:bg-amber-300 text-slate-950"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      <span>{item.product.ctaLabel}</span>
                      <span>↗</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {resolvedProducts.map((item, index) => {
            const isFeatured = index === 0;
            const { product } = item;

            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between rounded-2xl p-5 transition ${
                  isFeatured
                    ? "bg-gradient-to-b from-amber-50 to-white text-slate-900 border-2 border-amber-400 shadow-lg"
                    : "bg-white text-slate-900 border border-slate-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        isFeatured
                          ? "bg-amber-400 text-slate-950"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {product.badge}
                    </span>
                  </div>

                  {/* Official HD photo in white frame (ES live) or fallback icon */}
                  {item.imageUrl && !failedImages[item.imageUrl] ? (
                    <div className="mt-3">
                      <ProductVisual
                        imageUrl={item.imageUrl}
                        alt={product.title}
                        categoryType={product.categoryType}
                        size="lg"
                        failedImages={failedImages}
                        onImageError={handleImageError}
                      />
                      <h3 className="mt-3 text-base font-extrabold text-slate-900 leading-snug">
                        {product.title}
                      </h3>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-start gap-3">
                      <CategoryIcon type={product.categoryType} />
                      <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                        {product.title}
                      </h3>
                    </div>
                  )}

                  {renderLivePriceAndStock(item)}
                  {renderVariationsSelector(item)}

                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    {product.subtitle}
                  </p>

                  <ul className="mt-3.5 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-700">
                    {product.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <span className="text-emerald-600 font-extrabold">
                          ✓
                        </span>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100">
                  <a
                    href={item.ctaUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-black transition shadow-xs ${
                      isFeatured
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    <span>{product.ctaLabel}</span>
                    <span>↗</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-5 text-center text-[11px] text-slate-400">
        * En calidad de Afiliado de Amazon, MinoxidilTop.com obtiene ingresos
        por las compras adscritas que cumplen los requisitos aplicables sin
        costo adicional para ti ({activeTag} en {storeName}).
        {isLiveES && latestFetchedAt
          ? ` Precios y disponibilidad en Amazon.es consultados el ${latestFetchedAt}; sujetos a cambios.`
          : ""}
      </p>
    </section>
  );
}
