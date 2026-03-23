import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export default function BarcodeScanner({ onScan, onClose }) {
  const scannerRef = useRef(null);
  const [error, setError]       = useState('');
  const [cameras, setCameras]   = useState([]);
  const [camIdx, setCamIdx]     = useState(0);
  const [scanning, setScanning] = useState(true);
  const scannedRef = useRef(false);

  const startScanner = async (deviceId) => {
    try {
      if (scannerRef.current) {
        try { await scannerRef.current.stop(); } catch { /* already stopped */ }
        scannerRef.current.clear();
      }

      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;
      scannedRef.current = false;

      await scanner.start(
        deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'environment' },
        {
          fps: 15,
          qrbox: { width: 260, height: 140 },
          aspectRatio: 1.7,
          disableFlip: false,
        },
        (decodedText) => {
          if (scannedRef.current) return;
          scannedRef.current = true;
          setScanning(false);
          onScan(decodedText);
        },
        () => { /* ignore per-frame scan errors — normal when no barcode in view */ }
      );
    } catch (err) {
      setError('Camera error: ' + (err?.message || 'Could not start camera'));
    }
  };

  useEffect(() => {
    // Small delay to ensure div is mounted in DOM before html5-qrcode tries to use it
    const timer = setTimeout(() => {
      Html5Qrcode.getCameras().then(devices => {
      if (!devices.length) { setError('No camera found.'); return; }
      setCameras(devices);

      // Pick main rear camera — avoid ultrawide
      const lbl = d => (d.label || '').toLowerCase();
      let idx = devices.findIndex(d =>
        lbl(d).includes('back') && !lbl(d).includes('ultra') && !lbl(d).includes('wide')
      );
      if (idx < 0) idx = devices.findIndex(d =>
        lbl(d).includes('back') || lbl(d).includes('rear')
      );
      if (idx < 0) idx = devices.length > 1 ? 1 : 0;

      setCamIdx(idx);
      startScanner(devices[idx].id);
      }).catch(() => {
        // getCameras() failed but camera may still work via facingMode fallback
        startScanner(null);
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => { /* ignore stop errors on unmount */ }).finally(() => {
          scannerRef.current?.clear();
        });
      }
    };
  }, []);

  const switchCamera = async () => {
    if (cameras.length < 2) return;
    const next = (camIdx + 1) % cameras.length;
    setCamIdx(next);
    await startScanner(cameras[next].id);
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'#000', zIndex:500,
      display:'flex', flexDirection:'column' }}>

      {/* Header */}
      <div style={{ position:'absolute', top:0, left:0, right:0, zIndex:10,
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'14px 16px', background:'rgba(0,0,0,0.75)' }}>
        <span style={{ color:'#fff', fontWeight:600, fontSize:15 }}>📷 Scan Barcode</span>
        <div style={{ display:'flex', gap:10 }}>
          {cameras.length > 1 && (
            <button onClick={switchCamera} style={{ background:'rgba(255,255,255,0.15)',
              border:'none', color:'#fff', borderRadius:8, padding:'6px 14px',
              fontSize:13, cursor:'pointer' }}>🔄 Flip</button>
          )}
          <button onClick={onClose} style={{ background:'rgba(255,255,255,0.15)',
            border:'none', color:'#fff', borderRadius:8, padding:'6px 14px',
            fontSize:13, cursor:'pointer' }}>✕ Close</button>
        </div>
      </div>

      {/* Scanner container */}
      <div id="qr-reader" style={{ width:'100%', height:'100%' }} />

      {/* Hint */}
      <div style={{ position:'absolute', bottom:60, left:0, right:0,
        textAlign:'center', padding:'0 24px' }}>
        {error
          ? <div style={{ background:'rgba(239,68,68,0.9)', color:'#fff',
              borderRadius:10, padding:'12px 16px', fontSize:14 }}>{error}</div>
          : <div style={{ color:'rgba(255,255,255,0.85)', fontSize:13,
              background:'rgba(0,0,0,0.5)', borderRadius:8, padding:'8px 16px',
              display:'inline-block' }}>
              {scanning ? 'Point camera at a barcode' : '✓ Scanned!'}
            </div>
        }
      </div>

      {/* Hide html5-qrcode default UI chrome */}
      <style>{`
        #qr-reader { border: none !important; }
        #qr-reader__scan_region { border: none !important; }
        #qr-reader__dashboard { display: none !important; }
        #qr-reader video { width: 100% !important; height: 100vh !important; object-fit: cover !important; }
        #qr-reader img { display: none !important; }
      `}</style>
    </div>
  );
}
