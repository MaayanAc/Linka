import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { DataProvider } from './data/DataContext';
import { ToastProvider } from './components/ui/Toast';
import { ModalProvider } from './components/ui/Modal';
import { CurrentBrandProvider } from './features/brand/CurrentBrand';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataProvider>
      <ToastProvider>
        <BrowserRouter>
          <CurrentBrandProvider>
            <ModalProvider>
              <App />
            </ModalProvider>
          </CurrentBrandProvider>
        </BrowserRouter>
      </ToastProvider>
    </DataProvider>
  </StrictMode>,
);
