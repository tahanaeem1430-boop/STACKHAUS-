import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export type GyroPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

export interface MotionSensorState {
  x: number; // -1 to 1
  y: number; // -1 to 1
  source: 'pointer' | 'gyro' | 'calibration' | 'static';
  enabled: boolean;
  gyroSupported: boolean;
  gyroPermission: GyroPermissionState;
  setEnabled: (next: boolean) => void;
  requestGyroPermission: () => Promise<void>;
  recalibrate: () => void;
}

interface DeviceOrientationEventWithPermission extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function useMotionSensor(): MotionSensorState {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabledState] = useState(true);
  const [gyroSupported, setGyroSupported] = useState(false);
  const [gyroPermission, setGyroPermission] = useState<GyroPermissionState>('prompt');
  const [sensor, setSensor] = useState<{
    x: number;
    y: number;
    source: MotionSensorState['source'];
  }>({
    x: 0,
    y: 0,
    source: 'static',
  });

  const targetRef = useRef({ x: 0, y: 0, source: 'static' as MotionSensorState['source'] });
  const currentRef = useRef({ x: 0, y: 0 });
  const calibrationUntilRef = useRef<number>(0);
  const scheduleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hasOrientation = 'DeviceOrientationEvent' in window;
    setGyroSupported(hasOrientation);
    if (!hasOrientation) {
      setGyroPermission('unsupported');
      return;
    }
    const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationEventWithPermission;
    if (typeof ctor.requestPermission !== 'function') {
      setGyroPermission('granted');
    }
  }, []);

  useEffect(() => {
    if (prefersReduced || !enabled) {
      targetRef.current = { x: 0, y: 0, source: 'static' };
      currentRef.current = { x: 0, y: 0 };
      scheduleRef.current = null;
      setSensor({ x: 0, y: 0, source: 'static' });
      return;
    }

    let rafId = 0;

    const tick = () => {
      rafId = 0;
      const target = targetRef.current;
      const cur = currentRef.current;

      cur.x += (target.x - cur.x) * 0.18;
      cur.y += (target.y - cur.y) * 0.18;

      const settled =
        Math.abs(target.x - cur.x) < 0.002 && Math.abs(target.y - cur.y) < 0.002;

      if (settled) {
        cur.x = target.x;
        cur.y = target.y;
      }

      setSensor({
        x: Number(cur.x.toFixed(3)),
        y: Number(cur.y.toFixed(3)),
        source: target.source,
      });

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    scheduleRef.current = schedule;

    const handlePointerMove = (event: PointerEvent) => {
      if (Date.now() < calibrationUntilRef.current) return;
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      targetRef.current = {
        x: Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1)),
        y: Math.max(-1, Math.min(1, (event.clientY / window.innerHeight) * 2 - 1)),
        source: 'pointer',
      };
      schedule();
    };

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      targetRef.current = {
        x: Math.max(-1, Math.min(1, event.gamma / 28)),
        y: Math.max(-1, Math.min(1, (event.beta - 42) / 28)),
        source: 'gyro',
      };
      schedule();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });

    return () => {
      scheduleRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [prefersReduced, enabled]);

  const setEnabled = useCallback((next: boolean) => {
    setEnabledState(next);
  }, []);

  const requestGyroPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setGyroPermission('unsupported');
      return;
    }
    const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationEventWithPermission;
    if (typeof ctor.requestPermission === 'function') {
      try {
        const result = await ctor.requestPermission();
        setGyroPermission(result);
        if (result === 'granted') {
          setEnabledState(true);
        }
      } catch {
        setGyroPermission('denied');
      }
    } else {
      setGyroPermission('granted');
      setEnabledState(true);
    }
  }, []);

  const recalibrate = useCallback(() => {
    if (prefersReduced) return;
    setEnabledState(true);
    calibrationUntilRef.current = Date.now() + 850;

    const waypoints: Array<[number, number, number]> = [
      [0.82, -0.68, 0],
      [-0.78, 0.62, 280],
      [0, 0, 620],
    ];

    waypoints.forEach(([wx, wy, delay]) => {
      window.setTimeout(() => {
        targetRef.current = {
          x: wx,
          y: wy,
          source: delay >= 620 ? 'pointer' : 'calibration',
        };
        scheduleRef.current?.();
      }, delay);
    });
  }, [prefersReduced]);

  return {
    x: sensor.x,
    y: sensor.y,
    source: sensor.source,
    enabled: Boolean(enabled && !prefersReduced),
    gyroSupported,
    gyroPermission,
    setEnabled,
    requestGyroPermission,
    recalibrate,
  };
}
