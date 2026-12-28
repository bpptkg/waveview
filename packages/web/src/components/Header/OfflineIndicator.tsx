import { WifiWarningFilled } from '@fluentui/react-icons';
import { useEffect, useState } from 'react';
import { useWebSocket } from '../WebSocket/WebSocketContext';

const OfflineIndicator = () => {
  const [isOnline, setIsOnline] = useState(true);
  const socket = useWebSocket();

  useEffect(() => {
    if (socket) {
      socket.addEventListener('open', () => {
        setIsOnline(true);
      });
      socket.addEventListener('close', () => {
        setIsOnline(false);
      });
    }
  }, [socket]);

  if (isOnline) {
    return null;
  }

  return (
    <div className="bg-[#F4BFAB] rounded-full flex items-center sm:gap-1 p-1 sm:px-2">
      <WifiWarningFilled fontSize={20} color="#8A3707" />
      <span className="sr-only sm:not-sr-only text-xs text-[#8A3707]">Offline</span>
    </div>
  );
};

export default OfflineIndicator;
