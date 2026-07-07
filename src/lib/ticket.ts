import { randomBytes } from "crypto";

// Human-friendly tracking code like "SBIC-7F3K9Q". Ambiguous characters
// (0/O, 1/I/L) are excluded so students can read it back over the phone.
// 6 chars from a 31-char alphabet ≈ 887M combinations — plenty for a club,
// and the DB unique constraint catches the astronomically rare collision.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function generateTicketCode(): string {
  const bytes = randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `SBIC-${code}`;
}
