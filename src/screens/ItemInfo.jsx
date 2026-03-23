import { useState } from 'react';
import { products as api } from '../api';
import { Screen, TopBar, Content, ScanInput, SearchInput, Card, Spinner, ProductCard } from '../components/ui';
import BarcodeScanner from '../components/BarcodeScanner';

export default function ItemInfo() {
  const [scan, setScan]       = useState('');
  const [search, setSearch]   = useState('');
  const [results, setResults] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [mode, setMode]       = useState('scan');
  const [showCam, setShowCam] = useState(false);

  const lookupBarcode = async (code) => {
    if (!code?.trim()) return;
    setLoading(true); setError(''); setProduct(null);
    try {
      const r = await api.getByBarcode(code.trim());
      setProduct(r.data.data);
    } catch {
      setError(`No product found for "${code}"`);
    } finally { setLoading(false); setScan(''); }
  };

  const handleSearch = (v) => {
    setSearch(v);
    if (!v.trim()) { setResults([]); return; }
    setLoading(true);
    api.getAll({ search: v, limit: 20 })
      .then(r => setResults(r.data.data))
      .finally(() => setLoading(false));
  };

  return (
    <>
      {showCam && (
        <BarcodeScanner
          onScan={(code) => { setShowCam(false); lookupBarcode(code); }}
          onClose={() => setShowCam(false)}
        />
      )}
      <Screen>
        <TopBar title="📦 Item Info" right={
          <div style={{ display:'flex', background:'var(--surface2)', borderRadius:8, padding:3, gap:2 }}>
            {['scan','search'].map(m => (
              <button key={m} onClick={() => { setMode(m); setProduct(null); setResults([]); setError(''); }}
                style={{ padding:'5px 14px', borderRadius:6, border:'none', fontSize:12, fontWeight:500,
                  background: mode===m ? 'var(--blue)' : 'none',
                  color: mode===m ? '#fff' : 'var(--muted)', cursor:'pointer' }}>
                {m==='scan' ? '📷 Scan' : '🔍 Search'}
              </button>
            ))}
          </div>
        } />
        <Content>
          {mode === 'scan' ? (
            <>
              <ScanInput value={scan} onChange={setScan} onSubmit={lookupBarcode}
                placeholder="Scan or enter barcode..." />
              <button onClick={() => setShowCam(true)} style={{
                width:'100%', marginTop:10, padding:'13px',
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:12, color:'var(--muted)', fontSize:14,
                display:'flex', alignItems:'center', justifyContent:'center', gap:8, cursor:'pointer',
              }}>
                📷 <span>Open Camera Scanner</span>
              </button>
            </>
          ) : (
            <>
              <SearchInput value={search} onChange={handleSearch} placeholder="Search name, SKU..." />
              {results.length > 0 && (
                <div style={{ marginTop:12, display:'flex', flexDirection:'column', gap:8 }}>
                  {results.map(p => (
                    <Card key={p.id} onClick={() => lookupBarcode(p.sku)}
                      style={{ padding:'14px 16px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <div>
                        <div style={{ fontWeight:600, fontSize:14 }}>{p.name}</div>
                        <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'JetBrains Mono, monospace' }}>{p.sku}</div>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontWeight:700, color:'var(--green)' }}>${parseFloat(p.price).toFixed(2)}</div>
                        <div style={{ fontSize:12, color: p.is_low_stock ? 'var(--red)' : 'var(--muted)' }}>{p.quantity} in stock</div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
          {loading && <Spinner />}
          {error && (
            <div style={{ marginTop:16, padding:'14px 16px', background:'rgba(239,68,68,0.1)',
              border:'1px solid rgba(239,68,68,0.3)', borderRadius:12, color:'var(--red)', fontSize:14 }}>
              ❌ {error}
            </div>
          )}
          {product && <div style={{ marginTop:16 }}><ProductCard product={product} /></div>}
        </Content>
      </Screen>
    </>
  );
}
