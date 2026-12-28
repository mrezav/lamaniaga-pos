import { StoreSettings } from "@/features/store/types/store-settings";
import { ProductListItem } from "../types";
import { ProductCard } from "./ProductCard";
import EmptySection from "@/components/shared/EmptySection";
import { DEFAULT_CURRENCY } from "@/types";

interface Props {
    items: ProductListItem[];
    handleDetail: (id: string) => void;
    handleEdit: (id: string) => void;
    handleDelete: (id: string) => void;
    isDeleting: boolean;
    settings: StoreSettings | null;
}
export default function ProductGrid({
    items,
    handleDetail,
    handleEdit,
    handleDelete,
    isDeleting,
    settings,
}: Props) {
    if (items.length < 1) {
        return <EmptySection></EmptySection>;
    }
    const currencyCode = settings?.currencyCode ?? DEFAULT_CURRENCY;
    return (
        <div className="grid grid-cols-2 gap-x-2 gap-y-4 md:grid-cols-3 lg:grid-cols-4 xl:gap-x-4">
            {items.map((item) => (
                <ProductCard
                    key={item.id}
                    item={item}
                    handleDetail={handleDetail}
                    handleDelete={handleDelete}
                    handleEdit={handleEdit}
                    isDeleting={isDeleting}
                    currencyCode={currencyCode}
                ></ProductCard>
            ))}
        </div>
    );
}
