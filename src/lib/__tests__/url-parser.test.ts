import { describe, it, expect } from "vitest";
import {
  decodeEntities,
  extractMeta,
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
} from "../url-parser";

// ─── decodeEntities ────────────────────────────────────────────

describe("decodeEntities", () => {
  it("decodes hex entities (&#xHEX;)", () => {
    expect(decodeEntities("&#x5E9;&#x5DC;&#x5D5;&#x5DD;")).toBe("שלום");
  });

  it("decodes decimal entities (&#DEC;)", () => {
    expect(decodeEntities("&#1513;&#1500;&#1493;&#1501;")).toBe("שלום");
  });

  it("decodes named entities", () => {
    expect(decodeEntities("&amp; &lt; &gt; &quot; &#39; &nbsp;")).toBe("& < > \" '  ");
  });

  it("handles mixed entities in real OG content", () => {
    const input = "&#x5D3;&#x5D9;&#x5E8;&#x5D4; &#x5DC;&#x5DE;&#x5DB;&#x5D9;&#x5E8;&#x5D4;";
    const result = decodeEntities(input);
    expect(result).toBe("דירה למכירה");
  });

  it("returns plain text unchanged", () => {
    expect(decodeEntities("Hello World 123")).toBe("Hello World 123");
  });
});

// ─── extractMeta ────────────────────────────────────────────────

describe("extractMeta", () => {
  it("extracts meta with property then content", () => {
    const html = `<meta property="og:title" content="My Title">`;
    expect(extractMeta(html, "og:title")).toBe("My Title");
  });

  it("extracts meta with content then property", () => {
    const html = `<meta content="My Title" property="og:title">`;
    expect(extractMeta(html, "og:title")).toBe("My Title");
  });

  it("decodes entities in meta content", () => {
    const html = `<meta property="og:title" content="&#x5D3;&#x5D9;&#x5E8;&#x5D4;">`;
    expect(extractMeta(html, "og:title")).toBe("דירה");
  });

  it("returns null for missing meta", () => {
    const html = `<meta property="og:description" content="desc">`;
    expect(extractMeta(html, "og:title")).toBeNull();
  });

  it("handles single quotes in meta tags", () => {
    const html = `<meta property='og:title' content='Test'>`;
    expect(extractMeta(html, "og:title")).toBe("Test");
  });
});

// ─── extractOgTags ────────────────────────────────────────────────

describe("extractOgTags", () => {
  it("extracts all OG tags", () => {
    const html = `
      <meta property="og:title" content="Title Here">
      <meta property="og:description" content="Description Here">
      <meta property="og:image" content="https://example.com/img.jpg">
      <meta property="og:url" content="https://example.com/page">
    `;
    const og = extractOgTags(html);
    expect(og.title).toBe("Title Here");
    expect(og.description).toBe("Description Here");
    expect(og.image).toBe("https://example.com/img.jpg");
    expect(og.url).toBe("https://example.com/page");
  });

  it("returns nulls for missing tags", () => {
    const og = extractOgTags("<html><body>Hello</body></html>");
    expect(og.title).toBeNull();
    expect(og.description).toBeNull();
    expect(og.image).toBeNull();
    expect(og.url).toBeNull();
  });
});

// ─── isLoginPage ────────────────────────────────────────────────

describe("isLoginPage", () => {
  it("detects Facebook login page", () => {
    const html = `<form id="login_form"><input name="email"><button>Log In</button></form>`;
    expect(isLoginPage(html)).toBe(true);
  });

  it("does not flag a listing page with login elements", () => {
    const html = `<div class="listing"><h1>Product listing</h1><a href="/login">Log In</a></div>`;
    expect(isLoginPage(html)).toBe(false);
  });

  it("returns false for normal content", () => {
    const html = `<html><body><h1>Welcome to my site</h1></body></html>`;
    expect(isLoginPage(html)).toBe(false);
  });
});

// ─── stripHtml ────────────────────────────────────────────────

describe("stripHtml", () => {
  it("removes scripts, styles and tags", () => {
    const html = `
      <script>alert('hi')</script>
      <style>.foo { color: red }</style>
      <p>Hello <b>world</b></p>
    `;
    const text = stripHtml(html);
    expect(text).not.toContain("alert");
    expect(text).not.toContain(".foo");
    expect(text).toContain("Hello");
    expect(text).toContain("world");
  });

  it("decodes HTML entities in text", () => {
    const html = `<p>Price: 1,500,000 &#x20AA;</p>`;
    const text = stripHtml(html);
    expect(text).toContain("₪");
  });

  it("collapses whitespace", () => {
    const html = `<p>Hello     World</p>`;
    const text = stripHtml(html);
    expect(text).not.toContain("     ");
  });
});

