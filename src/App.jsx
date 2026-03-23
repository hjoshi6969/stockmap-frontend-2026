import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import ItemInfo from './screens/ItemInfo';
import CycleCount from './screens/CycleCount';
import ShelfSequence from './screens/ShelfSequence';
import AddProduct from './screens/AddProduct';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ background: 'var(--bg)', minHeight: '100dvh' }}>
        <Routes>
          <Route path="/"      element={<ItemInfo />} />
          <Route path="/count" element={<CycleCount />} />
          <Route path="/shelf" element={<ShelfSequence />} />
          <Route path="/add"   element={<AddProduct />} />
        </Routes>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}
