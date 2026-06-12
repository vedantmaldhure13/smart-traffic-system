import { useEffect } from 'react'
import { Activity, Wifi, WifiOff } from 'lucide-react'
import { useTrafficStore } from '../../store/trafficStore'
import client from '../../api/client'

const tabs = [
  { id: 'intersection', label: 'Intersection Simulator', icon: '⚡' },
  { id: 'emergency', label: 'Emergency Routing', icon: '🚑' },
  { id: 'complexity', label: 'Complexity Dashboard', icon: '📊' },
  { id: 'patrol', label: 'Patrol Optimizer', icon: '🛡️' },
]

export default function Navbar({ activeTab, setActiveTab }) {
  const { backendOnline, setBackendOnline } = useTrafficStore()

  useEffect(() => {
    const checkHealth = async () => {
      try {
        await client.get('/health')
        setBackendOnline(true)
      } catch {
        setBackendOnline(false)
      }
    }
    checkHealth()
    const interval = setInterval(checkHealth, 5000)
    return () => clearInterval(interval)
  }, [setBackendOnline])

  return (
    <nav className="sticky top-0 z-50 bg-dark-900/90 backdrop-blur-xl border-b border-dark-600">
      <div className="max-w-[1600px] mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-accent-green/20 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-accent-green" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                KINETIC <span className="text-accent-green">COMMAND</span>
              </h1>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
                  ${activeTab === tab.id
                    ? 'bg-accent-green/10 text-accent-green border border-accent-green/20'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-dark-700'
                  }`}
              >
                <span>{tab.icon}</span>
                <span className="hidden lg:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Status */}
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border
              ${backendOnline
                ? 'border-accent-green/30 text-accent-green bg-accent-green/5'
                : 'border-accent-red/30 text-accent-red bg-accent-red/5'
              }`}
            >
              {backendOnline ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
                  <Wifi className="w-3 h-3" />
                  <span>SYSTEM: ONLINE</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-accent-red" />
                  <WifiOff className="w-3 h-3" />
                  <span>OFFLINE</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