// ─── extractAddress ────────────────────────────────────────────

describe("extractAddress", () => {
  describe("Yad2 format", () => {
    it("extracts address from Yad2 title with type prefix", () => {
      const result = extractAddress(
        "דירה, הרצל 15, נווה שרון, תל מונד | yad2",
        null, "", true, false
      );
      expect(result).toBe("הרצל 15, נווה שרון, תל מונד");
    });

    it("extracts 2-part address", () => {
      const result = extractAddress(
        "הרצל 15, תל אביב | yad2",
        null, "", true, false
      );
      expect(result).toBe("הרצל 15, תל אביב");
    });
  });

  describe("Facebook format", () => {
    it("extracts city from description with ב prefix", () => {
      const result = extractAddress(
        "Group Name | Post | Facebook",
        "דירת 4 חדרים בתל מונד למכירה",
        "", false, false, true
      );
      expect(result).toBe("תל מונד");
    });

    it("extracts street+city from description", () => {
      const result = extractAddress(
        "Group Name | Facebook",
        "דירה ברחוב הרצל 15, תל אביב למכירה",
        "", false, false, true
      );
      expect(result).toContain("הרצל 15");
      expect(result).toContain("תל אביב");
    });

    it("returns null when no location in Facebook post", () => {
      const result = extractAddress(
        "Group Name | Facebook",
        "מישהו מכיר דירה טובה?",
        "", false, false, true
      );
      expect(result).toBeNull();
    });
  });

  describe("generic format", () => {
    it("extracts street+city from title", () => {
      const result = extractAddress(
        "רחוב הרצל 15, תל אביב",
        null, "", false, false
      );
      expect(result).toContain("הרצל 15");
      expect(result).toContain("תל אביב");
    });

    it("extracts labeled address from text", () => {
      const result = extractAddress(
        null, null,
        "כתובת: בן גוריון 42, רמת גן  פרטים נוספים",
        false, false
      );
      expect(result).toContain("בן גוריון 42");
    });

    it("extracts street pattern with prefix", () => {
      const result = extractAddress(
        "רחוב ויצמן 22", null, "", false, false
      );
      expect(result).toBe("רחוב ויצמן 22");
    });
  });
});

// ─── extractPrice ────────────────────────────────────────────

describe("extractPrice", () => {
  it("extracts ₪ prefix price", () => {
    expect(extractPrice("מחיר: ₪1,500,000")).toBe(1500000);
  });

  it("extracts ₪ suffix price", () => {
    expect(extractPrice("1,500,000 ₪")).toBe(1500000);
  });

  it("extracts שקל price", () => {
    expect(extractPrice('1,800,000 ש"ח')).toBe(1800000);
  });

  it("extracts million format", () => {
    expect(extractPrice("1.5 מיליון")).toBe(1500000);
  });

  it("extracts labeled price", () => {
    expect(extractPrice("מחיר: 2,000,000")).toBe(2000000);
  });

  it("rejects too-small price", () => {
    expect(extractPrice("₪500")).toBeNull();
  });

  it("rejects too-large price", () => {
    expect(extractPrice("₪100,000,000")).toBeNull();
  });

  it("returns null when no price", () => {
    expect(extractPrice("דירה יפה בתל אביב")).toBeNull();
  });
});

// ─── extractRooms ────────────────────────────────────────────

describe("extractRooms", () => {
  it("extracts Hebrew rooms", () => {
    expect(extractRooms("4 חדרים")).toBe(4);
  });

  it("extracts half rooms", () => {
    expect(extractRooms("3.5 חדרים")).toBe(3.5);
  });

  it("extracts rooms with comma decimal", () => {
    expect(extractRooms("4,5 חדרים")).toBe(4.5);
  });

  it("extracts labeled rooms", () => {
    expect(extractRooms("חדרים: 5")).toBe(5);
  });

  it("extracts English rooms", () => {
    expect(extractRooms("3 bedrooms")).toBe(3);
  });

  it("rejects unrealistic count", () => {
    expect(extractRooms("25 חדרים")).toBeNull();
  });

  it("returns null when no rooms", () => {
    expect(extractRooms("דירה למכירה")).toBeNull();
  });
});

