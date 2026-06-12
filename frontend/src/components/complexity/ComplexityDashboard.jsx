import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTrafficStore } from '../../store/trafficStore'
import client from '../../api/client'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COMPLEXITY_TABLE = [
  { algo: 'Greedy (Signal)', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  { algo: "Dijkstra's SSSP", best: 'O((V+E) log V)', avg: 'O((V+E) log V)', worst: 'O(V²)', space: 'O(V)' },
  { algo: 'Floyd-Warshall', best: 'O(V³)', avg: 'O(V³)', worst: 'O(V³)', space: 'O(V²)' },
  { algo: 'Bellman-Ford', best: 'O(E)', avg: 'O(V × E)', worst: 'O(V × E)', space: 'O(V)' },
  { algo: 'Branch & Bound (TSP)', best: 'O(n²)', avg: 'O(n² × 2ⁿ)', worst: 'O(n!)', space: 'O(n × 2ⁿ)' },
]

const ALGO_COLORS = {
  greedy: '#00e5a0',
  dijkstra: '#00d4ff',
  floyd_warshall: '#ff9f43',
  bellman_ford: '#a855f7',
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null
  return (
    <div className="bg-dark-800 border border-dark-500 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-gray-400 mb-1">n = {label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {entry.value?.toFixed(4)} ms
        </p>
      ))}
    </div>
  )
}

