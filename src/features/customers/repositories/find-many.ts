import { db } from "@/db";
import { customers } from "@/db/schema";
import { and, asc, count, desc, eq, ilike, isNull, or, SQL } from "drizzle-orm";
import { findCustomersParams } from "../types/customer";

export async function findCustomersByStoreId({
    storeId,
    search = "",
    page = 1,
    limit = 10,
    sortBy = "name",
    sortOrder = "desc",
}: findCustomersParams) {
    const conditions: (SQL | undefined)[] = [
        eq(customers.storeId, storeId),
        isNull(customers.deletedAt),
    ];
    if (search) {
        conditions.push(
            or(
                ilike(customers.name, `%${search}%`),
                ilike(customers.phone, `%${search}%`),
                ilike(customers.email, `%${search}%`),
            ),
        );
    }

    const whereClause = and(...conditions);

    // Versi penyederhanaan dari ternary
    const column = sortBy === "name" ? customers.name : customers.createdAt;
    const orderClause = sortOrder === "desc" ? desc(column) : asc(column);

    // Jika kolom yang bisa di sort banyak, gunakan versi map lebih skalable
    // const sortableColumns = {
    //     name: customers.name,
    //     createdAt: customers.createdAt,
    // } as const;
    // const column =
    //     sortableColumns[sortBy as keyof typeof sortableColumns] ??
    //     customers.createdAt;
    // const orderClause = sortOrder === "asc" ? asc(column) : desc(column);

    const offset = (page - 1) * limit;

    const [data, totalCount] = await Promise.all([
        db.query.customers.findMany({
            where: whereClause,
            orderBy: [orderClause],
            limit: limit,
            offset: offset,
        }),
        db.select({ countItems: count() }).from(customers).where(whereClause),
    ]);

    const totalItems = totalCount[0]?.countItems || 0;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    return {
        items: data,
        pagination: {
            page,
            limit,
            totalItems,
            totalPages,
        },
    };
}
