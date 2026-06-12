import { useState } from 'react'
import Navbar from './components/layout/Navbar'
import IntersectionSim from './components/intersection/IntersectionSim'
import EmergencyPanel from './components/emergency/EmergencyPanel'
import ComplexityDashboard from './components/complexity/ComplexityDashboard'
import PatrolPanel from './components/patrol/PatrolPanel'

export default function App() {
  const [activeTab, setActiveTab] = useState('intersection')

  const renderPanel = () => {
    switch (activeTab) {
      case 'intersection': return <IntersectionSim />
      case 'emergency': return <EmergencyPanel />
      case 'complexity': return <ComplexityDashboard />
      case 'patrol': return <PatrolPanel />
      default: return <IntersectionSim />
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 grid-pattern">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="max-w-[1600px] mx-auto px-6 py-6">
        {renderPanel()}
      </main>
      <footer className="border-t border-dark-700 py-4 mt-8">
        <div className="max-w-[1600px] mx-auto px-6 flex justify-between text-xs text-gray-600">
          <span>ENGINE: V8-CORE-KINETIC</span>
          <span>© 2024 KINETIC COMMAND UI SYSTEM — DAA Mini Project</span>
        </div>
      </footer>
    </div>
  )
}
