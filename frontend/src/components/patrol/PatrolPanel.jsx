import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTrafficStore } from '../../store/trafficStore'
import client from '../../api/client'
import CityGraph from '../emergency/CityGraph'

export default function PatrolPanel() {
  const { patrolResult, setPatrolResult } = useTrafficStore()
  const [graphData, setGraphData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [startNode, setStartNode] = useState('A')
  const [animatingNode, setAnimatingNode] = useState(null)

  useEffect(() => {
    const fetchGraph = async () => {
      const res = await client.get('/sample-graph?type=small')
      setGraphData(res.data)
    }
    fetchGraph()
  }, [])

  const findPatrolRoute = async () => {
    if (!graphData) return
    setLoading(true)
    try {
      const res = await client.post('/patrol-route', {
        graph: graphData.graph,
        start: startNode
      })
      setPatrolResult(res.data)

      // Animate patrol car along path
      if (res.data.path) {
        for (let i = 0; i < res.data.path.length; i++) {
          await new Promise(r => setTimeout(r, 800))
          setAnimatingNode(res.data.path[i])
        }
        setTimeout(() => setAnimatingNode(null), 1000)
      }
    } catch (e) {
      console.error('Patrol route error:', e)
    }
    setLoading(false)
  }

  const nodes = graphData ? Object.keys(graphData.graph) : []

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-accent-green font-semibold tracking-[0.2em] mb-1">OPTIMIZATION ENGINE</div>
          <h2 className="text-3xl font-extrabold text-white">
            Patrol Route <span className="text-accent-green">Optimizer</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Deploying Traveling Salesperson Problem (TSP) heuristics to calculate the lowest-latency patrol cycle across active urban nodes.
          </p>
        </div>
        <div className="glass-card px-4 py-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
          <span className="text-xs text-gray-400">LIVE CALCULATION</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Graph visualization - 2 cols */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 mb-4">
            {graphData && (
              <CityGraph
                graph={graphData.graph}
                positions={graphData.positions}
                path={patrolResult?.path}
                animatingNode={animatingNode}
                negativeMode={false}
              />
            )}
            {/* Legend */}
            <div className="flex items-center gap-6 mt-3 justify-center">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="w-4 h-0.5 bg-accent-green" /> OPTIMAL VECTOR
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="w-4 h-0.5 bg-accent-red" /> PRUNED BRANCH
              </div>
            </div>
          </div>

          {/* Stats strip */}
          {patrolResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-3 gap-4 mb-4"
            >
              <div className="glass-card p-4">
                <div className="text-[10px] text-gray-500 tracking-wider">TOTAL DISTANCE</div>
                <div className="text-2xl font-black text-white mt-1">{patrolResult.cost} <span className="text-sm text-gray-500">KM</span></div>
              </div>
              <div className="glass-card p-4">
                <div className="text-[10px] text-gray-500 tracking-wider">NODE COUNT</div>
                <div className="text-2xl font-black text-white mt-1">{patrolResult.path?.length - 1} <span className="text-sm text-gray-500">Active</span></div>
              </div>
              <div className="glass-card p-4">
                <div className="text-[10px] text-gray-500 tracking-wider">EST. INTERVAL</div>
                <div className="text-2xl font-black text-white mt-1">{Math.round(patrolResult.cost * 2.5)} <span className="text-sm text-gray-500">MIN</span></div>
              </div>
            </motion.div>
          )}

          {/* Optimal path strip */}
          {patrolResult?.path && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4 flex items-center gap-3 overflow-x-auto"
            >
              <span className="px-3 py-1.5 rounded-lg bg-accent-green/20 text-accent-green text-xs font-bold tracking-wider border border-accent-green/30 whitespace-nowrap">
                🛡 OPTIMAL PATH
              </span>
              <div className="flex items-center gap-2">
                {patrolResult.path.map((node, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${i === 0 || i === patrolResult.path.length - 1 ? 'text-accent-green' : 'text-white'}`}>
                      {node}
                    </span>
                    {i < patrolResult.path.length - 1 && (
                      <span className="text-gray-600">→</span>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right panel - Controls + Stats */}
        <div className="space-y-4">
          {/* Controls */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4 tracking-wider">PATROL CONFIG</h3>
            <div className="mb-4">
              <label className="text-[10px] text-gray-500 tracking-[0.15em] block mb-2">START NODE</label>
              <select
                id="select-patrol-start"
                value={startNode}
                onChange={(e) => setStartNode(e.target.value)}
                className="w-full bg-dark-700 border border-dark-500 rounded-lg px-3 py-2.5 text-sm text-white focus:border-accent-green/50 focus:outline-none"
              >
                {nodes.map(n => (
                  <option key={n} value={n}>Node {n} ({graphData?.labels?.[n] || n})</option>
                ))}
              </select>
            </div>
            <button
              id="btn-find-patrol"
              onClick={findPatrolRoute}
              disabled={loading}
              className="w-full py-3 rounded-lg bg-accent-green/20 text-accent-green border border-accent-green/30 font-bold text-sm tracking-wider hover:bg-accent-green/30 transition-all disabled:opacity-50"
            >
              {loading ? '⏳ COMPUTING...' : '🛡 FIND PATROL ROUTE'}
            </button>
          </div>

          {/* Pruning Statistics */}
          {patrolResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-5"
            >
              <h3 className="text-sm font-bold text-white tracking-wider mb-4">PRUNING STATISTICS</h3>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 rounded-lg bg-dark-800 border border-dark-600 text-center">
                  <div className="text-[10px] text-gray-500 tracking-wider">EXPLORED</div>
                  <div className="text-2xl font-black text-white mt-1">{patrolResult.explored_branches}</div>
                </div>
                <div className="p-3 rounded-lg bg-dark-800 border border-dark-600 text-center">
                  <div className="text-[10px] text-gray-500 tracking-wider">PRUNED</div>
                  <div className="text-2xl font-black text-accent-green mt-1">{patrolResult.pruned_branches}</div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-dark-800 border-l-4 border-accent-green mb-4">
                <div className="text-[10px] text-gray-500 tracking-wider mb-1">SEARCH SPACE REDUCED</div>
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-black text-accent-green glow-green">{patrolResult.pruning_percentage}%</span>
                  <span className="text-lg text-accent-green mb-1">🔋</span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-gray-400">
                <div className="flex justify-between">
                  <span>Brute Force Would Check</span>
                  <span className="text-white font-bold">{patrolResult.brute_force_would_check} paths</span>
                </div>
                <div className="flex justify-between">
                  <span>B&B Actually Explored</span>
                  <span className="text-accent-green font-bold">{patrolResult.explored_branches} branches</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step-by-step trace log */}
          {patrolResult?.trace_log && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-white tracking-wider">STEP-BY-STEP TRACE</h3>
                <span className="text-[10px] px-2 py-1 rounded bg-accent-green/10 text-accent-green border border-accent-green/20">Real-time</span>
              </div>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {patrolResult.trace_log.map((entry, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`p-2.5 rounded-lg text-xs font-mono
                      ${entry.action === 'EXPLORE' ? 'trace-explore bg-accent-green/5' :
                        entry.action === 'PRUNE' ? 'trace-prune bg-accent-red/5' :
                          'trace-update bg-accent-cyan/5'}`}
                  >
                    <span className={`font-bold ${entry.action === 'EXPLORE' ? 'text-accent-green' :
                        entry.action === 'PRUNE' ? 'text-accent-red' : 'text-accent-cyan'}`}>
                      [{entry.action}]
                    </span>
                    <span className="text-gray-400 ml-2">{entry.path}</span>
                    <span className="text-gray-600 ml-2">Cost: {entry.cost}</span>
                    {entry.action === 'PRUNE' && (
                      <span className="text-accent-red/70 ml-1">≥ best</span>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
