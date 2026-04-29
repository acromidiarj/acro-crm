import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

document.addEventListener('DOMContentLoaded', () => {
    const rootEl = document.getElementById('acrocrm-react-root');
    if (rootEl) {
        const root = createRoot(rootEl);
        root.render(<App />);
    }
});
