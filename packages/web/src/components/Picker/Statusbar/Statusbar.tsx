import { useStatusBarStore } from '../../../stores/statusbar/useStatusBarStore';
import EventsPanel from './EventsPanel';
import HelicorderChannel from './HelicorderChannel';
import HelicorderFilterStatus from './HelicorderFilterStatus';
import RealtimeClock from './RealtimeClock';
import SeismogramFilterStatus from './SeismogramFilterStatus';
import TimeRangeLabel from './TimeRangeLabel';
import TimeZoneSelector from './TimezoneSelector';

const Statusbar = () => {
  const { message } = useStatusBarStore();
  return (
    <div className="bg-white dark:bg-neutral-grey-4 relative flex items-center justify-between gap-2 h-[20px] border-t dark:border-t-gray-800">
      <div className="flex items-center gap-1 min-w-0 overflow-x-auto whitespace-nowrap no-scrollbar">
        <HelicorderChannel />
        <EventsPanel />
        <HelicorderFilterStatus />
        <SeismogramFilterStatus />
        <TimeRangeLabel />
        <>{message}</>
      </div>
      <div className="flex items-center gap-1 whitespace-nowrap">
        <RealtimeClock />
        <TimeZoneSelector />
      </div>
    </div>
  );
};

export default Statusbar;
