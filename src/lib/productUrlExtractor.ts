export interface ExtractedProductData {
  status: "ok" | "blocked" | "no_fabric_found" | "invalid_url" | "fetch_error";
  title?: string;
  priceTl?: number;
  fabricText?: string;
  errorMessage?: string;
}

const MAX_HTML_BYTES = 1_200_000;

const BOT_GATE_PATTERNS = [
  /cf-browser-verification/i,
  /challenges\.cloudflare\.com/i,
  /attention required!\s*\|\s*cloudflare/i,
  /just a moment\.\.\./i,
  /enable javascript and cookies to continue/i,
  /access denied/i,
  /px-captcha/i,
  /datadome/i,
  /incapsula/i,
];

const FIBER_OR_CARE_PATTERN =
  /(pamuk|polyester|viskon|viscose|akrilik|acrylic|keten|linen|kenevir|hemp|rami|ramie|yün|yun|wool|merinos|merino|kaşmir|kasmir|cashmere|alpaka|alpaca|moher|mohair|angora|elastan|elastane|spandex|lycra|poliamid|polyamide|naylon|nylon|modal|lyocell|tencel|ipek|silk|bambu|bamboo|cotton|cupro|kupro|asetat|acetate|triasetat|triacetate|poliüretan|poliuretan|polyurethane|polipropilen|polypropylene|rpet|kumaş|kumas|materyal|içerik|icerik|composition|fabric|material|yıkama|yikama|%\s*\d{1,3}|\d{1,3}\s*%)/i;

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /\.localhost$/i,
  /^0\.0\.0\.0$/,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^\[?::1\]?$/,
  /^\[?fc/i,
  /^\[?fd/i,
  /^\[?fe80:/i,
];

export function validatePublicProductUrl(rawUrl: string): URL | null {
  let trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (!hostname || !hostname.includes(".")) {
      return null;
    }
    if (PRIVATE_HOST_PATTERNS.some((re) => re.test(hostname))) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, num: string) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 && code < 65536
        ? String.fromCharCode(code)
        : " ";
    });
}

function extractMetaContent(html: string, attrName: string, attrValue: string): string | undefined {
  const escapedVal = attrValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+${attrName}=["']${escapedVal}["'][^>]+content=["']([^"']+)["']`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+${attrName}=["']${escapedVal}["']`,
      "i"
    ),
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match?.[1]) {
      return decodeHtmlEntities(match[1]).trim();
    }
  }
  return undefined;
}

function parseNumericPrice(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 10_000_000) {
    return Math.round(value);
  }
  if (typeof value === "string") {
    const cleaned = value.trim().replace(/[^\d.,]/g, "");
    if (!cleaned) return undefined;
    // "1.899,90" -> "1899.90" ; "1,899.90" -> "1899.90" ; "899,00" -> "899.00"
    let normalized = cleaned;
    if (cleaned.includes(".") && cleaned.includes(",")) {
      normalized =
        cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")
          ? cleaned.replace(/\./g, "").replace(",", ".")
          : cleaned.replace(/,/g, "");
    } else if (cleaned.includes(",")) {
      const parts = cleaned.split(",");
      normalized = parts[1]?.length === 2 ? cleaned.replace(",", ".") : cleaned.replace(/,/g, "");
    } else if (cleaned.includes(".")) {
      const parts = cleaned.split(".");
      normalized = parts[1]?.length === 3 ? cleaned.replace(/\./g, "") : cleaned;
    }
    const num = Number(normalized);
    if (Number.isFinite(num) && num >= 10 && num <= 10_000_000) {
      return Math.round(num);
    }
  }
  return undefined;
}

interface JsonLdProductInfo {
  title?: string;
  priceTl?: number;
  snippets: string[];
}

function collectJsonLdProducts(html: string): JsonLdProductInfo {
  const result: JsonLdProductInfo = { snippets: [] };
  const scriptRe = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;

  const visitNode = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) visitNode(item);
      return;
    }
    const obj = node as Record<string, unknown>;
    if (Array.isArray(obj["@graph"])) {
      visitNode(obj["@graph"]);
    }
    const typeVal = obj["@type"];
    const isProduct =
      typeVal === "Product" ||
      (Array.isArray(typeVal) && typeVal.includes("Product"));

    if (isProduct) {
      if (typeof obj.name === "string" && !result.title) {
        result.title = decodeHtmlEntities(obj.name).trim();
      }
      if (typeof obj.material === "string") {
        result.snippets.push(`Materyal: ${decodeHtmlEntities(obj.material).trim()}`);
      }
      if (typeof obj.description === "string") {
        result.snippets.push(decodeHtmlEntities(obj.description).trim());
      }
      if (Array.isArray(obj.additionalProperty)) {
        for (const prop of obj.additionalProperty) {
          if (prop && typeof prop === "object") {
            const p = prop as Record<string, unknown>;
            if (typeof p.name === "string" && typeof p.value === "string") {
              result.snippets.push(`${p.name}: ${p.value}`);
            }
          }
        }
      }
      const offers = Array.isArray(obj.offers) ? obj.offers[0] : obj.offers;
      if (offers && typeof offers === "object" && !result.priceTl) {
        const offerObj = offers as Record<string, unknown>;
        const currency = String(offerObj.priceCurrency ?? "").toUpperCase();
        if (!currency || currency === "TRY" || currency === "TL") {
          const parsedPrice =
            parseNumericPrice(offerObj.price) ?? parseNumericPrice(offerObj.lowPrice);
          if (parsedPrice) {
            result.priceTl = parsedPrice;
          }
        }
      }
    }
  };

  while ((match = scriptRe.exec(html)) !== null) {
    const rawJson = match[1]?.trim();
    if (!rawJson) continue;
    try {
      visitNode(JSON.parse(rawJson));
    } catch {
      // Malformed JSON-LD script block, skip cleanly
    }
  }

  return result;
}

