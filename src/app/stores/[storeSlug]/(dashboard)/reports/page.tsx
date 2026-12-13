import { ReportsView } from "@/features/report/components/ReportsView";

interface ReportsPageProps {
    params: Promise<{ storeSlug: string }>;
}

export default async function ReportsPage({ params }: ReportsPageProps) {
    const { storeSlug } = await params;

    return <ReportsView storeSlug={storeSlug} />;
}
