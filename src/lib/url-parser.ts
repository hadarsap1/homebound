// Extracted URL parsing utilities — used by /api/parse-url/route.ts and unit tests

export function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

export function extractMeta(html: string, property: string): string | null {
  const r1 = new RegExp(
    `<meta[^>]*(?:property|name)=["']${property}["'][^>]*content=["']([^"']+)["']`,
    "i"
  );
  const r2 = new RegExp(
    `<meta[^>]*content=["']([^"']+)["'][^>]*(?:property|name)=["']${property}["']`,
    "i"
  );
  const raw = r1.exec(html)?.[1] || r2.exec(html)?.[1] || null;
  return raw ? decodeEntities(raw) : null;
}

export function extractOgTags(html: string) {
  return {
    title: extractMeta(html, "og:title"),
    description: extractMeta(html, "og:description"),
    image: extractMeta(html, "og:image"),
    url: extractMeta(html, "og:url"),
  };
}

export function isLoginPage(html: string): boolean {
  return (
    /login_form|loginbutton|"login"|Log\s*In/i.test(html.slice(0, 30000)) &&
    !/listing|marketplace|product/i.test(html.slice(0, 10000))
  );
}

export function stripHtml(html: string): string {
  let text = html.replace(/<script[\s\S]*?<\/script>/gi, " ");
  text = text.replace(/<style[\s\S]*?<\/style>/gi, " ");
  text = text.replace(/<[^>]+>/g, " ");
  text = decodeEntities(text);
  text = text.replace(/\s+/g, " ");
  return text.slice(0, 200000);
}

