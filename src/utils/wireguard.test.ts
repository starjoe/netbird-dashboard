import { afterEach, describe, expect, it, vi } from "vitest";
import { generateKeypair } from "./wireguard";

describe("WireGuard browser keys", () => {
  afterEach(() => vi.restoreAllMocks());

  it("matches the X25519 example in RFC 7748 section 6.1", () => {
    const input = Buffer.from(
      "77076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c2a",
      "hex",
    );
    vi.spyOn(crypto, "getRandomValues").mockReturnValueOnce(
      new Uint8Array(input),
    );

    const keys = generateKeypair();
    expect(Buffer.from(keys.publicKey, "base64").toString("hex")).toBe(
      "8520f0098930a754748b7ddcb43ef75a0dbf3a0d26381af4eba4a98eaa9b4e6a",
    );
    expect(Buffer.from(keys.privateKey, "base64").toString("hex")).toBe(
      "70076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c6a",
    );
  });

  it("generates fresh, padded Base64 keys for each connection", () => {
    const keys = generateKeypair();
    for (const key of [keys.privateKey, keys.publicKey]) {
      expect(key).toMatch(/^[A-Za-z0-9+/]{43}=$/);
      expect(atob(key)).toHaveLength(32);
    }
    const next = generateKeypair();
    expect(next.publicKey).not.toEqual(keys.publicKey);
    expect(next.privateKey).not.toEqual(keys.privateKey);
  });
});
