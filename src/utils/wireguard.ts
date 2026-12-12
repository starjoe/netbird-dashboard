import { x25519 } from "@noble/curves/ed25519.js";

export interface WireguardKeypair {
  publicKey: string;
  privateKey: string;
}

export function generateKeypair(): WireguardKeypair {
  const secret = crypto.getRandomValues(new Uint8Array(32));
  // WireGuard stores the clamped scalar itself (RFC 7748, section 5).
  secret[0] &= 248;
  secret[31] = (secret[31] & 127) | 64;

  const publicKey = x25519.getPublicKey(secret);
  return {
    publicKey: btoa(String.fromCharCode(...publicKey)),
    privateKey: btoa(String.fromCharCode(...secret)),
  };
}