export function extractAddress(
  title: string | null,
  description: string | null,
  text: string,
  isYad2: boolean,
  isMadlan: boolean,
  isFacebook: boolean = false
): string | null {
  const sources = [title, description].filter(Boolean) as string[];

  if (isFacebook) {
    const desc = description || "";
    const cityMatch = desc.match(
      /(?:^|[\s,;])ב([\u0590-\u05FF]{2,}\s*[\u0590-\u05FF]*)\s*[,،.]?\s/
    );
    const streetCityMatch = desc.match(
      /([\u0590-\u05FFa-zA-Z\s']{2,}\s+\d{1,4})\s*,\s*([\u0590-\u05FFa-zA-Z\s']+)/
    );
    if (streetCityMatch) return streetCityMatch[0].trim();
    if (cityMatch) return cityMatch[1].trim();

    if (title) {
      const parts = title.split("|").map((p) => p.trim());
      const filtered = parts.filter(
        (p) => !/^facebook$/i.test(p) && p.length > 0
      );
      if (filtered.length >= 2) {
        const postTitle = filtered[filtered.length - 1];
        const postCityMatch = postTitle.match(
          /(?:^|[\s,;])ב([\u0590-\u05FF]{2,}\s*[\u0590-\u05FF]*)/
        );
        if (postCityMatch) return postCityMatch[1].trim();
      }
    }
    return null;
  }

  if (isYad2 || isMadlan) {
    for (const s of sources) {
      const beforePipe = s.split("|")[0].trim();
      const parts = beforePipe.split(",").map((p) => p.trim());
      if (parts.length >= 3) {
        if (/\d/.test(parts[1])) {
          return parts.slice(1).join(", ");
        }
        return parts.join(", ");
      }
      if (parts.length === 2 && /\d/.test(parts[0])) {
        return beforePipe;
      }
    }
  }

  for (const s of sources) {
    const streetCity = s.match(
      /([\u0590-\u05FFa-zA-Z\s']{2,}\s+\d{1,4})\s*,\s*([\u0590-\u05FFa-zA-Z\s']+)/
    );
    if (streetCity) return streetCity[0].trim();

    const street = s.match(
      /(?:רחוב|רח'|סמטת|שדרות|דרך)\s+[\u0590-\u05FF\s']+\s*\d{1,4}/
    );
    if (street) return street[0].trim();
  }

  const textAddr = text.match(
    /(?:כתובת|address)[:\s]*([\u0590-\u05FFa-zA-Z0-9\s,'.]+?)(?:\s{2,}|$)/i
  );
  if (textAddr) return textAddr[1].trim().slice(0, 100);

  return null;
}

export function extractPrice(corpus: string): number | null {
  const patterns: RegExp[] = [
    /₪\s*([\d,]+(?:\.\d+)?)/,
    /([\d,]+(?:\.\d+)?)\s*₪/,
    /([\d,]+(?:\.\d+)?)\s*(?:ש"ח|ש״ח|שקל|שקלים|shekel|NIS|ILS)/i,
    /מחיר[:\s]+([\d,]+)/,
    /price[:\s]+([\d,]+)/i,
    /([\d.]+)\s*מיליון/,
  ];

  for (const pat of patterns) {
    const match = corpus.match(pat);
    if (match) {
      const numStr = match[1].replace(/,/g, "");
      let num = parseFloat(numStr);
      if (pat.source.includes("מיליון") && num < 100) {
        num = num * 1000000;
      }
      if (num >= 100000 && num <= 50000000) return num;
    }
  }
  return null;
}

export function extractRooms(corpus: string): number | null {
  const patterns: RegExp[] = [
    /(\d+(?:[.,]\d)?)\s*חדרי?ם/,
    /חדרי?ם[:\s]+([\d.]+)/,
    /חד['׳][:\s]*([\d.]+)/,
    /(\d+(?:\.\d)?)\s*(?:rooms?|beds?|bedrooms?)\b/i,
    /(?:rooms?|bedrooms?)[:\s]+(\d+(?:\.\d)?)/i,
  ];

  for (const pat of patterns) {
    const match = corpus.match(pat);
    if (match) {
      const n = parseFloat(match[1].replace(",", "."));
      if (n > 0 && n <= 20) return n;
    }
  }
  return null;
}

export function extractBaths(corpus: string): number | null {
  const patterns: RegExp[] = [
    /(\d+(?:\.5)?)\s*(?:אמבטי(?:ות|ה)?|מקלחות|שירותים)/,
    /(?:אמבטי(?:ות|ה)?|מקלחות)[:\s]+(\d+(?:\.5)?)/,
    /(\d+(?:\.5)?)\s*(?:bath(?:room)?s?)\b/i,
    /(?:bath(?:room)?s?)[:\s]+(\d+(?:\.5)?)/i,
  ];

  for (const pat of patterns) {
    const match = corpus.match(pat);
    if (match) {
      const n = parseFloat(match[1]);
      if (n > 0 && n <= 10) return n;
    }
  }
  return null;
}

export function extractSqm(corpus: string): number | null {
  const patterns: RegExp[] = [
    /(\d+)\s*(?:מ"ר|מ״ר|מטר|m²|sqm)/i,
    /שטח[:\s]+(\d+)/,
    /area[:\s]+(\d+)/i,
    /(\d+)\s*sq\.?\s*m/i,
    /גודל(?:\s*הנכס)?[:\s]+(\d+)/,
  ];

  for (const pat of patterns) {
    const match = corpus.match(pat);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n >= 10 && n <= 2000) return n;
    }
  }
  return null;
}

export function extractFloor(corpus: string): number | null {
  const patterns: RegExp[] = [
    /קומ[הת][:\s]+(\d+)/,
    /קומת\s*קרקע/,
    /floor[:\s]+(\d+)/i,
    /(\d+)(?:st|nd|rd|th)\s*floor/i,
    /קומ[הת]\s+(\d+)\s*(?:מתוך|מ-|\/)/,
  ];

  for (const pat of patterns) {
    const match = corpus.match(pat);
    if (match) {
      if (pat.source.includes("קרקע") && match) return 0;
      const n = parseInt(match[1], 10);
      if (n >= 0 && n <= 100) return n;
    }
  }
  return null;
}

export function extractBoolean(corpus: string, pattern: RegExp): boolean {
  return pattern.test(corpus);
}

export function extractPhones(corpus: string): string | null {
  const patterns: RegExp[] = [
    /(?:^|[\s,;:(])?(05\d[- ]?\d{3}[- ]?\d{4})(?:[\s,;:)]|$)/g,
    /(?:^|[\s,;:(])?(0[2-9][- ]?\d{7})(?:[\s,;:)]|$)/g,
    /(\+972[- ]?(?:5\d|[2-9])[- ]?\d{3}[- ]?\d{4})(?:[\s,;:)]|$)/g,
    /(972[- ]?(?:5\d|[2-9])[- ]?\d{3}[- ]?\d{4})(?:[\s,;:)]|$)/g,
  ];

  const phones = new Set<string>();

  for (const pat of patterns) {
    let match;
    while ((match = pat.exec(corpus)) !== null) {
      let phone = match[1].replace(/[- ]/g, "");
      if (phone.startsWith("+972")) {
        phone = "0" + phone.slice(4);
      } else if (phone.startsWith("972") && phone.length >= 11) {
        phone = "0" + phone.slice(3);
      }
      if (/^0[2-9]/.test(phone)) {
        if (phone.length === 10 && phone.startsWith("05")) {
          phone = phone.slice(0, 3) + "-" + phone.slice(3, 6) + "-" + phone.slice(6);
          phones.add(phone);
        } else if (phone.length === 9 && /^0[2-9]/.test(phone) && !phone.startsWith("05")) {
          phone = phone.slice(0, 2) + "-" + phone.slice(2);
          phones.add(phone);
        }
      }
    }
  }

  if (phones.size === 0) return null;
  return Array.from(phones).slice(0, 3).join(", ");
}
