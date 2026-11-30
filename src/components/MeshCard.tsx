import { Radio, Wifi, WifiOff } from 'lucide-react';
import { useDraftlyStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const statusConfig = {
  connected: {
    icon: Wifi,
    label: 'Mesh Network Active',
    description: '3 nearby devices connected — your safety signal is relayed even without internet.',
    color: 'text-safety-green',
    bg: 'bg-safety-green/10',
    dot: 'bg-safety-green',
  },
  searching: {
    icon: Radio,
    label: 'Searching for Mesh Peers',
    description: 'Looking for nearby Draftly devices to form a safety mesh.',
    color: 'text-warning-orange',
    bg: 'bg-warning-orange/10',
    dot: 'bg-warning-orange',
  },
  offline: {
    icon: WifiOff,
    label: 'Mesh Offline',
    description: 'No nearby peers found. SOS will use SMS fallback.',
    color: 'text-muted-foreground',
    bg: 'bg-muted',
    dot: 'bg-muted-foreground',
  },
};

const MeshCard = () => {
  const { meshStatus, setMeshStatus } = useDraftlyStore();
  const config = statusConfig[meshStatus];
  const Icon = config.icon;

  const cycleStatus = () => {
    const order: Array<'connected' | 'searching' | 'offline'> = ['connected', 'searching', 'offline'];
    const next = order[(order.indexOf(meshStatus) + 1) % order.length];
    setMeshStatus(next);
  };

  return (
    <button
      onClick={cycleStatus}
      className={cn(
        "flex items-start gap-3 rounded-xl p-3 text-left transition-colors w-full",
        config.bg
      )}
    >
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-card shadow-card">
        <Icon className={cn("h-4 w-4", config.color)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={cn("text-small font-bold", config.color)}>{config.label}</p>
          <div className={cn("h-2 w-2 rounded-full shrink-0", config.dot, meshStatus === 'searching' && 'animate-pulse')} />
        </div>
        <p className="mt-0.5 text-small leading-relaxed text-muted-foreground">{config.description}</p>
      </div>
    </button>
  );
};

export default MeshCard;
