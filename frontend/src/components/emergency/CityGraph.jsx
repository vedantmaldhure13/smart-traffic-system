import { useMemo } from 'react'
import { motion } from 'framer-motion'

export default function CityGraph({ graph, positions, path, animatingNode, negativeMode }) {
  const nodes = Object.keys(graph)
  
  // Calculate SVG viewBox based on positions
  const padding = 60
  const maxX = Math.max(...nodes.map(n => positions[n]?.x || 0)) + padding * 2
  const maxY = Math.max(...nodes.map(n => positions[n]?.y || 0)) + padding * 2

  // Build edge list (deduplicated)
  const edges = useMemo(() => {
    const seen = new Set()
    const result = []
    for (const u of nodes) {
      for (const [v, w] of Object.entries(graph[u] || {})) {
        const key = [u, v].sort().join('-')
        if (!seen.has(key)) {
          seen.add(key)
          result.push({ from: u, to: v, weight: w, isNegative: w < 0 })
        }
      }
    }
    return result
  }, [graph, nodes])

  // Check if edge is on the path
  const isOnPath = (u, v) => {
    if (!path || path.length < 2) return false
    for (let i = 0; i < path.length - 1; i++) {
      if ((path[i] === u && path[i + 1] === v) || (path[i] === v && path[i + 1] === u)) {
        return true
      }
    }
    return false
  }

  const sourceNode = path?.[0]
  const targetNode = path?.[path.length - 1]

  return (
    <div className="relative w-full" style={{ minHeight: 420 }}>
      {/* Grid background */}
      <div className="absolute inset-0 rounded-lg overflow-hidden opacity-30">
        <div className="w-full h-full" style={{
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(0,229,160,0.08) 0%, transparent 70%),
            linear-gradient(rgba(0,229,160,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,229,160,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 30px 30px, 30px 30px'
        }} />
      </div>

      <svg viewBox={`0 0 ${maxX} ${maxY}`} className="w-full h-full relative z-10" style={{ minHeight: 400 }}>
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-strong">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Edges */}
        {edges.map(({ from, to, weight, isNegative }) => {
          const p1 = positions[from]
          const p2 = positions[to]
          if (!p1 || !p2) return null
          const onPath = isOnPath(from, to)
          const midX = (p1.x + p2.x) / 2 + padding
          const midY = (p1.y + p2.y) / 2 + padding

          return (
            <g key={`${from}-${to}`}>
              {/* Edge line */}
              <line
                x1={p1.x + padding} y1={p1.y + padding}
                x2={p2.x + padding} y2={p2.y + padding}
                stroke={onPath ? '#ffffff' : isNegative ? '#ff4757' : '#2a3a52'}
                strokeWidth={onPath ? 3 : 1.5}
                strokeDasharray={isNegative ? '6 4' : 'none'}
                filter={onPath ? 'url(#glow)' : 'none'}
              />
              {/* Weight label */}
              <rect
                x={midX - 12} y={midY - 10}
                width={24} height={18}
                rx={4}
                fill={isNegative ? '#ff475720' : '#0f1520'}
                stroke={isNegative ? '#ff475740' : '#1f2d42'}
                strokeWidth={0.5}
              />
              <text
                x={midX} y={midY + 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isNegative ? '#ff4757' : onPath ? '#ffffff' : '#64748b'}
                fontSize={11}
                fontWeight={onPath ? 700 : 400}
                fontFamily="Inter, sans-serif"
              >
                {weight}
              </text>
            </g>
          )
        })}

        {/* Nodes */}
        {nodes.map(node => {
          const pos = positions[node]
          if (!pos) return null
          const x = pos.x + padding
          const y = pos.y + padding
          const isSource = node === sourceNode
          const isTarget = node === targetNode
          const isAnimating = node === animatingNode
          const isPath = path?.includes(node)

          let fill = '#1a2435'
          let stroke = '#2a3a52'
          let textColor = '#94a3b8'
          if (isSource) { fill = '#00e5a020'; stroke = '#00e5a0'; textColor = '#00e5a0' }
          else if (isTarget) { fill = '#ff475720'; stroke = '#ff4757'; textColor = '#ff4757' }
          else if (isPath) { fill = '#00d4ff10'; stroke = '#00d4ff'; textColor = '#00d4ff' }

          return (
            <g key={node}>
              {/* Pulse ring for animating node */}
              {isAnimating && (
                <motion.circle
                  cx={x} cy={y} r={24}
                  fill="none"
                  stroke="#00e5a0"
                  strokeWidth={2}
                  initial={{ r: 18, opacity: 1 }}
                  animate={{ r: 32, opacity: 0 }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                />
              )}
              {/* Node circle */}
              <circle
                cx={x} cy={y} r={18}
                fill={fill}
                stroke={stroke}
                strokeWidth={isPath ? 2 : 1}
                filter={isAnimating ? 'url(#glow-strong)' : isPath ? 'url(#glow)' : 'none'}
              />
              {/* Node label */}
              <text
                x={x} y={y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={textColor}
                fontSize={14}
                fontWeight={700}
                fontFamily="Inter, sans-serif"
              >
                {node}
              </text>
              {/* Ambulance emoji on animating node */}
              {isAnimating && (
                <text x={x} y={y - 28} textAnchor="middle" fontSize={18}>🚑</text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