export default function ComplexityDashboard() {
  const { complexityData, setComplexityData, isBenchmarking, setIsBenchmarking } = useTrafficStore()
  const [benchmarkStatus, setBenchmarkStatus] = useState('')

  const runBenchmark = async () => {
    setIsBenchmarking(true)
    setBenchmarkStatus('Running benchmarks across input sizes...')
    try {
      const res = await client.get('/complexity-data')
      setComplexityData(res.data)
      setBenchmarkStatus('Benchmark complete!')
    } catch (e) {
      setBenchmarkStatus('Error running benchmark')
    }
    setIsBenchmarking(false)
  }

  // Prepare chart data
  const chartData = complexityData ? complexityData.sizes.map((n, i) => {
    const scaleFactor = complexityData.floyd_warshall[i]?.time_ms / (n * n * n) || 0.00001
    return {
      n,
      Greedy: complexityData.greedy[i]?.time_ms,
      Dijkstra: complexityData.dijkstra[i]?.time_ms,
      'Floyd-Warshall': complexityData.floyd_warshall[i]?.time_ms,
      'Bellman-Ford': complexityData.bellman_ford[i]?.time_ms,
      'O(n log n)': scaleFactor * n * Math.log2(n + 1) * 100,
      'O(n³)': scaleFactor * n * n * n,
    }
  }) : []

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-accent-green font-semibold tracking-[0.2em] mb-1">TECHNICAL ANALYSIS</div>
          <h2 className="text-3xl font-extrabold text-white">
            Complexity Analysis <span className="text-accent-green">Dashboard</span>
          </h2>
        </div>
        <div className="glass-card px-4 py-2 text-right">
          <div className="text-[10px] text-gray-500 tracking-wider">ACTIVE INSTANCES</div>
          <div className="text-xl font-black text-accent-green">1,204</div>
        </div>
      </div>

      {/* Chart + Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        <div className="lg:col-span-3 glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white tracking-wider">LIVE BENCHMARK</h3>
            <button
              id="btn-run-benchmark"
              onClick={runBenchmark}
              disabled={isBenchmarking}
              className="px-4 py-2 rounded-lg bg-accent-green/20 text-accent-green border border-accent-green/30 text-xs font-bold tracking-wider hover:bg-accent-green/30 transition-all disabled:opacity-50"
            >
              {isBenchmarking ? '⏳ RUNNING...' : '▶ RUN BENCHMARK'}
            </button>
          </div>

          {isBenchmarking && (
            <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-accent-cyan/5 border border-accent-cyan/10">
              <div className="w-5 h-5 border-2 border-accent-cyan border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-accent-cyan">{benchmarkStatus}</span>
            </div>
          )}

          {complexityData ? (
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2435" />
                  <XAxis dataKey="n" stroke="#64748b" fontSize={12} label={{ value: 'Input Size (n)', position: 'bottom', offset: -5, fill: '#64748b', fontSize: 11 }} />
                  <YAxis stroke="#64748b" fontSize={12} label={{ value: 'Time (ms)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="Greedy" stroke="#00e5a0" strokeWidth={2} dot={{ r: 3 }} animationDuration={2000} />
                  <Line type="monotone" dataKey="Dijkstra" stroke="#00d4ff" strokeWidth={2} dot={{ r: 3 }} animationDuration={2000} />
                  <Line type="monotone" dataKey="Floyd-Warshall" stroke="#ff9f43" strokeWidth={2} dot={{ r: 3 }} animationDuration={2000} />
                  <Line type="monotone" dataKey="Bellman-Ford" stroke="#a855f7" strokeWidth={2} dot={{ r: 3 }} animationDuration={2000} />
                  <Line type="monotone" dataKey="O(n log n)" stroke="#00e5a060" strokeWidth={1} strokeDasharray="5 5" dot={false} animationDuration={2000} />
                  <Line type="monotone" dataKey="O(n³)" stroke="#ff9f4360" strokeWidth={1} strokeDasharray="5 5" dot={false} animationDuration={2000} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-gray-600">
              <div className="text-center">
                <div className="text-4xl mb-3">📊</div>
                <p className="text-sm">Click "Run Benchmark" to generate live timing data</p>
              </div>
            </div>
          )}
        </div>

        <div className="glass-card p-5">
          <h3 className="text-sm font-bold text-accent-orange flex items-center gap-2 mb-3">
            🔴 SYSTEM INSIGHT
          </h3>
          <p className="text-xl font-extrabold text-white leading-snug mb-3">
            Floyd-Warshall (O(V³)) is the standard for All-Pairs paths via Dynamic Programming.
          </p>
          <p className="text-sm text-gray-400 leading-relaxed mb-4">
            While higher in computational cost, it provides the necessary exhaustive map for city-wide synchronization.
          </p>
          <div className="border-t border-dark-600 pt-4 mt-2">
            <div className="text-[10px] text-gray-500 tracking-wider mb-1">STABILITY SCORE</div>
            <div className="text-2xl font-black text-accent-green glow-green">99.8%</div>
          </div>
        </div>
      </div>

      {/* Complexity Table */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white tracking-[0.15em]">COMPLEXITY MATRIX</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-600">
                <th className="text-left py-3 px-4 text-[10px] text-gray-500 tracking-[0.15em] font-semibold">ALGORITHM</th>
                <th className="text-left py-3 px-4 text-[10px] text-gray-500 tracking-[0.15em] font-semibold">BEST CASE</th>
                <th className="text-left py-3 px-4 text-[10px] text-gray-500 tracking-[0.15em] font-semibold">AVERAGE CASE</th>
                <th className="text-left py-3 px-4 text-[10px] text-gray-500 tracking-[0.15em] font-semibold">WORST CASE</th>
                <th className="text-left py-3 px-4 text-[10px] text-gray-500 tracking-[0.15em] font-semibold">SPACE COMPLEXITY</th>
              </tr>
            </thead>
            <tbody>
              {COMPLEXITY_TABLE.map((row, i) => (
                <motion.tr
                  key={row.algo}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors"
                >
                  <td className="py-4 px-4 font-bold text-white">{row.algo}</td>
                  <td className="py-4 px-4 text-accent-green font-mono">{row.best}</td>
                  <td className="py-4 px-4 text-accent-cyan font-mono">{row.avg}</td>
                  <td className="py-4 px-4 text-accent-orange font-mono">{row.worst}</td>
                  <td className="py-4 px-4 text-gray-400 font-mono">{row.space}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom metric cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: '🌐', label: 'CURRENT HEAP USAGE', value: '4.2', unit: 'GB', color: 'accent-green' },
          { icon: '⚡', label: 'AVG OPTIMIZATION LATENCY', value: '124', unit: 'ms', color: 'accent-cyan' },
          { icon: '📈', label: 'NODE DENSITY INDEX', value: '0.84', unit: 'μ', color: 'accent-orange' },
        ].map(metric => (
          <div key={metric.label} className="glass-card p-5">
            <div className="flex items-center gap-2 mb-2">
              <span>{metric.icon}</span>
              <span className="text-[10px] text-gray-500 tracking-[0.15em]">{metric.label}</span>
            </div>
            <div className="text-3xl font-black text-white">
              {metric.value} <span className="text-sm text-gray-500">{metric.unit}</span>
            </div>
            <div className="w-full bg-dark-700 h-1.5 rounded mt-3 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '70%' }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className={`h-full bg-${metric.color} rounded`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
