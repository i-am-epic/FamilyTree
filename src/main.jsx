import React from 'react'
import ReactDOM from 'react-dom/client'
import { ReactFlowProvider } from 'reactflow'
import FamilyTree from './FamilyTree.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ReactFlowProvider>
      <FamilyTree />
    </ReactFlowProvider>
  </React.StrictMode>,
)
