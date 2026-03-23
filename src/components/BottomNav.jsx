// ── BottomNav.jsx ─────────────────────────────────────────────────────────────
import { useLocation, useNavigate } from 'react-router-dom';

const tabs = [
  { path: '/',          icon: '📦', label: 'Item Info' },
  { path: '/count',     icon: '🔄', label: 'Cycle Count' },
  { path: '/shelf',     icon: '📐', label: 'Shelf Seq' },
  { path: '/add',       icon: '➕', label: 'Add Product' },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 480,
      background: 'var(--surface)', borderTop: '1px solid var(--border)',
      display: 'flex', zIndex: 100,
      paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    }}>
      {tabs.map(tab => {
        const active = location.pathname === tab.path;
        return (
          <button key={tab.path} onClick={() => navigate(tab.path)} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            padding: '10px 4px 10px', border: 'none', background: 'none', cursor: 'pointer',
            borderTop: `2px solid ${active ? 'var(--blue)' : 'transparent'}`,
            transition: 'border-color 0.15s',
          }}>
            <span style={{ fontSize: 22, marginBottom: 3 }}>{tab.icon}</span>
            <span style={{ fontSize: 10, fontWeight: active ? 600 : 400,
              color: active ? 'var(--blue)' : 'var(--muted)', letterSpacing: '0.02em' }}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
