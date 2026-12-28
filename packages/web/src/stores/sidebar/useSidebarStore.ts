import { create } from 'zustand';
import { createSelectors } from '../../shared/createSelectors';
import { SidebarStore } from './types';

const sidebarStore = create<SidebarStore>((set) => ({
  pane: 'helicorder',
  selectedTab: 'eventEditor',
  showSidebar: true,
  showHelicorder: true,
  setPane: (pane) => set({ pane }),
  setSelectedTab: (selectedTab) => set({ selectedTab }),
  setShowSidebar: (showSidebar) => set(showSidebar ? { showSidebar, pane: 'sidebar' } : { showSidebar }),
  setShowHelicorder: (showHelicorder) => set({ showHelicorder }),
}));

export const useSidebarStore = createSelectors(sidebarStore);
