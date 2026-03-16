import { NextRequest, NextResponse } from "next/server";
import {
  extractOgTags,
  isLoginPage,
  stripHtml,
  extractAddress,
  extractPrice,
  extractRooms,
  extractBaths,
  extractSqm,
  extractFloor,
  extractBoolean,
  extractPhones,
} from "@/lib/url-parser";

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (!url) {
      return NextResponse.json({ error: "URL required" }, { status: 400 });
    }

    const empty = {
      address: "",
      price: null,
      bedrooms: null,
      baths: null,
      sqm: null,
      floor: null,
      parking: false,
      elevator: false,
      images: [] as string[],
      source_url: url,
      raw_title: "",
      raw_description: "",
    };

    // Determine site type
    const isFacebook = /facebook\.com|fb\.com|fbcdn/i.test(url);
    const isYad2 = /yad2\.co\.il/i.test(url);
    const isMadlan = /madlan\.co\.il/i.test(url);

    // Fetch with appropriate headers
    let html = "";
    try {
      html = await fetchPage(url, isFacebook);
    } catch {
      return NextResponse.json({ ...empty, error: "Could not fetch page" });
    }

    if (!html || html.length < 100) {
      return NextResponse.json({ ...empty, error: "Empty response from page" });
    }

    // Check if Facebook returned a login page
    if (isFacebook && isLoginPage(html)) {
      // Try extracting from whatever OG tags Facebook still provides
      const ogData = extractOgTags(html);
      return NextResponse.json({
        ...empty,
        address: ogData.title || "",
        raw_title: ogData.title || "",
        raw_description: ogData.description || "",
        images: ogData.image ? [ogData.image] : [],
        error: ogData.title
          ? "Limited data from Facebook. Review and complete manually."
          : "Facebook requires login. Please add details manually.",
      });
    }

    // Extract OG tags
    const og = extractOgTags(html);

    // Try JSON-LD structured data first (most reliable)
    const jsonLd = extractJsonLd(html);

    // Build text corpus for regex matching (OG + visible text)
    const textContent = stripHtml(html);
    const corpus = [
      og.title || "",
      og.description || "",
      textContent,
    ].join("\n");

    // Extract all fields with priority: JSON-LD > OG tags > regex on HTML
    const address =
      jsonLd.address ||
      extractAddress(og.title, og.description, textContent, isYad2, isMadlan, isFacebook) ||
      og.title ||
      "";

    const price =
      jsonLd.price || extractPrice(corpus);

    const bedrooms =
      jsonLd.bedrooms || extractRooms(corpus);

    const baths =
      jsonLd.baths || extractBaths(corpus);

    const sqm =
      jsonLd.sqm || extractSqm(corpus);

    const floor =
      jsonLd.floor ?? extractFloor(corpus);

    const parking =
      jsonLd.parking ?? extractBoolean(corpus, /חניה|חנייה|חנית|חניות|parking|מקום\s*חניה/i);

    const elevator =
      jsonLd.elevator ?? extractBoolean(corpus, /מעלית|elevator|lift/i);

    const contact_phone = extractPhones(corpus);

    // Collect images
    const images: string[] = [];
    if (og.image) images.push(og.image);
    // Additional OG images
    const ogImages = html.matchAll(
      /(?:property|name)=["']og:image["'][^>]*content=["']([^"']+)["']|content=["']([^"']+)["'][^>]*(?:property|name)=["']og:image["']/gi
    );
    for (const m of ogImages) {
      const src = m[1] || m[2];
      if (src && !images.includes(src)) images.push(src);
    }
    // JSON-LD images
    if (jsonLd.images) {
      for (const img of jsonLd.images) {
        if (!images.includes(img)) images.push(img);
      }
    }

    return NextResponse.json({
      address,
      price,
      bedrooms,
      baths,
      sqm,
      floor,
      parking,
      elevator,
      contact_phone,
      images: images.slice(0, 8),
      source_url: url,
      raw_title: og.title || "",
      raw_description: og.description || "",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to parse URL" },
      { status: 500 }
    );
  }
}

// --- Fetch helper (not extracted since it uses server-side fetch) ---

async function fetchPage(url: string, isFacebook: boolean): Promise<string> {
  const headers: Record<string, string> = {
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "he-IL,he;q=0.9,en-US;q=0.8,en;q=0.7",
  };

  if (isFacebook) {
    headers["User-Agent"] =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
  } else {
    headers["User-Agent"] =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
  }

  const res = await fetch(url, {
    headers,
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

// --- JSON-LD (kept here since it's only used by the route) ---

interface JsonLdResult {
  address: string | null;
  price: number | null;
  bedrooms: number | null;
  baths: number | null;
  sqm: number | null;
  floor: number | null;
  parking: boolean | null;
  elevator: boolean | null;
  images: string[] | null;
}

function extractJsonLd(html: string): JsonLdResult {
  const result: JsonLdResult = {
    address: null,
    price: null,
    bedrooms: null,
    baths: null,
    sqm: null,
    floor: null,
    parking: null,
    elevator: null,
    images: null,
  };

  const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const data = JSON.parse(match[1]);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        parseJsonLdItem(item, result);
        if (item["@graph"] && Array.isArray(item["@graph"])) {
          for (const sub of item["@graph"]) {
            parseJsonLdItem(sub, result);
          }
        }
      }
    } catch {
      // Invalid JSON-LD, skip
    }
  }
  return result;
}

function parseJsonLdItem(item: Record<string, unknown>, result: JsonLdResult) {
  const type = String(item["@type"] || "").toLowerCase();

  if (
    /realestate|product|residence|apartment|house|singlefamily|offer|place/i.test(type) ||
    item.address ||
    item.numberOfRooms
  ) {
    if (!result.address) {
      const addr = item.address;
      if (typeof addr === "string") {
        result.address = addr;
      } else if (addr && typeof addr === "object") {
        const a = addr as Record<string, unknown>;
        const parts = [a.streetAddress, a.addressLocality, a.addressRegion]
          .filter(Boolean)
          .map(String);
        if (parts.length) result.address = parts.join(", ");
      }
      if (!result.address && item.name) {
        result.address = String(item.name);
      }
    }

    if (!result.price) {
      const price =
        item.price || (item.offers as Record<string, unknown>)?.price;
      if (price) {
        const n = parseFloat(String(price).replace(/[,\s]/g, ""));
        if (!isNaN(n) && n > 1000) result.price = n;
      }
    }

    if (!result.bedrooms) {
      const rooms = item.numberOfRooms || item.bedrooms || item.numberOfBedrooms;
      if (rooms) {
        const n = parseFloat(String(rooms));
        if (!isNaN(n)) result.bedrooms = n;
      }
    }

    if (!result.baths) {
      const baths = item.numberOfBathroomsTotal || item.numberOfBathrooms;
      if (baths) {
        const n = parseFloat(String(baths));
        if (!isNaN(n)) result.baths = n;
      }
    }

    if (!result.sqm) {
      const area = item.floorSize || item.area;
      if (area) {
        const val = typeof area === "object" ? (area as Record<string, unknown>).value : area;
        const n = parseFloat(String(val).replace(/[,\s]/g, ""));
        if (!isNaN(n) && n > 5 && n < 10000) result.sqm = n;
      }
    }

    if (!result.images) {
      const img = item.image || item.photo;
      if (img) {
        if (Array.isArray(img)) {
          result.images = img
            .map((i) => (typeof i === "string" ? i : (i as Record<string, unknown>)?.url || (i as Record<string, unknown>)?.contentUrl))
            .filter(Boolean)
            .map(String)
            .slice(0, 8);
        } else if (typeof img === "string") {
          result.images = [img];
        }
      }
    }
  }
}
