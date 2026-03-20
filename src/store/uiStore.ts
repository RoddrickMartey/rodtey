import { create } from "zustand";

interface Notification {
  id: string;
  type: "order" | "payment" | "review" | "vendor" | "message";
  message: string;
  read: boolean;
  createdAt: string;
}

interface UIState {
  unreadMessages: number;
  notifications: Notification[];
  setUnreadMessages: (count: number) => void;
  incrementUnreadMessages: () => void;
  addNotification: (
    notification: Omit<Notification, "id" | "read" | "createdAt">,
  ) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  unreadNotificationCount: () => number;
}

export const useUIStore = create<UIState>((set, get) => ({
  unreadMessages: 0,
  notifications: [],

  setUnreadMessages: (count) => set({ unreadMessages: count }),

  incrementUnreadMessages: () =>
    set({ unreadMessages: get().unreadMessages + 1 }),

  addNotification: (notification) =>
    set({
      notifications: [
        {
          ...notification,
          id: crypto.randomUUID(),
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...get().notifications,
      ],
    }),

  markNotificationRead: (id) =>
    set({
      notifications: get().notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }),

  clearNotifications: () => set({ notifications: [] }),

  unreadNotificationCount: () =>
    get().notifications.filter((n) => !n.read).length,
}));
