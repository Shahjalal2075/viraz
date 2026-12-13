import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";

const ROUNDS = 12;

export function hashPassword(plain) {
  return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

// A real bcrypt hash of a random string. Used to keep login timing similar
// when the account does not exist (so attackers cannot probe which users exist).
export const DUMMY_HASH =
  "$2b$12$wIHjR4jl/jdEtN.xkqepIOFKihhfUqHNNmq679gnhwE2UcownxDpa";

// Easy to read out loud: no 0/O, 1/l/I
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateTempPassword(length = 10) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[randomInt(ALPHABET.length)];
  }
  return out;
}
