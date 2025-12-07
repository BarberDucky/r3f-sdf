import { StrictMode, createContext } from 'react'
import { createRoot } from 'react-dom/client'
import * as dat from 'dat.gui'
import './index.css'
import App from './App.tsx'


const GUI = new dat.GUI()
export const GuiContext = createContext(GUI)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GuiContext value={GUI}>
      <App />
    </GuiContext>
  </StrictMode>,
)
