import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTrafficStore } from '../../store/trafficStore'
import client from '../../api/client'
import CityGraph from './CityGraph'

const NODE_LABELS = {
  A: 'Central Precinct', B: 'North Station', C: 'South Market', D: 'City Hub',
  E: 'East Terminal', F: 'West Plaza', G: 'Tech Park', H: 'Emergency Ward'
}

export default function EmergencyPanel() {
  const {
    selectedSource, setSelectedSource,
    selectedTarget, setSelectedTarget,
    selectedAlgo, setSelectedAlgo,
    emergencyResult, setEmergencyResult,
    negativeMode, setNegativeMode,
  } = useTrafficStore()

  const [graphData, setGraphData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [comparisonResult, setComparisonResult] = useState(null)
  const [animatingNode, setAnimatingNode] = useState(null)

  // Fetch graph on mount and when mode changes
  useEffect(() => {
    const fetchGraph = async () => {
      const type = negativeMode ? 'negative' : 'city'
      const res = await client.get(`/sample-graph?type=${type}`)
      setGraphData(res.data)
    }
    fetchGraph()
  }, [negativeMode])

  const findRoute = useCallback(async () => {
    if (!graphData) return
    setLoading(true)
    setError(null)
    setComparisonResult(null)

    try {
      // Run selected algorithm
      const res = await client.post('/emergency-route', {
        graph: graphData.graph,
        source: selectedSource,
        target: selectedTarget,
        algo: selectedAlgo
      })
      setEmergencyResult(res.data)

      // Animate ambulance along path
      if (res.data.path) {
        for (let i = 0; i < res.data.path.length; i++) {
          await new Promise(r => setTimeout(r, 600))
          setAnimatingNode(res.data.path[i])
        }
        setTimeout(() => setAnimatingNode(null), 1000)
      }

      // Also run comparison
      const otherAlgo = selectedAlgo === 'dijkstra' ? 'bellman_ford' : 'dijkstra'
      try {
        const compRes = await client.post('/emergency-route', {
          graph: graphData.graph,
          source: selectedSource,
          target: selectedTarget,
          algo: otherAlgo
        })
        setComparisonResult({ ...compRes.data, success: true })
      } catch (e) {
        setComparisonResult({ algorithm: otherAlgo, error: e.response?.data?.error || 'Failed', success: false })
      }
    } catch (e) {
      if (e.response?.data?.error) {
        setError(e.response.data.error)
        setEmergencyResult(null)
        // Try other algo for comparison
        const otherAlgo = selectedAlgo === 'dijkstra' ? 'bellman_ford' : 'dijkstra'
        try {
          const compRes = await client.post('/emergency-route', {
            graph: graphData.graph,
            source: selectedSource,
            target: selectedTarget,
            algo: otherAlgo
          })
          setComparisonResult({ ...compRes.data, success: true })
        } catch { setComparisonResult(null) }
      }
    }
    setLoading(false)
  }, [graphData, selectedSource, selectedTarget, selectedAlgo, setEmergencyResult])

  const nodes = graphData ? Object.keys(graphData.graph) : []

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-accent-green font-semibold tracking-[0.2em] mb-1">EMERGENCY OPERATIONS</div>
          <h2 className="text-3xl font-extrabold text-white">
            Emergency Vehicle <span className="text-accent-green">Routing</span>
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Graph visualization - 2 cols */}
        <div className="lg:col-span-2 glass-card p-6">
          {graphData && (
            <CityGraph
              graph={graphData.graph}
              positions={graphData.positions}
              path={emergencyResult?.path}
              animatingNode={animatingNode}
              negativeMode={negativeMode}
            />
          )}
          {/* Legend */}
          <div className="flex items-center gap-6 mt-4 justify-center">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="w-3 h-3 rounded-full bg-accent-green" /> SOURCE
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="w-3 h-3 rounded-full bg-accent-red" /> DEST
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="w-6 h-0.5 bg-white" /> PATH
            </div>
            {negativeMode && (
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="w-6 h-0.5 bg-accent-red border-dashed" style={{ borderTop: '2px dashed #ff4757' }} /> NEGATIVE WEIGHT
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
              <span className="text-accent-cyan">🔧</span> ROUTING CONFIG
            </h3>

            <div className="mb-4">
              <label className="text-[10px] text-gray-500 tracking-[0.15em] block mb-2">SOURCE NODE</label>
              <select
                id="select-source"
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value)}
                className="w-full bg-dark-700 border border-dark-500 rounded-lg px-3 py-2.5 text-sm text-white focus:border-accent-green/50 focus:outline-none"
              >
                {nodes.map(n => (
                  <option key={n} value={n}>Node {n} ({NODE_LABELS[n]})</option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="text-[10px] text-gray-500 tracking-[0.15em] block mb-2">DESTINATION</label>
              <select
                id="select-target"
                value={selectedTarget}
                onChange={(e) => setSelectedTarget(e.target.value)}
                className="w-full bg-dark-700 border border-dark-500 rounded-lg px-3 py-2.5 text-sm text-white focus:border-accent-green/50 focus:outline-none"
              >
                {nodes.map(n => (
                  <option key={n} value={n}>Node {n} ({NODE_LABELS[n]})</option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="text-[10px] text-gray-500 tracking-[0.15em] block mb-2">ALGORITHM SELECTION</label>
              <div className="grid grid-cols-2 gap-2">
                {['dijkstra', 'bellman_ford'].map(algo => (
                  <button
                    key={algo}
                    id={`btn-algo-${algo}`}
                    onClick={() => setSelectedAlgo(algo)}
                    className={`py-2.5 rounded-lg text-sm font-medium transition-all
                      ${selectedAlgo === algo
                        ? 'bg-accent-green/10 text-accent-green border border-accent-green/30'
                        : 'bg-dark-700 text-gray-400 border border-dark-500 hover:border-gray-500'
                      }`}
                  >
                    {algo === 'dijkstra' ? "Dijkstra" : "Bellman-Ford"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between mb-5">
              <span className="text-xs text-gray-400 tracking-wider">NEGATIVE WEIGHT MODE</span>
              <button
                id="btn-negative-mode"
                onClick={() => setNegativeMode(!negativeMode)}
                className={`w-12 h-6 rounded-full relative transition-all duration-300 ${negativeMode ? 'bg-accent-green' : 'bg-dark-600'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all duration-300 ${negativeMode ? 'left-[26px]' : 'left-0.5'}`} />
              </button>
            </div>

            <button
              id="btn-find-route"
              onClick={findRoute}
              disabled={loading}
              className="w-full py-3 rounded-lg bg-accent-green/20 text-accent-green border border-accent-green/30 font-bold text-sm tracking-wider hover:bg-accent-green/30 transition-all disabled:opacity-50"
            >
              {loading ? '⏳ COMPUTING...' : '🚑 FIND ROUTE'}
            </button>
          </div>

          {/* Path Result */}
          <AnimatePresence>
            {emergencyResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass-card p-5"
              >
                <h3 className="text-sm font-bold flex items-center gap-2 mb-3">
                  <span className="text-accent-cyan">📊</span>
                  <span className="text-white">PATH ANALYTICS</span>
                </h3>
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <div className="text-[10px] text-gray-500 tracking-wider">TOTAL DISTANCE</div>
                    <div className="text-4xl font-black text-white">
                      {emergencyResult.distance}<span className="text-sm text-gray-500 ml-1">km</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-gray-500 tracking-wider">ALGORITHM</div>
                    <div className="text-sm font-bold text-accent-green">
                      {emergencyResult.algorithm === 'dijkstra' ? "Dijkstra's" : 'Bellman-Ford'}
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-gray-500 tracking-wider mb-2">ROUTE SEQUENCE</div>
                <div className="flex items-center gap-1 flex-wrap">
                  {emergencyResult.path.map((node, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold
                        ${i === 0 ? 'bg-accent-green/20 text-accent-green border border-accent-green/30' :
                          i === emergencyResult.path.length - 1 ? 'bg-accent-red/20 text-accent-red border border-accent-red/30' :
                            'bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20'}`}>
                        {node}
                      </span>
                      {i < emergencyResult.path.length - 1 && (
                        <span className="text-gray-600 text-xs">→</span>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4 border-accent-red/20"
            >
              <div className="flex items-start gap-2">
                <span className="text-accent-red text-lg">✕</span>
                <div>
                  <div className="text-sm font-bold text-accent-red">Algorithm Error</div>
                  <div className="text-xs text-gray-400 mt-1">{error}</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Algorithm Comparison */}
          {(emergencyResult || error) && comparisonResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4"
            >
              <h3 className="text-xs text-gray-500 tracking-[0.15em] mb-3">⚠ ALGORITHM SENSITIVITY</h3>
              {comparisonResult.success ? (
                <div className="p-3 rounded-lg bg-accent-green/5 border border-accent-green/20">
                  <div className="text-sm text-accent-green font-bold mb-1">
                    {comparisonResult.algorithm === 'dijkstra' ? "Dijkstra's" : 'Bellman-Ford'} ✓ Success
                  </div>
                  <div className="text-xs text-gray-400">
                    Distance: {comparisonResult.distance} | Path: {comparisonResult.path?.join(' → ')}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-accent-red/5 border border-accent-red/20">
                  <div className="text-sm text-accent-red font-bold mb-1">
                    {comparisonResult.algorithm === 'dijkstra' ? "Dijkstra's" : 'Bellman-Ford'} ✕ Failed
                  </div>
                  <div className="text-xs text-gray-400">{comparisonResult.error}</div>
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-3 leading-relaxed">
                <strong className="text-accent-red">Dijkstra's</strong> fails on negative weights as it assumes optimality locally. 
                <strong className="text-accent-green"> Bellman-Ford</strong> relaxes all edges V-1 times to ensure global convergence, 
                essential for handling high-interference routing.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
