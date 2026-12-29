import crypto from "crypto";

/**
 * Create a SHA-256 hex digest for a raw token before persistence.
 * @param {string} token Raw token.
 * @returns {string} Hex digest.
 */
export const hashToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

/**
 * Compare a raw token against a stored SHA-256 digest without leaking timing.
 * @param {string} token Raw token.
 * @param {string} storedHash Stored hex digest.
 * @returns {boolean}
 */
export const tokenMatchesHash = (token, storedHash) => {
  if (!token || !storedHash) return false;
  const candidate = Buffer.from(hashToken(token));
  const expected = Buffer.from(String(storedHash));
  return (
    candidate.length === expected.length &&
    crypto.timingSafeEqual(candidate, expected)
  );
};
