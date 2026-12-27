// "use client";

// import { useState, useMemo, useDeferredValue, useCallback } from "react";
// import { User, Check, ChevronsUpDown, X, UserPlus, Search } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//     Dialog,
//     DialogContent,
//     DialogHeader,
//     DialogTitle,
// } from "@/components/ui/dialog";
// import { cn } from "@/lib/utils";
// import { useCartStore } from "../store/useCartStore";
// import { useCustomers } from "@/features/customers/hooks/use-cutomers";

// interface CustomerSelectorProps {
//     storeSlug: string;
//     onQuickAdd?: () => void;
// }

// export function CustomerSelector({
//     storeSlug,
//     onQuickAdd,
// }: CustomerSelectorProps) {
//     const [open, setOpen] = useState(false);
//     const [search, setSearch] = useState("");

//     // 1. Tunda proses filter agar ketikan & scroll tetap mulus
//     const deferredSearch = useDeferredValue(search);

//     // 2. Gunakan selector Zustand agar tidak re-render saat item cart lain berubah
//     const selectedCustomer = useCartStore((state) => state.selectedCustomer);
//     const setSelectedCustomer = useCartStore(
//         (state) => state.setSelectedCustomer,
//     );

//     const { data, isLoading } = useCustomers({ storeSlug });

//     // 3. Stabilkan referensi array di dalam useMemo
//     const filteredCustomers = useMemo(() => {
//         const customers = data?.items ?? [];
//         const keyword = deferredSearch.trim().toLowerCase();

//         if (!keyword) return customers.slice(0, 10);

//         return customers
//             .filter(
//                 (c) =>
//                     c.name.toLowerCase().includes(keyword) ||
//                     (c.phone && c.phone.toLowerCase().includes(keyword)),
//             )
//             .slice(0, 10);
//     }, [data?.items, deferredSearch]);

//     const handleSelect = useCallback(
//         (customer: { id: string; name: string; phone: string | null }) => {
//             setSelectedCustomer({
//                 id: customer.id,
//                 name: customer.name,
//                 phone: customer.phone,
//             });
//             setOpen(false);
//             setSearch("");
//         },
//         [setSelectedCustomer],
//     );

//     const handleClear = useCallback(
//         (e: React.MouseEvent) => {
//             e.stopPropagation();
//             setSelectedCustomer(null);
//         },
//         [setSelectedCustomer],
//     );

//     return (
//         <div className="flex items-center gap-1.5">
//             <div className="relative w-full">
//                 <Button
//                     type="button"
//                     variant="outline"
//                     onClick={() => setOpen(true)}
//                     className={cn(
//                         "w-full justify-start font-normal h-10 px-3",
//                         selectedCustomer ? "pr-9" : "pr-9", // beri ruang agar teks tidak nabrak ikon kanan
//                     )}
//                 >
//                     <span className="flex items-center gap-2 truncate w-full">
//                         <User className="h-4 w-4 shrink-0 text-muted-foreground" />
//                         {selectedCustomer ? (
//                             <span className="truncate font-medium">
//                                 {selectedCustomer.name}
//                                 {selectedCustomer.phone && (
//                                     <span className="text-muted-foreground font-normal ml-1.5 text-xs">
//                                         · {selectedCustomer.phone}
//                                     </span>
//                                 )}
//                             </span>
//                         ) : (
//                             <span className="text-muted-foreground">
//                                 Pelanggan Umum (Opsional)
//                             </span>
//                         )}
//                     </span>
//                 </Button>

//                 {selectedCustomer ? (
//                     <button
//                         type="button"
//                         onClick={handleClear}
//                         title="Hapus pilihan pelanggan"
//                         className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-sm text-muted-foreground hover:text-destructive hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
//                     >
//                         <X className="h-4 w-4" />
//                     </button>
//                 ) : (
//                     <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50" />
//                 )}
//             </div>

//             {/* {selectedCustomer && (
//                 <Button
//                     type="button"
//                     variant="ghost"
//                     size="icon"
//                     className="h-10 w-10 shrink-0 text-muted-foreground hover:text-destructive"
//                     onClick={handleClear}
//                     title="Hapus pilihan pelanggan"
//                 >
//                     <X className="h-4 w-4" />
//                 </Button>
//             )} */}

//             <Dialog open={open} onOpenChange={setOpen}>
//                 <DialogContent className="sm:max-w-sm p-4 gap-3">
//                     <DialogHeader>
//                         <DialogTitle className="text-base">
//                             Pilih Pelanggan
//                         </DialogTitle>
//                     </DialogHeader>

//                     <div className="relative">
//                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                         <Input
//                             placeholder="Cari nama atau no. HP..."
//                             value={search}
//                             onChange={(e) => setSearch(e.target.value)}
//                             className="pl-9"
//                             autoFocus
//                         />
//                     </div>

//                     {/* 4. Tambahkan overscroll-contain agar scroll tidak bocor ke halaman belakang */}
//                     <div className="max-h-60 overflow-y-auto overscroll-contain space-y-1">
//                         {isLoading ? (
//                             <p className="py-6 text-center text-xs text-muted-foreground">
//                                 Memuat pelanggan...
//                             </p>
//                         ) : filteredCustomers.length === 0 ? (
//                             <p className="py-6 text-center text-xs text-muted-foreground">
//                                 Pelanggan tidak ditemukan.
//                             </p>
//                         ) : (
//                             filteredCustomers.map((customer) => {
//                                 const isSelected =
//                                     selectedCustomer?.id === customer.id;
//                                 return (
//                                     <button
//                                         key={customer.id}
//                                         type="button"
//                                         onClick={() => handleSelect(customer)}
//                                         className={cn(
//                                             // 5. Hapus transition-colors agar hover instan tanpa delay
//                                             "w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
//                                             isSelected && "bg-muted",
//                                         )}
//                                     >
//                                         <Check
//                                             className={cn(
//                                                 "h-4 w-4 shrink-0",
//                                                 isSelected
//                                                     ? "opacity-100 text-primary"
//                                                     : "opacity-0",
//                                             )}
//                                         />
//                                         <div className="flex flex-col truncate">
//                                             <span className="font-medium truncate">
//                                                 {customer.name}
//                                             </span>
//                                             {customer.phone && (
//                                                 <span className="text-xs text-muted-foreground">
//                                                     {customer.phone}
//                                                 </span>
//                                             )}
//                                         </div>
//                                     </button>
//                                 );
//                             })
//                         )}
//                     </div>

//                     {onQuickAdd && (
//                         <div className="border-t pt-2">
//                             <Button
//                                 type="button"
//                                 variant="ghost"
//                                 size="sm"
//                                 className="w-full justify-start text-xs font-medium text-primary"
//                                 onClick={() => {
//                                     setOpen(false);
//                                     onQuickAdd();
//                                 }}
//                             >
//                                 <UserPlus className="mr-2 h-3.5 w-3.5" />
//                                 Tambah Pelanggan Baru
//                             </Button>
//                         </div>
//                     )}
//                 </DialogContent>
//             </Dialog>
//         </div>
//     );
// }
