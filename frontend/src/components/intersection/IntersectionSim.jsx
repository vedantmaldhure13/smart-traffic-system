import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTrafficStore } from '../../store/trafficStore'
import client from '../../api/client'
import TrafficLight from './TrafficLight'
import VehicleSprite from './VehicleSprite'

const DIRECTIONS = ['North', 'South', 'East', 'West']
const DIR_LABELS = { North: 'North Gateway', South: 'South Plaza', East: 'East Terminus', West: 'West Boulevard' }

export default function IntersectionSim() {
  const {
    vehicleCounts, setVehicleCounts,
    signalTimings, setSignalTimings,
    isRushHour, setIsRushHour,
  } = useTrafficStore()


  const [isOptimizing, setIsOptimizing] = useState(false)
  const [flowEfficiency, setFlowEfficiency] = useState(0)
  const [throughput, setThroughput] = useState(0)
  const debounceRef = useRef(null)
  const rushRef = useRef(null)

  const optimize = useCallback(async (counts) => {
    setIsOptimizing(true)
    try {
      const res = await client.post('/optimize', { vehicle_counts: counts })
      setSignalTimings(res.data)
      const total = Object.values(counts).reduce((a, b) => a + b, 0)
      setFlowEfficiency(Math.min(98, Math.round(70 + (total / 120) * 28)))
      setThroughput(Math.round(total * 3.2))
    } catch (e) {
      console.error('Optimize error:', e)
    }
    setIsOptimizing(false)
  }, [setSignalTimings])

  const handleSliderChange = (dir, value) => {
    const newCounts = { ...vehicleCounts, [dir]: parseInt(value) }
    setVehicleCounts(newCounts)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => optimize(newCounts), 300)
  }

  // Initial optimize
  useEffect(() => {
    optimize(vehicleCounts)
  }, [])

  // Rush hour mode
  useEffect(() => {
    if (isRushHour) {
      rushRef.current = setInterval(() => {
        const randomCounts = {}
        DIRECTIONS.forEach(d => {
          randomCounts[d] = Math.floor(Math.random() * 28) + 2
        })
        setVehicleCounts(randomCounts)
        optimize(randomCounts)
      }, 3000)
    } else {
      if (rushRef.current) clearInterval(rushRef.current)
    }
    return () => { if (rushRef.current) clearInterval(rushRef.current) }
  }, [isRushHour, optimize, setVehicleCounts])

  const [currentPhase, setCurrentPhase] = useState({ dir: DIRECTIONS[0], status: 'green' })
  const timingsRef = useRef(null)

  // Update timings reference when API returns new data
  useEffect(() => {
    if (signalTimings?.timings) {
      timingsRef.current = signalTimings
    }
  }, [signalTimings])

  // Robust, non-interruptible signal cycle
  useEffect(() => {
    let isMounted = true
    let timeoutId = null

    const runCycle = async () => {
      let dirIndex = 0

      while (isMounted) {
        const currentTimings = timingsRef.current?.timings || { North: 15, South: 15, East: 15, West: 15 }
        const currentTotal = timingsRef.current?.total_cycle || 60
        const dirs = Object.keys(currentTimings)
        const dir = dirs[dirIndex]

        // 1. Green Phase
        setCurrentPhase({ dir, status: 'green' })
        const greenDuration = (currentTimings[dir] / currentTotal) * 8000
        await new Promise(resolve => { timeoutId = setTimeout(resolve, greenDuration) })
        if (!isMounted) break

        // 2. Yellow Phase (fixed 2s)
        setCurrentPhase({ dir, status: 'yellow' })
        await new Promise(resolve => { timeoutId = setTimeout(resolve, 2000) })
        if (!isMounted) break

        // 3. Move to next direction
        dirIndex = (dirIndex + 1) % dirs.length
      }
    }

    if (signalTimings) {
      runCycle()
    }

    return () => {
      isMounted = false
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [!!signalTimings]) // Only restart if signalTimings go from null to present

  const winningRoad = signalTimings?.winning_road
  const waitReduction = signalTimings ? -Math.round((1 - Object.values(signalTimings.timings)[Object.keys(signalTimings.timings).length - 1] / Object.values(signalTimings.timings)[0]) * 30) : 0

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-accent-green font-semibold tracking-[0.2em] mb-1">OPERATIONS</div>
          <h2 className="text-3xl font-extrabold text-white">
            Intersection <span className="text-accent-green">Intelligence</span>
          </h2>
          <p className="text-gray-500 text-sm mt-1">SIM_ID: XA-992 // HUB_QUADRANT_4</p>
        </div>
        <div className="flex items-center gap-4">
          {isRushHour && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent-red/10 border border-accent-red/30 rush-pulse"
            >
              <span className="w-2 h-2 rounded-full bg-accent-red animate-pulse" />
              <span className="text-accent-red text-sm font-bold">RUSH HOUR ACTIVE</span>
            </motion.div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Intersection Visual — spans 2 cols */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="relative w-full aspect-square max-w-[560px] mx-auto">
            {/* Road surface */}
            <div className="absolute inset-0 flex items-center justify-center">
              {/* Vertical road */}
              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[100px] bg-dark-700/80 border-x border-dark-500/30">
                <div className="absolute left-1/2 -translate-x-[1px] top-0 bottom-0 w-[2px] road-dashes" />
              </div>
              {/* Horizontal road */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[100px] bg-dark-700/80 border-y border-dark-500/30">
                <div className="absolute top-1/2 -translate-y-[1px] left-0 right-0 h-[2px] road-dashes-h" />
              </div>

              {/* Center intersection box */}
              <div className="absolute w-[100px] h-[100px] bg-dark-600 border border-accent-green/20 flex items-center justify-center z-10">
                <div className="text-center">
                  <div className="text-2xl font-black text-accent-green glow-green">{flowEfficiency}%</div>
                  <div className="text-[9px] text-gray-400 tracking-[0.15em] mt-1">FLOW EFFICIENCY</div>
                </div>
              </div>

              {/* Zebra crossings */}
              <div className="absolute top-1/2 -translate-y-[55px] left-1/2 -translate-x-[55px] w-[10px] h-[10px]" />

              {/* North light */}
              <div className="absolute top-[calc(50%-85px)] left-1/2 translate-x-[20px] -translate-y-full z-20">
                <TrafficLight direction="North" status={currentPhase.dir === 'North' ? currentPhase.status : 'red'} />
                <div className="text-[10px] text-gray-400 text-center mt-1 tracking-wider">{DIR_LABELS.North}</div>
              </div>
              {/* South light */}
              <div className="absolute bottom-[calc(50%-85px)] left-1/2 -translate-x-[48px] translate-y-full z-20">
                <TrafficLight direction="South" status={currentPhase.dir === 'South' ? currentPhase.status : 'red'} />
                <div className="text-[10px] text-gray-400 text-center mt-1 tracking-wider">{DIR_LABELS.South}</div>
              </div>
              {/* East light */}
              <div className="absolute top-1/2 -translate-y-[48px] right-[calc(50%-85px)] translate-x-full z-20">
                <TrafficLight direction="East" status={currentPhase.dir === 'East' ? currentPhase.status : 'red'} horizontal />
                <div className="text-[10px] text-gray-400 text-center mt-1 tracking-wider">{DIR_LABELS.East}</div>
              </div>
              {/* West light */}
              <div className="absolute top-1/2 translate-y-[10px] left-[calc(50%-85px)] -translate-x-full z-20">
                <TrafficLight direction="West" status={currentPhase.dir === 'West' ? currentPhase.status : 'red'} horizontal />
                <div className="text-[10px] text-gray-400 text-center mt-1 tracking-wider">{DIR_LABELS.West}</div>
              </div>

              {/* Vehicle queues */}
              {DIRECTIONS.map(dir => (
                <VehicleSprite
                  key={dir}
                  direction={dir}
                  count={vehicleCounts[dir]}
                  isMoving={currentPhase.dir === dir && currentPhase.status === 'green'}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-lg font-bold text-white mb-1">Simulator Controls</h3>
            <p className="text-xs text-gray-500 tracking-wider mb-5">ADJUST DEMAND DENSITY PER QUADRANT</p>

            {DIRECTIONS.map(dir => (
              <div key={dir} className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-300">{dir} Entry</span>
                  <span className="text-sm font-bold text-accent-green">{vehicleCounts[dir]} units/m</span>
                </div>
                <input
                  id={`slider-${dir}`}
                  type="range"
                  min="0"
                  max="30"
                  value={vehicleCounts[dir]}
                  onChange={(e) => handleSliderChange(dir, e.target.value)}
                  className="w-full"
                />
              </div>
            ))}

            <button
              id="btn-rush-hour"
              onClick={() => setIsRushHour(!isRushHour)}
              className={`w-full py-3 rounded-lg font-bold text-sm tracking-wider transition-all duration-300 mt-2
                ${isRushHour
                  ? 'bg-accent-red/20 text-accent-red border border-accent-red/30 hover:bg-accent-red/30'
                  : 'bg-accent-green/20 text-accent-green border border-accent-green/30 hover:bg-accent-green/30'
                }`}
            >
              {isRushHour ? '⏹ STOP RUSH HOUR' : '▶ OPTIMIZE SIGNALS'}
            </button>
          </div>

          {/* Signal Timings */}
          {signalTimings && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-5"
            >
              <h3 className="text-xs text-gray-500 tracking-[0.15em] mb-4">SIGNAL TIMINGS</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(signalTimings.timings).map(([road, time]) => (
                  <div key={road} className={`p-3 rounded-lg border ${road === winningRoad ? 'border-accent-green/30 bg-accent-green/5' : 'border-dark-500 bg-dark-800'}`}>
                    <div className="text-[10px] text-gray-500 tracking-wider mb-1">{road.toUpperCase()} PHASE</div>
                    <div className={`text-2xl font-black ${road === winningRoad ? 'text-accent-green' : 'text-white'}`}>
                      {time}s
                    </div>
                    <div className="w-full bg-dark-700 h-1 rounded mt-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(time / signalTimings.total_cycle) * 100}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded ${road === winningRoad ? 'bg-accent-green' : 'bg-accent-cyan'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Warning */}
          {signalTimings && vehicleCounts[Object.keys(signalTimings.timings).pop()] > 0 && (
            <div className="glass-card p-4 border-accent-orange/20">
              <div className="flex items-start gap-2">
                <span className="text-accent-orange text-lg">⚠</span>
                <div>
                  <div className="text-sm font-bold text-white">Bottleneck Warning</div>
                  <div className="text-xs text-gray-400 mt-1">
                    {Object.keys(signalTimings.timings).pop()} congestion likely due to low priority weighting.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-accent-green">⚙</span>
            <span className="text-[10px] text-gray-500 tracking-[0.15em]">THE GREEDY CHOICE PROPERTY</span>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">
            To minimize global wait times, the system employs a <strong className="text-accent-green">Greedy Algorithm</strong>. 
            By prioritizing directions with the highest vehicle density (local optimum), we strive for an immediate 
            reduction in queue lengths proportional to real-time demand.
          </p>
        </div>
        <div className="glass-card p-5">
          <div className="text-[10px] text-gray-500 tracking-[0.15em] mb-2">GLOBAL WAIT REDUCTION</div>
          <div className="text-3xl font-black text-accent-green glow-green">{waitReduction}%</div>
          <div className="w-full bg-dark-700 h-1.5 rounded mt-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.abs(waitReduction) * 3}%` }}
              transition={{ duration: 1 }}
              className="h-full bg-accent-cyan rounded"
            />
          </div>
        </div>
        <div className="glass-card p-5">
          <div className="text-[10px] text-gray-500 tracking-[0.15em] mb-2">THROUGHPUT RATE</div>
          <div className="text-3xl font-black text-white">{throughput} <span className="text-sm text-gray-500">veh/m</span></div>
          <div className="w-full bg-dark-700 h-1.5 rounded mt-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, throughput / 2)}%` }}
              transition={{ duration: 1 }}
              className="h-full bg-accent-orange rounded"
            />
          </div>
        </div>
      </div>

      {/* Algorithm info footer */}
      <div className="mt-4 text-xs text-gray-600 text-right">
        V2.4.0 ALGORITHM: GREEDY PRIORITY V3
      </div>
    </div>
  )
}
