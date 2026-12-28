import { BUILD_VENDOR } from '../../config/envs';
import AppLauncher from '../Cendana15/AppLauncher';
import IndonesiaIndependenceDay from '../Doodles/IndonesiaIndependenceDay';
import OrganizationPicker from '../Organization/OrganizationPicker';
import VolcanoPicker from '../Volcano/VolcanoPicker';
import Account from './Account';
import ArrowNavigation from './ArrowNavigation';
import CustomizeLayout from './CustomizeLayout';
import JoinedUsers from './JoinedUsers';
import LogoImage from './LogoImage';
import NavigationMenu from './NavigationMenu';
import NotificationPanel from './NotificationPanel';
import OfflineIndicator from './OfflineIndicator';
import SearchBox from './SearchBox';
import ToggleFullScreen from './ToggleFullScreen';

const Header = () => {
  return (
    <div className="flex h-[48px] items-center justify-between z-50">
      <div className="flex items-center min-w-0">
        <div className="flex items-center justify-center shrink-0 w-[68px] max-sm:hidden">
          <LogoImage size={32} />
        </div>
        <NavigationMenu />
        <OrganizationPicker />
        <VolcanoPicker />
      </div>

      <div className="absolute left-1/2 transform -translate-x-1/2 hidden lg:flex">
        <div className="flex items-center gap-2 relative">
          <ArrowNavigation />
          <SearchBox />
        </div>
      </div>

      <div className="flex items-center shrink-0 gap-1 lg:gap-3">
        <OfflineIndicator />
        <IndonesiaIndependenceDay />
        <div className="hidden sm:block">
          <JoinedUsers />
        </div>
        {BUILD_VENDOR === 'cendana15' && <AppLauncher />}
        <div className="hidden lg:flex items-center gap-3">
          <ToggleFullScreen />
          <CustomizeLayout />
        </div>
        <NotificationPanel />
        <Account />
      </div>
    </div>
  );
};

export default Header;
