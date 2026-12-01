import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import './styles.shop.css'
import './styles.extra.css'
import './styles.responsive.css'
import './styles.final.css'
import './styles.market.css'
import './styles.dash.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
