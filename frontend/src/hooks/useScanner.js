import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { NotFoundException } from '@zxing/library';

export function useScanner({ onDetected }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const lastScannedRef = useRef({ code: null, time: 0 });
  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;

  const [isScanning, setIsScanning] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const stopCamera = useCallback(() => {
    try {
      if (controlsRef.current) {
        controlsRef.current.stop();
        controlsRef.current = null;
      }
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
    } catch {
      // Ignore cleanup failures when stream is already closed
    } finally {
      setIsScanning(false);
      setTorchOn(false);
      setTorchSupported(false);
    }
  }, []);

  const startScanner = useCallback(async () => {
    stopCamera();
    setCameraError(null);
    setPermissionDenied(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera API is not available in this browser. Please use HTTPS or localhost, or enter the barcode manually.'
      );
      return;
    }

    try {
      setIsScanning(true);
      const reader = new BrowserMultiFormatReader();

      const constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const controls = await reader.decodeFromConstraints(
        constraints,
        videoRef.current,
        (result, err) => {
          if (result) {
            const text = result.getText();
            const now = Date.now();
            // Debounce duplicate consecutive detections of the same barcode within 2.5s
            if (
              lastScannedRef.current.code === text &&
              now - lastScannedRef.current.time < 2500
            ) {
              return;
            }
            lastScannedRef.current = { code: text, time: now };
            if (typeof onDetectedRef.current === 'function') {
              onDetectedRef.current(text);
            }
          } else if (err && !(err instanceof NotFoundException)) {
            // Non-fatal frame decode errors are expected while aiming camera
          }
        }
      );

      controlsRef.current = controls;

      // Detect torch capability on active video track
      const stream = videoRef.current?.srcObject;
      const track = stream?.getVideoTracks?.()?.[0];
      const capabilities = track?.getCapabilities?.();
      if (capabilities && 'torch' in capabilities) {
        setTorchSupported(true);
      }
    } catch (err) {
      setIsScanning(false);
      const name = err?.name || '';
      if (
        name === 'NotAllowedError' ||
        name === 'PermissionDeniedError' ||
        err?.message?.toLowerCase().includes('permission')
      ) {
        setPermissionDenied(true);
        setCameraError(
          'Camera access was denied. Please enable camera permissions in your browser settings and retry.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setCameraError('No camera detected on this device. You can upload a photo or enter the barcode manually.');
      } else {
        setCameraError(err?.message || 'Unable to start camera scanner.');
      }
    }
  }, [stopCamera]);

  const toggleTorch = useCallback(async () => {
    const stream = videoRef.current?.srcObject;
    const track = stream?.getVideoTracks?.()?.[0];
    if (!track || !torchSupported) return;
    try {
      const next = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {
      // Ignore if device rejects torch constraint
    }
  }, [torchOn, torchSupported]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    isScanning,
    permissionDenied,
    cameraError,
    torchSupported,
    torchOn,
    startScanner,
    stopCamera,
    toggleTorch,
  };
}
