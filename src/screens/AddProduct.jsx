import { useState } from 'react';
import { products as api } from '../api';
import { Screen, TopBar, Content, Card, ScanInput, BigBtn, SmBtn, Toast } from '../components/ui';
import BarcodeScanner from '../components/BarcodeScanner';

function generateUPC() {
  const digits = Array.from({ length:11 }, () => Math.floor(Math.random()*10));
  const sum = digits.reduce((acc,d,i) => acc + (i%2===0 ? d*3 : d), 0);
  return [...digits, (10-(sum%10))%10].join('');
}

const EMPTY = { name:'', sku:'', barcode:'', category_id:'', description:'',
  price:'', cost:'', quantity:'', low_stock_threshold:'10', unit:'each', supplier:'' };

export default function AddProduct() {
  const [form, setForm]     = useState(EMPTY);
  const [scan, setScan]     = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast]   = useState(null);
  const [error, setError]   = useState('');
  const [step, setStep]     = useState('barcode');
  const [showCam, setShowCam] = useState(false);

  const showToast = (message, type='success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const f = (k,v) => setForm(p => ({ ...p, [k]:v }));

  const handleBarcode = (code) => {
    if (!code?.trim()) return;
    f('barcode', code.trim());
    if (!form.sku) f('sku', `PRD-${code.trim().slice(-6)}`);
    setScan(''); setStep('details');
  };

  const handleCameraScan = (code) => {
    setShowCam(false);
    handleBarcode(code);
  };

  const save = async () => {
    if (!form.name?.trim()) return setError('Product name is required');
    if (!form.sku?.trim())  return setError('SKU is required');
    setSaving(true); setError('');
    try {
      await api.create({ ...form,
        price: parseFloat(form.price)||0, cost: parseFloat(form.cost)||0,
        quantity: parseInt(form.quantity)||0,
        low_stock_threshold: parseInt(form.low_stock_threshold)||10,
        category_id: form.category_id || null,
      });
      showToast(`${form.name} added!`);
      setForm(EMPTY); setStep('barcode');
    } catch(e) {
      setError(e.response?.data?.error || 'Failed to save product');
    } finally { setSaving(false); }
  };

  return (
    <>
      {showCam && <BarcodeScanner onScan={handleCameraScan} onClose={() => setShowCam(false)} />}
      <Screen>
        <TopBar title="➕ Add Product" right={
          step==='details' && <SmBtn onClick={() => setStep('barcode')} variant="ghost">← Back</SmBtn>
        } />
        <Content>
          {step === 'barcode' ? (
            <>
              <div style={{ fontSize:13, color:'var(--muted)', marginBottom:16, lineHeight:1.7 }}>
                Scan or enter the barcode, or assign one automatically.
              </div>
              <ScanInput value={scan} onChange={setScan} onSubmit={handleBarcode}
                placeholder="Scan or type barcode..." />
              <button onClick={() => setShowCam(true)} style={{
                width:'100%', marginTop:10, padding:'13px',
                background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:12, color:'var(--muted)', fontSize:14,
                display:'flex', alignItems:'center', justifyContent:'center', gap:8, cursor:'pointer',
              }}>
                📷 <span>Open Camera Scanner</span>
              </button>
              <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:16 }}>
                <Card style={{ padding:16 }}>
                  <div style={{ fontSize:14, fontWeight:600, marginBottom:6 }}>🎲 Auto-assign UPC</div>
                  <div style={{ fontSize:13, color:'var(--muted)', marginBottom:14 }}>
                    No barcode? We'll generate a unique code.
                  </div>
                  <BigBtn onClick={() => {
                    const upc = generateUPC();
                    f('barcode', upc);
                    if (!form.sku) f('sku', `PRD-${upc.slice(-6)}`);
                    setStep('details');
                  }}>Generate & Assign UPC</BigBtn>
                </Card>
                <BigBtn onClick={() => setStep('details')} variant="ghost">
                  Skip — Add Without Barcode
                </BigBtn>
              </div>
            </>
          ) : (
            <>
              {form.barcode && (
                <div style={{ padding:'12px 16px', background:'var(--surface)',
                  border:'1px solid var(--border)', borderRadius:12, marginBottom:16,
                  display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontSize:11, color:'var(--muted)', marginBottom:2 }}>BARCODE / UPC</div>
                    <div style={{ fontSize:16, fontWeight:700, fontFamily:'JetBrains Mono, monospace',
                      color:'var(--blue)' }}>{form.barcode}</div>
                  </div>
                  <SmBtn onClick={() => { f('barcode',''); setStep('barcode'); }} variant="ghost">Change</SmBtn>
                </div>
              )}
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                <Field label="Product Name *" value={form.name} onChange={v => f('name',v)} placeholder="e.g. USB-C Hub" />
                <Field label="SKU *" value={form.sku} onChange={v => f('sku',v)} placeholder="e.g. ELEC-001" mono />
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  <Field label="Price ($)" value={form.price} onChange={v => f('price',v)} placeholder="0.00" type="number" />
                  <Field label="Cost ($)" value={form.cost} onChange={v => f('cost',v)} placeholder="0.00" type="number" />
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  <Field label="Quantity" value={form.quantity} onChange={v => f('quantity',v)} placeholder="0" type="number" />
                  <Field label="Low Stock Alert" value={form.low_stock_threshold} onChange={v => f('low_stock_threshold',v)} placeholder="10" type="number" />
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  <Field label="Unit" value={form.unit} onChange={v => f('unit',v)} placeholder="each" />
                  <Field label="Supplier" value={form.supplier} onChange={v => f('supplier',v)} placeholder="Supplier" />
                </div>
                <div>
                  <div style={{ fontSize:12, color:'var(--muted)', marginBottom:5, fontWeight:500 }}>Description</div>
                  <textarea value={form.description} onChange={e => f('description',e.target.value)}
                    placeholder="Optional..." rows={3}
                    style={{ width:'100%', background:'var(--surface2)', border:'1px solid var(--border)',
                      borderRadius:10, padding:'12px 14px', color:'var(--text)', fontSize:15,
                      outline:'none', resize:'none', fontFamily:'inherit' }} />
                </div>
              </div>
              {error && (
                <div style={{ padding:12, background:'rgba(239,68,68,0.1)',
                  border:'1px solid rgba(239,68,68,0.3)', borderRadius:10,
                  color:'var(--red)', fontSize:13, marginTop:12 }}>⚠️ {error}</div>
              )}
              <div style={{ marginTop:20 }}>
                <BigBtn onClick={save} disabled={saving} variant="success">
                  {saving ? 'Saving...' : '✓ Add Product'}
                </BigBtn>
              </div>
            </>
          )}
        </Content>
        {toast && <Toast message={toast.message} type={toast.type} />}
      </Screen>
    </>
  );
}

function Field({ label, value, onChange, placeholder, type='text', mono=false }) {
  return (
    <div>
      <div style={{ fontSize:12, color:'var(--muted)', marginBottom:5, fontWeight:500 }}>{label}</div>
      <input type={type} inputMode={type==='number' ? 'numeric' : 'text'}
        value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ width:'100%', background:'var(--surface2)', border:'1px solid var(--border)',
          borderRadius:10, padding:'12px 14px', color:'var(--text)', fontSize:15, outline:'none',
          fontFamily: mono ? 'JetBrains Mono, monospace' : 'inherit' }} />
    </div>
  );
}
