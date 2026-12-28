import { Tab, TabList, TabListProps } from '@fluentui/react-components';
import { useLayoutMode } from '../../hooks/useLayoutMode';
import { useSidebarStore } from '../../stores/sidebar';
import { PickerPane } from '../../stores/sidebar/types';

export interface PickerPaneSwitcherProps {
  hasHelicorder?: boolean;
}

/**
 * Selects the visible picker pane on screens that can't fit all of them.
 */
const PickerPaneSwitcher: React.FC<PickerPaneSwitcherProps> = ({ hasHelicorder = true }) => {
  const mode = useLayoutMode();
  const { pane, setPane } = useSidebarStore();

  // Without the helicorder, the two remaining panes fit side by side in medium.
  if (mode === 'expanded' || (mode === 'medium' && !hasHelicorder)) {
    return null;
  }

  const showSeismogramTab = mode === 'compact';
  let selected = pane;
  if (selected === 'helicorder' && !hasHelicorder) {
    selected = 'seismogram';
  } else if (selected === 'seismogram' && !showSeismogramTab) {
    selected = 'helicorder';
  }

  const handleTabSelect: TabListProps['onTabSelect'] = (_, data) => setPane(data.value as PickerPane);

  return (
    <TabList size="small" aria-label="Picker Panes" selectedValue={selected} onTabSelect={handleTabSelect}>
      {hasHelicorder && <Tab value="helicorder">Helicorder</Tab>}
      {showSeismogramTab && <Tab value="seismogram">Seismogram</Tab>}
      <Tab value="sidebar">Tools</Tab>
    </TabList>
  );
};

export default PickerPaneSwitcher;
