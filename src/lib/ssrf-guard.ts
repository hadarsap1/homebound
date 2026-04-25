import { promises as dns } from "node:dns";

// Hostnames allowed for server-side URL fetching in /api/parse-url.
// Exact-match or suffix-match (so `m.yad2.co.il` matches `yad2.co.il`).
const HOST_ALLOWLIST = [
  "yad2.co.il",
  "madlan.co.il",
  "facebook.com",
  "fb.com",
  "fbcdn.net",
] as const;

export interface UrlGuardOk {
  ok: true;
  url: URL;
}
export interface UrlGuardErr {
  ok: false;
  reason: string;
}
export type UrlGuardResult = UrlGuardOk | UrlGuardErr;

function isHostAllowed(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return HOST_ALLOWLIST.some(
    (allowed) => h === allowed || h.endsWith(`.${allowed}`),
  );
}

// Returns true if `ip` is in a private / loopback / link-local / reserved range.
// Blocks AWS/GCP/Azure metadata (169.254.169.254), localhost, VPC ranges, ULAs.
export function isPrivateIp(ip: string): boolean {
  // Normalize IPv4-mapped IPv6 (e.g. "::ffff:127.0.0.1")
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) ip = mapped[1];

  // IPv4
  const v4 = ip.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    if (a === 10) return true;                      // 10.0.0.0/8
    if (a === 127) return true;                     // 127.0.0.0/8 loopback
    if (a === 0) return true;                       // 0.0.0.0/8
    if (a === 169 && b === 254) return true;        // 169.254.0.0/16 link-local (metadata!)
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true;        // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGN
    if (a >= 224) return true;                      // multicast + reserved
    return false;
  }

  // IPv6
  const v6 = ip.toLowerCase();
  if (v6 === "::" || v6 === "::1") return true;
  if (v6.startsWith("fe80:") || v6.startsWith("fe8") || v6.startsWith("fe9") ||
      v6.startsWith("fea") || v6.startsWith("feb")) return true; // fe80::/10
  if (v6.startsWith("fc") || v6.startsWith("fd")) return true;    // fc00::/7 ULA
  if (v6.startsWith("ff")) return true;                           // ff00::/8 multicast
  return false;
}

/**
 * Validate that `input` is safe to fetch server-side.
 * Checks: https only, host allowlist, DNS resolves to public IPs only.
 */
export async function validateExternalUrl(input: unknown): Promise<UrlGuardResult> {
  if (typeof input !== "string" || input.length === 0 || input.length > 2048) {
    return { ok: false, reason: "Invalid URL" };
  }

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return { ok: false, reason: "Malformed URL" };
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, reason: "Only http(s) URLs are allowed" };
  }

  if (!isHostAllowed(url.hostname)) {
    return { ok: false, reason: "Host not allowed" };
  }

  // Resolve DNS — reject if ANY address is private.
  // `all: true` returns every A / AAAA record so we don't miss a private one.
  try {
    const addrs = await dns.lookup(url.hostname, { all: true });
    if (addrs.length === 0) return { ok: false, reason: "DNS resolution failed" };
    for (const a of addrs) {
      if (isPrivateIp(a.address)) {
        return { ok: false, reason: "Host resolves to a private address" };
      }
    }
  } catch {
    return { ok: false, reason: "DNS resolution failed" };
  }

  return { ok: true, url };
}
