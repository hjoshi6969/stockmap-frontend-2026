import { useState, useRef } from 'react';
import { products as api } from '../api';
import { Screen, TopBar, Content, ScanInput, Card, Spinner, BigBtn, SmBtn, Toast } from '../components/ui';
import BarcodeScanner from '../components/BarcodeScanner';

export default function CycleCount() {
  const [scan, setScan]       = useState('');
  const [product, setProduct] = useState(null);
  const [newQty, setNewQty]   = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [toast, setToast]     = useState(null);
  const [log, setLog]         = useState([]);
  const [showCam, setShowCam] = useState(false);
  const qtyRef = useRef();

  const showToast = (message, type='success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const lookup = async (code) => {
    if (!code?.trim()) return;
    setLoading(true); setError(''); setProduct(null); setNewQty('');
    try {
      const r = await api.getByBarcode(code.trim());
      setProduct(r.data.data);
      setScan('');
      setTimeout(() => qtyRef.current?.focus(), 100);
    } catch {
      setError(`No product found for "${code}"`);
      setScan('');
    } finally { setLoading(false); }
  };

  const handleCameraScan = (code) => {
    setShowCam(false);
    lookup(code);
  };

  const saveCount = async () => {
    if (!product || newQty === '') return;
    const qty = parseInt(newQty);
    if (isNaN(qty) || qty < 0) return setError('Enter a valid quantity');
    setSaving(true);
    try {
      await api.update(product.id, { ...product, quantity: qty, category_id: product.category_id });
      const diff = qty - product.quantity;
      setLog(l => [{ id:Date.now(), name:product.name, sku:product.sku,
        before:product.quantity, after:qty, diff, time:new Date().toLocaleTimeString() }, ...l]);
      showToast(`Updated ${product.name} → ${qty} units`);
      setProduct(null); setNewQty('');
    } catch {
      setError('Failed to save. Try again.');
    } finally { setSaving(false); }
  };

  const diff = product && newQty !== '' ? parseInt(newQty) - product.quantity : null;

  return (
    <>
      {showCam && <BarcodeScanner onScan={handleCameraScan} onClose={() => setShowCam(false)} />}
      <Screen>
        <TopBar title="🔄 Cycle Count" right={
          log.length > 0 && <span style={{ fontSize:12, color:'var(--muted)' }}>{log.length} counted</span>
        } />
        <Content>
          <ScanInput value={scan} onChange={setScan} onSubmit={lookup}
            placeholder="Scan product barcode..." autoFocus={!product} />
          <button onClick={() => setShowCam(true)} style={{
            width:'100%', marginTop:10, padding:'13px',
            background:'var(--surface)', border:'1px solid var(--border)',
            borderRadius:12, color:'var(--muted)', fontSize:14,
            display:'flex', alignItems:'center', justifyContent:'center', gap:8, cursor:'pointer',
          }}>
            📷 <span>Open Camera Scanner</span>
          </button>

          {loading && <Spinner />}

          {error && (
            <div style={{ marginTop:12, padding:'12px 14px', background:'rgba(239,68,68,0.1)',
              border:'1px solid rgba(239,68,68,0.3)', borderRadius:10, color:'var(--red)', fontSize:13 }}>
              ❌ {error}
            </div>
          )}

          {product && (
            <div style={{ marginTop:16 }}>
              <Card>
                <div style={{ padding:16 }}>
                  <div style={{ fontSize:16, fontWeight:700, marginBottom:4 }}>{product.name}</div>
                  <div style={{ fontSize:12, color:'var(--muted)', fontFamily:'JetBrains Mono, monospace', marginBottom:14 }}>
                    {product.sku} · {product.barcode || 'no barcode'}
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                    padding:'10px 14px', background:'var(--surface2)', borderRadius:10, marginBottom:12 }}>
                    <span style={{ fontSize:13, color:'var(--muted)' }}>System Quantity</span>
                    <span style={{ fontSize:20, fontWeight:700 }}>{product.quantity}</span>
                  </div>
                  <div style={{ marginBottom:12 }}>
                    <div style={{ fontSize:12, color:'var(--muted)', marginBottom:6, fontWeight:500 }}>Counted Quantity</div>
                    <input ref={qtyRef} type="number" inputMode="numeric" value={newQty}
                      onChange={e => setNewQty(e.target.value)}
                      onKeyDown={e => e.key==='Enter' && saveCount()}
                      placeholder="Enter count..."
                      style={{ width:'100%', background:'var(--surface2)', border:'2px solid var(--blue)',
                        borderRadius:10, padding:14, color:'var(--text)', fontSize:28, fontWeight:700,
                        textAlign:'center', outline:'none', fontFamily:'JetBrains Mono, monospace' }} />
                  </div>
                  {diff !== null && !isNaN(diff) && (
                    <div style={{ padding:'10px 14px', borderRadius:10, marginBottom:12, textAlign:'center',
                      background: diff===0 ? 'rgba(100,117,153,0.1)' : diff>0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                      border: `1px solid ${diff===0 ? 'var(--border)' : diff>0 ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                      <span style={{ fontSize:13, color:'var(--muted)' }}>Change: </span>
                      <span style={{ fontSize:18, fontWeight:700,
                        color: diff===0 ? 'var(--muted)' : diff>0 ? 'var(--green)' : 'var(--red)' }}>
                        {diff>0 ? `+${diff}` : diff===0 ? 'No change' : diff}
                      </span>
                    </div>
                  )}
                  <div style={{ display:'flex', gap:10 }}>
                    <SmBtn onClick={() => { setProduct(null); setNewQty(''); setError(''); }} variant="ghost">Cancel</SmBtn>
                    <BigBtn onClick={saveCount} disabled={saving||newQty===''} style={{ flex:1 }}
                      variant={diff===0 ? 'ghost' : 'success'}>
                      {saving ? 'Saving...' : diff===0 ? 'No Change — Confirm' : 'Save Count'}
                    </BigBtn>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {log.length > 0 && (
            <div style={{ marginTop:24 }}>
              <div style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase',
                letterSpacing:'0.08em', marginBottom:10 }}>Session Log</div>
              {log.map(entry => (
                <div key={entry.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                  padding:'10px 14px', background:'var(--surface)', borderRadius:10,
                  marginBottom:6, border:'1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600 }}>{entry.name}</div>
                    <div style={{ fontSize:11, color:'var(--muted)' }}>{entry.before} → {entry.after} · {entry.time}</div>
                  </div>
                  <span style={{ fontSize:15, fontWeight:700,
                    color: entry.diff>0 ? 'var(--green)' : entry.diff<0 ? 'var(--red)' : 'var(--muted)' }}>
                    {entry.diff>0 ? `+${entry.diff}` : entry.diff===0 ? '—' : entry.diff}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Content>
        {toast && <Toast message={toast.message} type={toast.type} />}
      </Screen>
    </>
  );
}
