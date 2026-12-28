import { Button, Menu, MenuItem, MenuList, MenuPopover, MenuTrigger, makeStyles } from '@fluentui/react-components';
import { useCallback } from 'react';
import { useLayoutMode } from '../../../hooks/useLayoutMode';
import { useSidebarStore } from '../../../stores/sidebar';
import { SidebarTab } from '../../../stores/sidebar/types';

const useStyles = makeStyles({
  btn: {
    minWidth: 'auto',
  },
  menuPopover: {
    borderRadius: '16px',
  },
});

const ViewMenu = () => {
  const styles = useStyles();

  const { selectedTab, showSidebar, setSelectedTab, setShowSidebar } = useSidebarStore();
  const layoutMode = useLayoutMode();
  const handleSelect = useCallback(
    (tab: SidebarTab) => {
      setSelectedTab(tab);
      if (layoutMode !== 'expanded') {
        setShowSidebar(true);
      } else if (selectedTab === tab) {
        setShowSidebar(!showSidebar);
      }
    },
    [layoutMode, showSidebar, selectedTab, setSelectedTab, setShowSidebar]
  );

  return (
    <Menu>
      <MenuTrigger>
        <Button appearance="transparent" size="small" className={styles.btn}>
          View
        </Button>
      </MenuTrigger>
      <MenuPopover className={styles.menuPopover}>
        <MenuList>
          <MenuItem onClick={() => handleSelect('eventEditor')}>Event Editor</MenuItem>
          <MenuItem onClick={() => handleSelect('filterToolbox')}>Filter Toolbox</MenuItem>
          <MenuItem onClick={() => handleSelect('instrumentResponse')}>Instrument Response</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

export default ViewMenu;