// ─── extractBaths ────────────────────────────────────────────

describe("extractBaths", () => {
  it("extracts Hebrew baths", () => {
    expect(extractBaths("2 אמבטיות")).toBe(2);
  });

  it("extracts single bath", () => {
    expect(extractBaths("1 אמבטיה")).toBe(1);
  });

  it("extracts English baths", () => {
    expect(extractBaths("2 bathrooms")).toBe(2);
  });

  it("returns null when no baths", () => {
    expect(extractBaths("דירה למכירה")).toBeNull();
  });
});

// ─── extractSqm ────────────────────────────────────────────

describe("extractSqm", () => {
  it('extracts מ"ר', () => {
    expect(extractSqm('80 מ"ר')).toBe(80);
  });

  it("extracts מ״ר (Hebrew geresh)", () => {
    expect(extractSqm("100 מ״ר")).toBe(100);
  });

  it("extracts m²", () => {
    expect(extractSqm("120 m²")).toBe(120);
  });

  it("extracts sqm", () => {
    expect(extractSqm("90 sqm")).toBe(90);
  });

  it("extracts labeled sqm", () => {
    expect(extractSqm("שטח: 110")).toBe(110);
  });

  it("rejects too small", () => {
    expect(extractSqm("5 מ״ר")).toBeNull();
  });

  it("returns null when no sqm", () => {
    expect(extractSqm("דירה למכירה")).toBeNull();
  });
});

// ─── extractFloor ────────────────────────────────────────────

describe("extractFloor", () => {
  it("extracts Hebrew floor", () => {
    expect(extractFloor("קומה: 3")).toBe(3);
  });

  it("extracts ground floor (קומת קרקע)", () => {
    expect(extractFloor("קומת קרקע")).toBe(0);
  });

  it("extracts English floor", () => {
    expect(extractFloor("floor: 5")).toBe(5);
  });

  it("extracts ordinal floor", () => {
    expect(extractFloor("3rd floor")).toBe(3);
  });

  it("extracts floor with total", () => {
    expect(extractFloor("קומה 4 מתוך 8")).toBe(4);
  });

  it("returns null when no floor", () => {
    expect(extractFloor("דירה למכירה")).toBeNull();
  });
});

// ─── extractBoolean ────────────────────────────────────────────

describe("extractBoolean", () => {
  it("detects parking (Hebrew)", () => {
    expect(extractBoolean("חניה צמודה", /חניה|חנייה|parking/i)).toBe(true);
  });

  it("detects elevator", () => {
    expect(extractBoolean("מעלית בבניין", /מעלית|elevator/i)).toBe(true);
  });

  it("returns false when not found", () => {
    expect(extractBoolean("דירה למכירה", /חניה|parking/i)).toBe(false);
  });
});

// ─── extractPhones ────────────────────────────────────────────

describe("extractPhones", () => {
  it("extracts mobile phone 05X-XXXXXXX", () => {
    expect(extractPhones("טלפון: 050-1234567 ")).toBe("050-123-4567");
  });

  it("extracts mobile without dashes", () => {
    expect(extractPhones("ליצירת קשר 0501234567 ")).toBe("050-123-4567");
  });

  it("extracts +972 format", () => {
    expect(extractPhones("call +972-50-1234567 ")).toBe("050-123-4567");
  });

  it("extracts 972 format (without +)", () => {
    expect(extractPhones("call 972501234567 ")).toBe("050-123-4567");
  });

  it("extracts landline", () => {
    expect(extractPhones("טלפון: 09-1234567 ")).toBe("09-1234567");
  });

  it("extracts multiple phones", () => {
    const result = extractPhones("טלפון: 050-1234567 או 052-7654321 ");
    expect(result).toContain("050-123-4567");
    expect(result).toContain("052-765-4321");
  });

  it("deduplicates same phone in different formats", () => {
    const result = extractPhones("050-1234567 or +972-50-1234567 ");
    expect(result).toBe("050-123-4567");
  });

  it("returns null when no phones", () => {
    expect(extractPhones("דירה למכירה בתל אביב")).toBeNull();
  });

  it("limits to 3 phones", () => {
    const text = "050-1111111 052-2222222 053-3333333 054-4444444 ";
    const result = extractPhones(text);
    const phones = result!.split(", ");
    expect(phones.length).toBeLessThanOrEqual(3);
  });
});
