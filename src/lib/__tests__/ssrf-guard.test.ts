import { describe, it, expect } from "vitest";
import { isPrivateIp } from "../ssrf-guard";

describe("isPrivateIp", () => {
  describe("IPv4 — must reject", () => {
    it.each([
      "10.0.0.1",
      "10.255.255.255",
      "127.0.0.1",
      "127.1.2.3",
      "0.0.0.0",
      "169.254.169.254", // AWS / GCP / Azure metadata
      "169.254.0.1",
      "172.16.0.1",
      "172.20.5.5",
      "172.31.255.255",
      "192.168.1.1",
      "100.64.0.1", // Carrier-grade NAT
      "224.0.0.1", // multicast
      "255.255.255.255",
    ])("blocks %s", (ip) => {
      expect(isPrivateIp(ip)).toBe(true);
    });
  });

  describe("IPv4 — must allow", () => {
    it.each([
      "8.8.8.8",
      "1.1.1.1",
      "172.15.255.255", // just below private range
      "172.32.0.1", // just above private range
      "192.167.255.255",
      "192.169.0.0",
      "100.63.255.255",
      "100.128.0.0",
    ])("allows %s", (ip) => {
      expect(isPrivateIp(ip)).toBe(false);
    });
  });

  describe("IPv6 — must reject", () => {
    it.each([
      "::",
      "::1",
      "fe80::1",
      "fc00::1",
      "fd12:3456:789a::1",
      "ff02::1", // multicast
      "::ffff:127.0.0.1", // IPv4-mapped loopback
      "::ffff:169.254.169.254", // IPv4-mapped metadata
    ])("blocks %s", (ip) => {
      expect(isPrivateIp(ip)).toBe(true);
    });
  });

  describe("IPv6 — must allow", () => {
    it.each([
      "2606:4700:4700::1111", // Cloudflare
      "2001:4860:4860::8888", // Google DNS
      "::ffff:8.8.8.8",
    ])("allows %s", (ip) => {
      expect(isPrivateIp(ip)).toBe(false);
    });
  });
});
