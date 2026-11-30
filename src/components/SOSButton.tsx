import { AlertTriangle } from 'lucide-react';
import { useState, useRef, useCallback } from 'react';
import { useDraftlyStore } from '@/lib/store';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

const SOSButton = () => {
  const { sosActivationMode, activateSOS, sosActive } = useDraftlyStore();
  const [showConfirm, setShowConfirm] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const holdStart = useRef<number>(0);
  const HOLD_DURATION = 2000;

  const startHold = useCallback(() => {
    if (sosActivationMode !== 'hold' || sosActive) return;
    holdStart.current = Date.now();
    holdTimer.current = setInterval(() => {
      const elapsed = Date.now() - holdStart.current;
      const progress = Math.min(elapsed / HOLD_DURATION, 1);
      setHoldProgress(progress);
      if (progress >= 1) {
        clearInterval(holdTimer.current!);
        holdTimer.current = null;
        setHoldProgress(0);
        activateSOS();
        toast.error('SOS Activated — Emergency contacts notified & mesh broadcast sent', { duration: 5000 });
      }
    }, 30);
  }, [sosActivationMode, activateSOS, sosActive]);

  const endHold = useCallback(() => {
    if (holdTimer.current) {
      clearInterval(holdTimer.current);
      holdTimer.current = null;
    }
    setHoldProgress(0);
  }, []);

  const handleClick = () => {
    if (sosActive) return;
    if (sosActivationMode === 'confirm') {
      setShowConfirm(true);
    }
  };

  const handleActivate = () => {
    setShowConfirm(false);
    activateSOS();
    toast.error('SOS Activated — Emergency contacts notified & mesh broadcast sent', { duration: 5000 });
  };

  return (
    <>
      <div className="px-4 pb-4">
        <button
          onClick={handleClick}
          onMouseDown={startHold}
          onMouseUp={endHold}
          onMouseLeave={endHold}
          onTouchStart={startHold}
          onTouchEnd={endHold}
          className="relative w-full h-14 rounded-xl bg-sos-red text-primary-foreground font-semibold text-body flex items-center justify-center gap-2 overflow-hidden transition-all hover:shadow-sos active:scale-[0.98] animate-pulse-sos"
        >
          {holdProgress > 0 && (
            <div
              className="absolute inset-y-0 left-0 bg-primary-foreground/20 transition-none"
              style={{ width: `${holdProgress * 100}%` }}
            />
          )}
          <AlertTriangle className="w-5 h-5 relative z-10" />
          <span className="relative z-10">
            {sosActivationMode === 'hold' ? 'Hold for SOS Emergency' : 'SOS Emergency'}
          </span>
        </button>
      </div>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-sos-red" />
              Activate SOS Emergency?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will alert your emergency contacts, nearby mesh peers, and authorities with your live location.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleActivate} className="bg-sos-red hover:bg-sos-red/90">
              Yes, Activate SOS
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default SOSButton;
