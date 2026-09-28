import { StrictMode } from 'react'
import { AppProvider } from './context/AppContext.jsx'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* this would wrap everything inside and now location and locationRequested
    can be accessed from anywhere */}
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
)
