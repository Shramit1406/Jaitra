import { AlertTriangle, Radio, CheckCircle, Phone, Share2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDraftlyStore } from '@/lib/store';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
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

const SOSActivePanel = () => {
  const { resolveSOS, sosActivationMode, pickup, dropoff } = useDraftlyStore();
  const [meshPhase, setMeshPhase] = useState<'searching' | 'connected'>('searching');
  const [peersFound, setPeersFound] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [showResolveConfirm, setShowResolveConfirm] = useState(false);
  const [resolveHoldProgress, setResolveHoldProgress] = useState(0);
  const holdTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const holdStart = useRef<number>(0);
  const HOLD_DURATION = 2000;

  useEffect(() => {
    const t1 = setTimeout(() => setPeersFound(1), 1500);
    const t2 = setTimeout(() => { setPeersFound(3); setMeshPhase('connected'); }, 3500);
    const t3 = setTimeout(() => setPeersFound(5), 5500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const startResolveHold = useCallback(() => {
    if (sosActivationMode !== 'hold') return;
    holdStart.current = Date.now();
    holdTimer.current = setInterval(() => {
      const elapsed = Date.now() - holdStart.current;
      const progress = Math.min(elapsed / HOLD_DURATION, 1);
      setResolveHoldProgress(progress);
      if (progress >= 1) {
        clearInterval(holdTimer.current!);
        holdTimer.current = null;
        setResolveHoldProgress(0);
        resolveSOS();
        toast.success('SOS Resolved — All contacts and mesh peers notified you are safe');
      }
    }, 30);
  }, [sosActivationMode, resolveSOS]);

  const endResolveHold = useCallback(() => {
    if (holdTimer.current) {
      clearInterval(holdTimer.current);
      holdTimer.current = null;
    }
    setResolveHoldProgress(0);
  }, []);

  const handleResolveClick = () => {
    if (sosActivationMode === 'confirm') {
      setShowResolveConfirm(true);
    }
  };

  const handleConfirmResolve = () => {
    setShowResolveConfirm(false);
    resolveSOS();
    toast.success('SOS Resolved — All contacts and mesh peers notified you are safe');
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-4 right-20 z-30 w-[400px] max-h-[calc(100vh-120px)] overflow-y-auto"
      >
        <div className="rounded-2xl border-2 border-sos-red/30 bg-card shadow-lg overflow-hidden">
          {/* Red header */}
          <div className="relative overflow-hidden bg-sos-red px-5 py-4">
            <div className="absolute inset-0 opacity-20" style={{
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, hsl(0 0% 100% / 0.1) 10px, hsl(0 0% 100% / 0.1) 20px)'
            }} />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary-foreground animate-pulse" />
                <div>
                  <h2 className="text-h3 text-primary-foreground">SOS ACTIVE</h2>
                  <p className="text-small text-primary-foreground/80">Emergency mode enabled</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/30 transition-colors">
                  <Phone className="h-4 w-4 text-primary-foreground" />
                </button>
                <button className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/30 transition-colors">
                  <Share2 className="h-4 w-4 text-primary-foreground" />
                </button>
              </div>
            </div>

            {/* Location */}
            <div className="relative mt-3 rounded-xl bg-primary-foreground/10 p-2.5 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary-foreground/80 shrink-0" />
                <div className="min-w-0">
                  <p className="text-small text-primary-foreground/70">Live location shared</p>
                  <p className="text-body font-semibold text-primary-foreground truncate">
                    {pickup || 'Current Location'} → {dropoff || 'Destination'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Mesh status */}
          <div className="p-4">
            <div className="rounded-xl bg-accent/50 p-3">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${
                  meshPhase === 'searching' ? 'bg-warning-orange/10' : 'bg-safety-green/10'
                }`}>
                  <Radio className={`h-5 w-5 ${
                    meshPhase === 'searching' ? 'text-warning-orange animate-pulse' : 'text-safety-green'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-body font-bold ${
                      meshPhase === 'searching' ? 'text-warning-orange' : 'text-safety-green'
                    }`}>
                      {meshPhase === 'searching' ? 'Searching for Mesh Peers…' : 'Mesh Network Active'}
                    </p>
                    <div className={`h-2 w-2 rounded-full shrink-0 ${
                      meshPhase === 'searching' ? 'bg-warning-orange animate-pulse' : 'bg-safety-green'
                    }`} />
                  </div>
                  <p className="text-small text-muted-foreground">
                    {peersFound === 0
                      ? 'Looking for nearby devices to relay your SOS…'
                      : `${peersFound} peer${peersFound > 1 ? 's' : ''} connected — your SOS is being relayed`
                    }
                  </p>
                </div>
              </div>

              {/* Peer visualization */}
              {peersFound > 0 && (
                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: peersFound }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.1, type: 'spring' }}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-safety-green/10 text-small font-bold text-safety-green"
                    >
                      P{i + 1}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="mt-4 flex flex-col gap-2.5">
              <Button
                onClick={() => setResendCount(c => c + 1)}
                className="w-full h-12 bg-sos-red hover:bg-sos-red/90 text-primary-foreground font-bold shadow-sos"
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                Resend SOS {resendCount > 0 && `(${resendCount})`}
              </Button>

              <div className="relative">
                <Button
                  onClick={handleResolveClick}
                  onMouseDown={startResolveHold}
                  onMouseUp={endResolveHold}
                  onMouseLeave={endResolveHold}
                  onTouchStart={startResolveHold}
                  onTouchEnd={endResolveHold}
                  className="relative w-full h-12 overflow-hidden bg-resolve-green hover:bg-resolve-green/90 text-primary-foreground font-bold"
                >
                  {resolveHoldProgress > 0 && (
                    <div
                      className="absolute inset-y-0 left-0 bg-primary-foreground/20 transition-none"
                      style={{ width: `${resolveHoldProgress * 100}%` }}
                    />
                  )}
                  <CheckCircle className="mr-2 h-4 w-4 relative z-10" />
                  <span className="relative z-10">
                    {sosActivationMode === 'hold' ? "Hold to Resolve — I'm Safe" : "Resolve — I'm Safe"}
                  </span>
                </Button>
              </div>
            </div>

            <p className="mt-3 text-center text-small text-muted-foreground">
              Resolving will notify all connected peers and emergency contacts that you're safe.
            </p>
          </div>
        </div>
      </motion.div>

      <AlertDialog open={showResolveConfirm} onOpenChange={setShowResolveConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-safety-green" />
              Resolve SOS?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will send a "safe" notification to all your emergency contacts and connected mesh peers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay in SOS</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmResolve} className="bg-resolve-green hover:bg-resolve-green/90">
              Yes, I'm Safe
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default SOSActivePanel;
