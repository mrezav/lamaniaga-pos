import { db } from "@/db";
import { storeMembers, stores } from "@/db/schema";
import { generateRandomCode } from "@/utils";
import { eq } from "drizzle-orm";
import { checkExistingJoinCode } from "./find-one";

export async function setJoinCode(storeId: string, code: string) {
    return db
        .update(stores)
        .set({ joinCode: code })
        .where(eq(stores.id, storeId));
}

export async function applyCode(userId: string, storeId: string) {
    return db.insert(storeMembers).values({
        userId,
        storeId: storeId,
        role: "cashier",
        status: "pending",
    });
}

export async function reApplyCode(id: string) {
    return db
        .update(storeMembers)
        .set({ status: "pending", updatedAt: new Date().toISOString() })
        .where(eq(storeMembers.id, id));
}

export const generateJoinStoreCode = async () => {
    let joinCode = "";
    let isUnique = false;
    let attempts = 0;

    // Ensure the generated code is unique in the stores table
    while (!isUnique && attempts < 10) {
        joinCode = generateRandomCode();
        const existing = await checkExistingJoinCode(joinCode);

        if (!existing) {
            isUnique = true;
        }
        attempts++;
    }

    if (!isUnique) {
        throw new Error("Gagal membuat kode unik. Silakan coba lagi.");
    }
    return joinCode;
};
