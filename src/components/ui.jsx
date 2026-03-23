// ── Screen wrapper ────────────────────────────────────────────────────────────
export function Screen({ children, style = {} }) {
  return (
    <div style={{
      maxWidth: 480, margin: '0 auto', minHeight: '100dvh',
      display: 'flex', flexDirection: 'column',
      background: 'var(--bg)', position: 'relative', ...style
    }}>
      {children}
    </div>
  );
}

// ── Top bar ───────────────────────────────────────────────────────────────────
export function TopBar({ title, right }) {
  return (
    <div style={{
      padding: '16px 20px 14px',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'var(--surface)', flexShrink: 0,
    }}>
      <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.01em' }}>{title}</span>
      {right}
    </div>
  );
}

// ── Scrollable content area ───────────────────────────────────────────────────
export function Content({ children, style = {} }) {
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 100px', ...style }}>
      {children}
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style = {}, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 14, overflow: 'hidden', ...style,
      cursor: onClick ? 'pointer' : 'default',
    }}>
      {children}
    </div>
  );
}

// ── Big scan input ────────────────────────────────────────────────────────────
export function ScanInput({ value, onChange, onSubmit, placeholder = 'Scan or enter barcode...', autoFocus = true }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '2px solid var(--blue)',
      borderRadius: 14, padding: '14px 16px',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <span style={{ fontSize: 22 }}>📷</span>
      <input
        autoFocus={autoFocus}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onSubmit(value)}
        placeholder={placeholder}
        style={{
          flex: 1, background: 'none', border: 'none', outline: 'none',
          color: 'var(--text)', fontSize: 16,
          fontFamily: 'JetBrains Mono, monospace',
        }}
      />
      {value && (
        <button onClick={() => { onChange(''); onSubmit && onSubmit(''); }}
          style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 20, lineHeight: 1 }}>
          ×
        </button>
      )}
    </div>
  );
}

// ── Search input ──────────────────────────────────────────────────────────────
export function SearchInput({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '12px 16px',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <span style={{ fontSize: 18, opacity: 0.5 }}>🔍</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          flex: 1, background: 'none', border: 'none', outline: 'none',
          color: 'var(--text)', fontSize: 15,
        }}
      />
      {value && (
        <button onClick={() => onChange('')}
          style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 18 }}>×</button>
      )}
    </div>
  );
}

// ── Text input ────────────────────────────────────────────────────────────────
export function TextInput({ value, onChange, placeholder, type = 'text', label, onSubmit }) {
  return (
    <div>
      {label && <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6, fontWeight: 500 }}>{label}</div>}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onSubmit?.()}
        placeholder={placeholder}
        style={{
          width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)',
          borderRadius: 10, padding: '12px 14px', color: 'var(--text)',
          fontSize: 15, outline: 'none',
        }}
      />
    </div>
  );
}

// ── Big button ────────────────────────────────────────────────────────────────
export function BigBtn({ children, onClick, variant = 'primary', disabled, style = {} }) {
  const variants = {
    primary: { background: 'var(--blue)', color: '#fff' },
    success: { background: 'var(--green)', color: '#fff' },
    danger:  { background: 'var(--red)', color: '#fff' },
    ghost:   { background: 'var(--surface2)', color: 'var(--muted)', border: '1px solid var(--border)' },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: '100%', padding: '15px', borderRadius: 12, border: 'none',
      fontSize: 16, fontWeight: 600, transition: 'opacity 0.15s',
      opacity: disabled ? 0.4 : 1, ...variants[variant], ...style,
    }}>
      {children}
    </button>
  );
}

// ── Small button ──────────────────────────────────────────────────────────────
export function SmBtn({ children, onClick, variant = 'ghost', style = {} }) {
  const variants = {
    primary: { background: 'var(--blue)', color: '#fff' },
    success: { background: 'rgba(34,197,94,0.15)', color: 'var(--green)', border: '1px solid rgba(34,197,94,0.3)' },
    danger:  { background: 'rgba(239,68,68,0.15)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.3)' },
    ghost:   { background: 'var(--surface2)', color: 'var(--muted)', border: '1px solid var(--border)' },
  };
  return (
    <button onClick={onClick} style={{
      padding: '7px 14px', borderRadius: 8, border: 'none',
      fontSize: 13, fontWeight: 500, ...variants[variant], ...style,
    }}>
      {children}
    </button>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ label, color = 'var(--blue)', bg = 'rgba(79,142,247,0.12)' }) {
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px', borderRadius: 20,
      fontSize: 12, fontWeight: 600, color, background: bg,
      letterSpacing: '0.02em',
    }}>
      {label}
    </span>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────
export function Divider() {
  return <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />;
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 28 }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
      <div style={{
        width: size, height: size, border: '2px solid var(--border)',
        borderTopColor: 'var(--blue)', borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
export function Toast({ message, type = 'success', onDone }) {
  const colors = { success: 'var(--green)', error: 'var(--red)', info: 'var(--blue)' };
  return (
    <div style={{
      position: 'fixed', bottom: 90, left: '50%', transform: 'translateX(-50%)',
      background: 'var(--surface)', border: `1px solid ${colors[type]}`,
      borderRadius: 12, padding: '12px 20px', fontSize: 14, fontWeight: 500,
      color: colors[type], zIndex: 999, whiteSpace: 'nowrap',
      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
      animation: 'slideUp 0.2s ease',
    }}>
      <style>{`@keyframes slideUp{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}`}</style>
      {type === 'success' ? '✓ ' : type === 'error' ? '✕ ' : 'ℹ '}{message}
    </div>
  );
}

// ── Product result card ───────────────────────────────────────────────────────
export function ProductCard({ product }) {
  if (!product) return null;
  const isLow = product.is_low_stock;
  return (
    <Card>
      <div style={{ padding: '16px 16px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{product.name}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              {product.sku}{product.barcode ? ` · ${product.barcode}` : ''}
            </div>
          </div>
          <Badge
            label={isLow ? 'Low Stock' : 'In Stock'}
            color={isLow ? 'var(--red)' : 'var(--green)'}
            bg={isLow ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)'}
          />
        </div>
      </div>
      <Divider />
      {/* Price row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1, background: 'var(--border)' }}>
        {[
          { label: 'Price', value: `$${parseFloat(product.price).toFixed(2)}`, color: 'var(--green)' },
          { label: 'Stock', value: `${product.quantity} ${product.unit || 'units'}`, color: isLow ? 'var(--red)' : 'var(--text)' },
          { label: 'Category', value: product.category_name || '—', color: 'var(--muted)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'var(--surface2)', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>
      {/* Locations */}
      {product.locations?.length > 0 && (
        <>
          <Divider />
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
              📍 Locations
            </div>
            {product.locations.map((l, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
                padding: '8px 10px', background: 'var(--surface2)', borderRadius: 8,
                marginBottom: 6, border: '1px solid var(--border)',
              }}>
                <span style={{ fontSize: 13, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: 'var(--blue)' }}>
                  {l.floor}{String(l.aisle).padStart(1,'0')}{String(l.sub_aisle||'').padStart(2,'0') || '??'}
                </span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Floor {l.floor} · Aisle {l.aisle} · Section {l.sub_aisle} · Shelf {l.shelf} · Seq {l.sequence}
                </span>
                <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted)' }}>{l.quantity} units</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
