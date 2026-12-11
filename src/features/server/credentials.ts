import { createHash, randomBytes } from "node:crypto";

/** The caller sends the token once via a secure cookie; persist the hash only. */
export function issueCredential(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashCredential(token) };
}
export function hashCredential(token: string): string {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error("Invalid credential");
  return createHash("sha256").update(token, "ascii").digest("hex");
}
