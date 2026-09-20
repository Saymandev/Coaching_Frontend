import { create } from 'zustand';

interface ChatSidebarState {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useChatSidebarStore = create<ChatSidebarState>((set) => ({
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
