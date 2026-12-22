import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { DataProvider } from './data/DataContext';
import { ToastProvider } from './components/ui/Toast';
import { ModalProvider } from './components/ui/Modal';
import { CurrentBrandProvider } from './features/brand/CurrentBrand';
import './styles/global.css';

// HashRouter: הכתובות נראות כמו .../#/brand/castro, כך שהאתר עובד ב-GitHub Pages בלי הגדרות שרת
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataProvider>
      <ToastProvider>
        <HashRouter>
          <CurrentBrandProvider>
            <ModalProvider>
              <App />
            </ModalProvider>
          </CurrentBrandProvider>
        </HashRouter>
      </ToastProvider>
    </DataProvider>
  </StrictMode>,
);
