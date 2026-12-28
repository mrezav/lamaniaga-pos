import {
    pgTable,
    uuid,
    text,
    timestamp,
    uniqueIndex,
    index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { stores } from "./stores"; // sesuaikan path import
import { users } from "./users";

export const customers = pgTable(
    "customers",
    {
        id: uuid("id").defaultRandom().primaryKey().notNull(),
        storeId: uuid("store_id")
            .notNull()
            .references(() => stores.id, { onDelete: "cascade" }),
        name: text("name").notNull(),
        phone: text("phone"),
        email: text("email"),
        address: text("address"),
        notes: text("notes"), // catatan khusus (misal: langganan, preferensi, dll)
        createdAt: timestamp("created_at", {
            withTimezone: true,
            mode: "string",
        })
            .defaultNow()
            .notNull(),
        updatedAt: timestamp("updated_at", {
            withTimezone: true,
            mode: "string",
        })
            .defaultNow()
            .$onUpdate(() => sql`now()`)
            .notNull(),
        deletedAt: timestamp("deleted_at", {
            withTimezone: true,
            mode: "string",
        }),
        modifiedBy: uuid("modified_by").references(() => users.id, {
            onDelete: "set null",
        }),
    },
    (table) => [
        // Mempercepat pencarian pelanggan per toko di kasir
        index("customers_store_id_idx").on(table.storeId),
        index("customers_store_name_idx").on(table.storeId, table.name),

        // Mencegah nomor HP duplikat dalam satu toko (toko lain boleh sama)
        uniqueIndex("customers_store_phone_unique_idx")
            .on(table.storeId, table.phone)
            .where(sql`${table.phone} IS NOT NULL AND ${table.phone} <> ''`),
    ],
);

export type CustomerRow = typeof customers.$inferSelect;
export type NewCustomer = Omit<typeof customers.$inferInsert, "id">;
export type UpdateCustomer = Partial<
    Omit<NewCustomer, "storeId" | "createdAt">
>;
