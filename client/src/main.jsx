import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import { LangProvider } from './context/LangContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LangProvider>
        <AuthProvider>
          <SocketProvider>
            <App />
            <Toaster
              position="top-center"
              toastOptions={{
                style: { fontFamily: 'var(--font)', borderRadius: 12, border: '1px solid var(--line)' },
                success: { iconTheme: { primary: '#1F8A4C', secondary: '#fff' } },
              }}
            />
          </SocketProvider>
        </AuthProvider>
      </LangProvider>
    </BrowserRouter>
  </React.StrictMode>
);
