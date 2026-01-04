import React from 'react';
      import ReactDOM from 'react-dom/client';
      import './styles/index.css';

      function App() {
        return (
          <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
            <h1>✅ Frontend is Working!</h1>
            <p>College Placement Management System</p>
            <p>React + TypeScript + Vite</p>
          </div>
        );
      }

      ReactDOM.createRoot(document.getElementById('root')!).render(
        <React.StrictMode>
          <App />
        </React.StrictMode>
      );
