import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Book, Category } from '@/types';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';

export interface CartItem {
  book: Book;
  addedAt: string;
}

interface CartStore {
  ownerUserId: string | null;
  items: CartItem[];
  setOwnerUser: (userId: string | null) => void;
  addItem: (book: Book) => { success: boolean; message?: string };
  removeItem: (bookId: string) => void;
  clearCart: () => void;
  hasItem: (bookId: string) => boolean;
  totalItems: () => number;
  syncBooks: (
    updates: {
      id: string;
      available_stock: number;
      total_stock?: number;
      price?: number;
      status?: string;
      category?: Category | { name: string; slug: string } | null;
    }[]
  ) => void;
}

const MAX_CART_ITEMS = CIRCULATION_RULES.MAX_ACTIVE_BOOKS;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      ownerUserId: null,
      items: [],

      setOwnerUser: (userId: string | null) => {
        const currentOwner = get().ownerUserId;
        if (currentOwner && userId && currentOwner !== userId) {
          // Bersihkan keranjang jika user berbeda login di browser yang sama
          set({ ownerUserId: userId, items: [] });
          return;
        }
        if (!currentOwner && userId) {
          set({ ownerUserId: userId });
        }
      },

      addItem: (book: Book) => {
        const currentItems = get().items;

        if (currentItems.length >= MAX_CART_ITEMS) {
          return {
            success: false,
            message: `Maksimal peminjaman adalah ${MAX_CART_ITEMS} buku sekaligus.`,
          };
        }

        if (currentItems.some((item) => item.book.id === book.id)) {
          return {
            success: false,
            message: 'Buku ini sudah ada di dalam keranjang peminjaman.',
          };
        }

        if (book.available_stock <= 0) {
          return {
            success: false,
            message: 'Maaf, stok buku ini sedang kosong.',
          };
        }

        set({
          items: [
            ...currentItems,
            { book, addedAt: new Date().toISOString() },
          ],
        });

        return { success: true };
      },

      removeItem: (bookId: string) => {
        set({
          items: get().items.filter((item) => item.book.id !== bookId),
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      hasItem: (bookId: string) => {
        return get().items.some((item) => item.book.id === bookId);
      },

      totalItems: () => {
        return get().items.length;
      },

      syncBooks: (updates) => {
        const updateMap = new Map(updates.map((u) => [u.id, u]));
        set({
          items: get().items.map((item) => {
            const update = updateMap.get(item.book.id);
            if (update) {
              return {
                ...item,
                book: {
                  ...item.book,
                  available_stock: update.available_stock,
                  total_stock: update.total_stock ?? item.book.total_stock,
                  price: update.price ?? item.book.price,
                  ...(update.status === 'active' || update.status === 'inactive'
                    ? { status: update.status }
                    : {}),
                  ...(update.category ? { category: update.category } : {}),
                },
              };
            }
            return item;
          }),
        });
      },
    }),
    {
      name: 'lexora-cart-storage',
    }
  )
);
