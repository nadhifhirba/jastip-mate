import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface TaxItem {
  id: string;
  name: string;
  currency: "JPY" | "KRW" | "THB" | "SGD" | "USD" | "MYR";
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  itemName: string;
  variant: string;
  quantity: number;
  price: number;
  currency: "JPY" | "KRW" | "THB" | "SGD" | "USD" | "MYR";
  jastipFee: number;
  status: "pending" | "purchased" | "delivered";
  createdAt: number;
  sample?: boolean;
}

const SAMPLE_ORDERS: Order[] = [
  {
    id: "contoh-1",
    customerName: "Rani",
    itemName: "Kamera instax mini 12",
    variant: "Lilac",
    quantity: 1,
    price: 9980,
    currency: "JPY",
    jastipFee: 50000,
    status: "purchased",
    createdAt: Date.UTC(2026, 11, 10, 3),
    sample: true,
  },
  {
    id: "contoh-2",
    customerName: "Rani",
    itemName: "Film instax mini isi 20",
    variant: "",
    quantity: 2,
    price: 2100,
    currency: "JPY",
    jastipFee: 10000,
    status: "pending",
    createdAt: Date.UTC(2026, 11, 10, 3, 1),
    sample: true,
  },
];

interface AppState {
  taxItems: TaxItem[];
  orders: Order[];
  npwp: boolean;
  addTaxItem: (item: TaxItem) => void;
  removeTaxItem: (id: string) => void;
  clearTaxItems: () => void;
  toggleNpwp: () => void;
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: Order["status"]) => void;
  removeOrder: (id: string) => void;
  clearOrders: () => void;
}

let idCounter = Date.now();
const uid = () => `${++idCounter}`;

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      taxItems: [],
      orders: SAMPLE_ORDERS,
      npwp: false,
      addTaxItem: (item) =>
        set((s) => ({ taxItems: [...s.taxItems, { ...item, id: uid() }] })),
      removeTaxItem: (id) =>
        set((s) => ({ taxItems: s.taxItems.filter((i) => i.id !== id) })),
      clearTaxItems: () => set({ taxItems: [] }),
      toggleNpwp: () => set((s) => ({ npwp: !s.npwp })),
      addOrder: (order) =>
        set((s) => ({ orders: [...s.orders.filter((o) => !o.sample), { ...order, id: uid() }] })),
      updateOrderStatus: (id, status) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),
      removeOrder: (id) =>
        set((s) => ({ orders: s.orders.filter((o) => o.id !== id) })),
      clearOrders: () => set({ orders: [] }),
    }),
    {
      name: "jastip-mate",
      version: 1,
      migrate: (persisted, version) => {
        const state = persisted as Partial<AppState>;
        if (version < 1 && (!state.orders || state.orders.length === 0)) return { ...state, orders: SAMPLE_ORDERS };
        return state;
      },
    }
  )
);
