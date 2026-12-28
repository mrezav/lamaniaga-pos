export type ReportPreset = "today" | "7d" | "30d" | "this_month" | "custom";
export interface ReportDateRange {
    preset: ReportPreset;
    from: string; /** Format YYYY-MM-DD sesuai tanggal lokal/toko */
    to: string;
}

// src/utils/date.ts
export type DatePreset =
    | "today"
    | "yesterday"
    | "this_week"
    | "this_month"
    | "this_year"
    | "all";

export function getPresetDateRange(preset: DatePreset) {
    if (preset === "all") {
        return {
            startDate: "",
            endDate: "",
        };
    }

    const start = new Date();
    const end = new Date();

    switch (preset) {
        case "today":
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            break;
        case "yesterday":
            start.setDate(start.getDate() - 1);
            start.setHours(0, 0, 0, 0);
            end.setDate(end.getDate() - 1);
            end.setHours(23, 59, 59, 999);
            break;
        case "this_week":
            const day = start.getDay();
            const diff = start.getDate() - day + (day === 0 ? -6 : 1);
            start.setDate(diff);
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            break;
        case "this_month":
            start.setDate(1);
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            break;
        case "this_year": // <-- Tambahkan logika ini
            start.setMonth(0, 1); // Bulan 0 (Januari), Tanggal 1
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999); // Sampai detik ini di akhir hari
            break;
    }

    return {
        startDate: start.toISOString(),
        endDate: end.toISOString(),
    };
}

export const formatters = {
    date: new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
    }),

    dateFull: new Intl.DateTimeFormat("id-ID", {
        dateStyle: "full",
    }),

    dateTime: new Intl.DateTimeFormat("id-ID", {
        dateStyle: "short",
        timeStyle: "short",
    }),

    longDateTime: new Intl.DateTimeFormat("id-ID", {
        dateStyle: "full",
        timeStyle: "short",
    }),

    shortDate: new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }),

    time: new Intl.DateTimeFormat("id-ID", {
        timeStyle: "short",
    }),
};

export function formatDate(
    value: string | null | undefined,
    formatter: Intl.DateTimeFormat,
) {
    if (!value) return "";

    return formatter.format(new Date(value));
}

// Mengubah objek Date menjadi string format YYYY-MM-DD berdasarkan kalender lokal runtime
function formatLocalDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Memecah string YYYY-MM-DD menjadi angka tahun, bulan, dan tanggal lalu membuat new Date(year, month - 1, day) di waktu lokal.
function parseLocalDateOnly(dateStr: string): Date {
    const [yearStr, monthStr, dayStr] = dateStr.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    const day = Number(dayStr);
    return new Date(year, month - 1, day);
}

// Menghasilkan objek ReportDateRange untuk pilihan cepat (today, 7d, 30d, this_month) berdasarkan tanggal acuan (secara default hari ini).
export function getDateRangeByPreset(
    preset: Exclude<ReportPreset, "custom">,
    referenceDate: Date = new Date(),
): ReportDateRange {
    const end = new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate(),
    );
    const start = new Date(end);

    switch (preset) {
        case "today":
            break;
        case "7d":
            start.setDate(end.getDate() - 6);
            break;
        case "30d":
            start.setDate(end.getDate() - 29);
            break;
        case "this_month":
            start.setDate(1);
            break;
    }

    return {
        preset,
        from: formatLocalDate(start),
        to: formatLocalDate(end),
    };
}

// Mengubah dua string tanggal from dan to menjadi sepasang objek Date: startDate (00:00:00.000 di hari from) dan endDate (23:59:59.999 di hari to).
export function toDateRangeBounds(
    from: string,
    to: string,
): {
    startDate: Date;
    endDate: Date;
} {
    const parsedFrom = parseLocalDateOnly(from);
    const parsedTo = parseLocalDateOnly(to);

    const startDate = new Date(
        parsedFrom.getFullYear(),
        parsedFrom.getMonth(),
        parsedFrom.getDate(),
        0,
        0,
        0,
        0,
    );

    const endDate = new Date(
        parsedTo.getFullYear(),
        parsedTo.getMonth(),
        parsedTo.getDate(),
        23,
        59,
        59,
        999,
    );

    return { startDate, endDate };
}

export function toDateRangeIsoBounds(
    from: string,
    to: string,
): {
    startIso: string;
    endIso: string;
} {
    const { startDate, endDate } = toDateRangeBounds(from, to);

    return {
        startIso: startDate.toISOString(),
        endIso: endDate.toISOString(),
    };
}
