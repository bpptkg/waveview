import { Tab, TabList, TabListProps } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import CatalogPicker from '../../components/Catalog/CatalogPicker';
import { useOrganizationStore } from '../../stores/organization';
import { useVolcanoStore } from '../../stores/volcano/useVolcanoStore';

const Catalog = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedTab, setSelectedTab] = useState(location.pathname);

  const handleTabSelect: TabListProps['onTabSelect'] = (_, data) => {
    navigate(data.value as string);
  };

  useEffect(() => {
    setSelectedTab(location.pathname);
  }, [location.pathname]);

  const { currentOrganization } = useOrganizationStore();
  const { currentVolcano } = useVolcanoStore();

  return (
    <>
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 overflow-x-auto no-scrollbar">
          <TabList onTabSelect={handleTabSelect} selectedValue={selectedTab}>
            <Tab value={`/${currentOrganization?.slug}/${currentVolcano?.slug}/catalog/events`}>Events</Tab>
            <Tab value={`/${currentOrganization?.slug}/${currentVolcano?.slug}/catalog/seismicity`}>Seismicity</Tab>
            <Tab value={`/${currentOrganization?.slug}/${currentVolcano?.slug}/catalog/hypocenter`}>Hypocenter</Tab>
            <Tab value={`/${currentOrganization?.slug}/${currentVolcano?.slug}/catalog/rfap-direction`}>RF & AP</Tab>
          </TabList>
        </div>
        <div className="flex items-center justify-end mr-1">
          <CatalogPicker />
        </div>
      </div>
      <Outlet />
    </>
  );
};

export default Catalog;
