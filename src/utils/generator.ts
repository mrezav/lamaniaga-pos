import { customAlphabet } from "nanoid";
import { randomInt } from "node:crypto";

export function generateRandomCode(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 9; i++) {
        result += chars.charAt(randomInt(0, chars.length));
    }
    return result;
}

const PHONETIC_WORDS = [
    "NEXA",
    "ALFA",
    "ZEST",
    "VECT",
    "NASA",
    "ZETA",
    "AXIS",
    "APEX",
    "CORE",
    "FLUX",
    "SPARK",
    "ECHO",
    "CYAN",
    "ONYX",
    "RYTH",
    "VIBE",
];

export function generateInvoiceId(counter?: number): string {
    const now = new Date();
    const year = String(now.getFullYear()).slice(-2);
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const dateStr = `${year}${month}${day}`;

    const randomIndex = Math.floor(Math.random() * PHONETIC_WORDS.length);
    const word = PHONETIC_WORDS[randomIndex];

    let suffix: string;
    if (counter !== undefined) {
        suffix = String(counter % 10000).padStart(4, "0");
    } else {
        suffix = String(Math.floor(1000 + Math.random() * 9000));
    }

    return `INV/${dateStr}/${word}-${suffix}`;
}

export function generateSku(productName: string, productMerk: string): string {
    const cleanProduct = productName
        .replace(/[^a-zA-Z0-9]/g, "")
        .substring(0, 2)
        .toUpperCase();
    const cleanMerk = productMerk
        .replace(/[^a-zA-Z0-9]/g, "")
        .substring(0, 2)
        .toUpperCase();

    const nanoid = customAlphabet("1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ", 5);
    const randomStr = nanoid();

    return `${cleanProduct}-${cleanMerk}-${randomStr}`;
}
