import { motion } from 'framer-motion'

export default function TrafficLight({ direction, status, horizontal = false }) {
  const lights = [
    { color: 'red', bg: 'bg-red-500', glow: 'light-glow-red' },
    { color: 'amber', bg: 'bg-amber-400', glow: 'light-glow-amber' },
    { color: 'green', bg: 'bg-green-400', glow: 'light-glow-green' },
  ]

  const activeIndex = status === 'green' ? 2 : status === 'yellow' ? 1 : 0

  return (
    <div className={`flex ${horizontal ? 'flex-row' : 'flex-col'} gap-1.5 p-2 bg-dark-900 rounded-lg border border-dark-600`}>
      {lights.map((light, i) => (
        <motion.div
          key={light.color}
          animate={{
            opacity: i === activeIndex ? 1 : 0.15,
            scale: i === activeIndex ? 1.05 : 1,
            boxShadow: i === activeIndex ? undefined : 'none' // Remove glow for inactive lights
          }}
          transition={{ duration: 0.3 }}
          className={`w-5 h-5 rounded-full ${light.bg} ${i === activeIndex ? light.glow : ''}`}
        />
      ))}
    </div>
  )
}