function extractRelevantBodySnippets(html: string): string[] {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ");

  const withBreaks = withoutScripts
    .replace(/<\/(p|div|li|tr|h[1-6]|section|article|dd|dt|br)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const decoded = decodeHtmlEntities(withBreaks);
  const lines = decoded
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 6 && line.length <= 500);

  const relevant: string[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    if (FIBER_OR_CARE_PATTERN.test(line)) {
      const key = line.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        relevant.push(line);
        if (relevant.length >= 25) break;
      }
    }
  }

  return relevant;
}

async function readBoundedText(response: Response): Promise<string> {
  if (!response.body) {
    return (await response.text()).slice(0, MAX_HTML_BYTES);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let total = 0;
  let output = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      output += decoder.decode(value, { stream: true });
      if (total >= MAX_HTML_BYTES) {
        await reader.cancel();
        break;
      }
    }
    output += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  return output;
}

export async function extractProductFromPublicUrl(rawUrl: string): Promise<ExtractedProductData> {
  const parsedUrl = validatePublicProductUrl(rawUrl);
  if (!parsedUrl) {
    return {
      status: "invalid_url",
      errorMessage: "Lütfen geçerli bir mağaza ürün linki girin (ör. https://...).",
    };
  }

  let response: Response;
  try {
    response = await fetch(parsedUrl.toString(), {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(9000),
      headers: {
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7",
        "User-Agent": "LabelHunterBot/1.0 (+https://label-hunter-nine.vercel.app)",
      },
    });
  } catch {
    return {
      status: "fetch_error",
      errorMessage:
        "Ürün sayfasına ulaşılamadı. Sayfadaki kumaş içeriği metnini kopyalayıp aşağıya yapıştırabilirsin.",
    };
  }

  if (response.status === 401 || response.status === 403 || response.status === 429 || response.status === 503) {
    return {
      status: "blocked",
      errorMessage:
        "Bu mağaza sayfası otomatik okumaya kapalı. Ürün açıklamasındaki kumaş bilgisini kopyalayıp aşağıdaki alana yapıştırarak anında analiz edebilirsin.",
    };
  }

  if (!response.ok) {
    return {
      status: "fetch_error",
      errorMessage:
        "Ürün sayfası açılamadı. Linkin doğru olduğundan emin ol veya kumaş metnini doğrudan yapıştır.",
    };
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType && !/(text\/html|application\/xhtml|text\/plain)/i.test(contentType)) {
    return {
      status: "invalid_url",
      errorMessage: "Bu bağlantı bir ürün web sayfası gibi görünmüyor.",
    };
  }

  const html = await readBoundedText(response);

  if (BOT_GATE_PATTERNS.some((re) => re.test(html))) {
    return {
      status: "blocked",
      errorMessage:
        "Bu mağaza otomatik erişim koruması kullanıyor. Ürün sayfasındaki kumaş içeriğini kopyalayıp aşağıya yapıştırarak saniyeler içinde analiz edebilirsin.",
    };
  }

  const jsonLd = collectJsonLdProducts(html);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaTitle =
    jsonLd.title ||
    extractMetaContent(html, "property", "og:title") ||
    extractMetaContent(html, "name", "twitter:title") ||
    (titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, " ").trim() : undefined);

  const metaDescription =
    extractMetaContent(html, "property", "og:description") ||
    extractMetaContent(html, "name", "description");

  let priceTl = jsonLd.priceTl;
  if (!priceTl) {
    const metaCurrency = (
      extractMetaContent(html, "property", "product:price:currency") ||
      extractMetaContent(html, "property", "og:price:currency") ||
      ""
    ).toUpperCase();
    if (!metaCurrency || metaCurrency === "TRY" || metaCurrency === "TL") {
      const metaAmount =
        extractMetaContent(html, "property", "product:price:amount") ||
        extractMetaContent(html, "property", "og:price:amount");
      priceTl = parseNumericPrice(metaAmount);
    }
  }

  const bodySnippets = extractRelevantBodySnippets(html);
  const combinedParts = [
    metaTitle ? `Ürün: ${metaTitle}` : "",
    metaDescription ? `Özet: ${metaDescription}` : "",
    ...jsonLd.snippets,
    ...bodySnippets,
  ].filter(Boolean);

  const fabricText = combinedParts.join("\n").slice(0, 5500);

  if (!fabricText || !FIBER_OR_CARE_PATTERN.test(fabricText)) {
    return {
      status: "no_fabric_found",
      title: metaTitle?.slice(0, 120),
      priceTl,
      errorMessage:
        "Sayfa açıldı ancak kumaş içeriği (ör. %70 Pamuk) otomatik okunamadı. Ürün sayfasındaki 'Materyal / Kumaş' kısmını kopyalayıp aşağıya yapıştırabilirsin.",
    };
  }

  return {
    status: "ok",
    title: metaTitle?.slice(0, 120),
    priceTl,
    fabricText,
  };
}
