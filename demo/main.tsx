import { createRoot } from 'react-dom/client';
import { DemoApp } from './demo-app.tsx';
import './demo.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Demo root element not found');
}

createRoot(container).render(<DemoApp />);
