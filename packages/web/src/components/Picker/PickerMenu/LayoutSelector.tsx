import { Button, Tooltip } from '@fluentui/react-components';
import { LayoutColumnTwoFocusRightFilled } from '@fluentui/react-icons';
import React, { useCallback } from 'react';
import { useLayoutMode } from '../../../hooks/useLayoutMode';
import { useSidebarStore } from '../../../stores/sidebar';

const LayoutSelector: React.FC = () => {
  const layoutMode = useLayoutMode();
  const { showSidebar, setShowSidebar } = useSidebarStore();

  const handleToggleSidebar = useCallback(() => {
    setShowSidebar(!showSidebar);
  }, [showSidebar, setShowSidebar]);

  // Smaller screens switch panes with PickerPaneSwitcher instead.
  if (layoutMode !== 'expanded') {
    return null;
  }

  return (
    <Tooltip content="Toggle Side Bar" relationship="label" showDelay={1500}>
      <Button size="small" appearance="transparent" icon={<LayoutColumnTwoFocusRightFilled />} onClick={handleToggleSidebar} />
    </Tooltip>
  );
};

export default LayoutSelector;
