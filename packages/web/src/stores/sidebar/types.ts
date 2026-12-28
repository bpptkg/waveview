export type SidebarTab = 'eventEditor' | 'filterToolbox' | 'instrumentResponse';

/** Picker panes that take turns on screens smaller than a desktop. */
export type PickerPane = 'helicorder' | 'seismogram' | 'sidebar';

export interface SidebarStore {
  pane: PickerPane;
  selectedTab: SidebarTab;
  showSidebar: boolean;
  showHelicorder: boolean;
  setPane: (pane: PickerPane) => void;
  setSelectedTab: (tab: SidebarTab) => void;
  setShowSidebar: (showSidebar: boolean) => void;
  setShowHelicorder: (showHelicorder: boolean) => void;
}
