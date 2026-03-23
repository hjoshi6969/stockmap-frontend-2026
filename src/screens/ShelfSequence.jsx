import { useState, useRef } from 'react';
import { products as api, locations as locApi } from '../api';
import { Screen, TopBar, Content, Card, ScanInput, BigBtn, SmBtn, Spinner, Toast } from '../components/ui';
import BarcodeScanner from '../components/BarcodeScanner';

function parseShelfCode(code) {
  if (!code || code.length < 3) return null;
  return { floor: code[0], aisle: code[1], sub_aisle: code.slice(2) };
}

export default function ShelfSequence() {
  const [shelfCode, setShelfCode] = useState('');
  const [parsed, setParsed]       = useState(null);
  const [scan, setScan]           = useState('');
  const [sequence, setSequence]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [saving, setSaving]       = useState(false);
  const [toast, setToast]         = useState(null);
  const [error, setError]         = useState('');
  const [showCam, setShowCam]     = useState(false);
  const codeRef = useRef();

  const showToast = (message, type='success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const submitCode = () => {
    const p = parseShelfCode(shelfCode.trim());
    if (!p) return setError('Enter at least 3 digits (e.g. 2402)');
    setParsed(p); setSequence([]); setError('');
  };

  const scanProduct = async (code) => {
    if (!code?.trim()) return;
    setLoading(true); setError('');
    try {
      const r = await api.getByBarcode(code.trim());
      const p = r.data.data;
      if (sequence.find(s => s.product.id === p.id)) {
        setError(`${p.name} is already in the sequence`);
        setScan(''); setLoading(false); return;
      }
      const nextSeq = sequence.length + 1;
      setSequence(s => [...s, { seq:nextSeq, product:p, qty:1 }]);
      setScan('');
      showToast(`Added ${p.name} at position ${nextSeq}`);
    } catch {
      setError(`No product found for "${code}"`);
      setScan('');
    } finally { setLoading(false); }
  };

  const handleCameraScan = (code) => {
    setShowCam(false);
    scanProduct(code);
  };

  const updateQty = (seq, qty) =>
    setSequence(s => s.map(item => item.seq===seq ? { ...item, qty: parseInt(qty)||0 } : item));

  const removeItem = (seq) =>
    setSequence(s => s.filter(i => i.seq!==seq).map((item,i) => ({ ...item, seq:i+1 })));

  const saveAll = async () => {
    if (!parsed || sequence.length===0) return;
    setSaving(true);
    try {
      let locationId;
      try {
        const locRes = await locApi.getAll({ floor: parsed.floor, aisle: parsed.aisle });
        const existing = locRes.data.data.find(
          l => l.floor===parsed.floor && String(l.aisle)===parsed.aisle && String(l.sub_aisle)===parsed.sub_aisle
        );
        locationId = existing ? existing.id : (await locApi.create({
          floor:parsed.floor, aisle:parsed.aisle, sub_aisle:parsed.sub_aisle, shelf:'Main', sequence:1,
        })).data.data.id;
      } catch {
        locationId = (await locApi.create({
          floor:parsed.floor, aisle:parsed.aisle, sub_aisle:parsed.sub_aisle, shelf:'Main', sequence:1,
        })).data.data.id;
      }
      for (const item of sequence) {
        await locApi.assign({ product_id:item.product.id, location_id:locationId,
          quantity:item.qty, notes:`Sequence position ${item.seq}` });
      }
      showToast(`Saved ${sequence.length} products to shelf ${shelfCode}`);
      setSequence([]); setParsed(null); setShelfCode('');
    } catch {
      showToast('Failed to save. Try again.', 'error');
    } finally { setSaving(false); }
  };

  return (
    <>
      {showCam && <BarcodeScanner onScan={handleCameraScan} onClose={() => setShowCam(false)} />}
      <Screen>
        <TopBar title="📐 Shelf Sequence"
          right={parsed && <SmBtn onClick={() => { setParsed(null); setShelfCode(''); setSequence([]); setError(''); }} variant="ghost">Reset</SmBtn>}
        />
        <Content>
          {!parsed ? (
            <Card style={{ padding:16 }}>
              <div style={{ fontSize:13, color:'var(--muted)', marginBottom:14, lineHeight:1.6 }}>
                Enter the shelf code.<br />
                <span style={{ fontFamily:'JetBrains Mono, monospace', color:'var(--blue)' }}>2402</span>
                {' '}= Floor <b>2</b>, Aisle <b>4</b>, Section <b>02</b>
              </div>
              <input ref={codeRef} autoFocus type="text" inputMode="numeric"
                value={shelfCode} onChange={e => setShelfCode(e.target.value)}
                onKeyDown={e => e.key==='Enter' && submitCode()}
                placeholder="e.g. 2402" maxLength={6}
                style={{ width:'100%', background:'var(--surface2)', border:'2px solid var(--blue)',
                  borderRadius:10, padding:14, color:'var(--text)', outline:'none',
                  fontSize:36, fontWeight:700, textAlign:'center',
                  fontFamily:'JetBrains Mono, monospace', letterSpacing:'0.15em', marginBottom:12 }} />
              {shelfCode.length >= 3 && (() => {
                const p = parseShelfCode(shelfCode);
                return p ? (
                  <div style={{ display:'flex', gap:6, justifyContent:'center', marginBottom:12 }}>
                    {[['Floor',p.floor],['Aisle',p.aisle],['Section',p.sub_aisle]].map(([l,v]) => (
                      <div key={l} style={{ textAlign:'center', padding:'8px 12px', flex:1,
                        background:'var(--surface2)', borderRadius:8, border:'1px solid var(--border)' }}>
                        <div style={{ fontSize:10, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.06em' }}>{l}</div>
                        <div style={{ fontSize:18, fontWeight:700, fontFamily:'JetBrains Mono, monospace' }}>{v}</div>
                      </div>
                    ))}
                  </div>
                ) : null;
              })()}
              {error && <div style={{ color:'var(--red)', fontSize:13, marginBottom:10 }}>⚠️ {error}</div>}
              <BigBtn onClick={submitCode} disabled={shelfCode.length < 3}>Confirm Shelf →</BigBtn>
            </Card>
          ) : (
            <>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14,
                padding:'10px 14px', background:'var(--surface)', borderRadius:12, border:'1px solid var(--blue)' }}>
                <span style={{ fontSize:22, fontFamily:'JetBrains Mono, monospace', fontWeight:800,
                  color:'var(--blue)', letterSpacing:'0.1em' }}>{shelfCode}</span>
                <div style={{ fontSize:13, color:'var(--muted)' }}>
                  Floor {parsed.floor} · Aisle {parsed.aisle} · Section {parsed.sub_aisle}
                </div>
                <span style={{ marginLeft:'auto', fontSize:13, color:'var(--muted)' }}>{sequence.length} items</span>
              </div>

              <ScanInput value={scan} onChange={setScan} onSubmit={scanProduct}
                placeholder={`Scan for position ${sequence.length+1}...`} />
              <button onClick={() => setShowCam(true)} style={{
                width:'100%', marginTop:10, padding:'13px',
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:12, color:'var(--muted)', fontSize:14,
                display:'flex', alignItems:'center', justifyContent:'center', gap:8, cursor:'pointer',
              }}>
                📷 <span>Open Camera Scanner</span>
              </button>

              {loading && <Spinner size={22} />}
              {error && (
                <div style={{ padding:'10px 14px', background:'rgba(239,68,68,0.1)',
                  border:'1px solid rgba(239,68,68,0.3)', borderRadius:10,
                  color:'var(--red)', fontSize:13, marginTop:10, marginBottom:4 }}>
                  ❌ {error}
                </div>
              )}

              {sequence.length === 0 ? (
                <div style={{ textAlign:'center', padding:'32px 0', color:'var(--muted)', fontSize:14 }}>
                  Scan the first product to begin
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:12, marginBottom:16 }}>
                  {sequence.map(item => (
                    <Card key={item.seq}>
                      <div style={{ padding:'12px 14px', display:'flex', alignItems:'center', gap:12 }}>
                        <div style={{ width:36, height:36, borderRadius:10, background:'var(--blue)',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          fontWeight:800, fontSize:16, flexShrink:0 }}>{item.seq}</div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontWeight:600, fontSize:14, overflow:'hidden',
                            textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.product.name}</div>
                          <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'JetBrains Mono, monospace' }}>
                            {item.product.sku}
                          </div>
                        </div>
                        <input type="number" inputMode="numeric" value={item.qty}
                          onChange={e => updateQty(item.seq, e.target.value)}
                          style={{ width:56, background:'var(--surface2)', border:'1px solid var(--border)',
                            borderRadius:8, padding:6, color:'var(--text)', fontSize:15,
                            fontWeight:700, textAlign:'center', outline:'none',
                            fontFamily:'JetBrains Mono, monospace' }} />
                        <button onClick={() => removeItem(item.seq)}
                          style={{ background:'none', border:'none', color:'var(--muted)',
                            fontSize:20, lineHeight:1, cursor:'pointer', padding:4 }}>×</button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {sequence.length > 0 && (
                <BigBtn onClick={saveAll} disabled={saving} variant="success">
                  {saving ? 'Saving...' : `Save ${sequence.length} Products to Shelf ${shelfCode}`}
                </BigBtn>
              )}
            </>
          )}
        </Content>
        {toast && <Toast message={toast.message} type={toast.type} />}
      </Screen>
    </>
  );
}
