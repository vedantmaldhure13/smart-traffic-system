import { motion, AnimatePresence } from 'framer-motion'

const CAR_COLORS = ['#00e5a0', '#00d4ff', '#ff9f43', '#a855f7', '#f472b6', '#60a5fa']

function Car({ index, isMoving, direction }) {
  const color = CAR_COLORS[index % CAR_COLORS.length]

  const moveVariants = {
    stopped: { x: 0, y: 0, opacity: 1 },
    moving: {
      x: direction === 'East' ? -200 : direction === 'West' ? 200 : 0,
      y: direction === 'South' ? -200 : direction === 'North' ? 200 : 0,
      opacity: 0,
      transition: { duration: 1.2 + index * 0.15, ease: 'easeIn' }
    }
  }

  return (
    <motion.div
      variants={moveVariants}
      animate={isMoving ? 'moving' : 'stopped'}
      className="flex items-center justify-center"
      style={{ width: 20, height: 14 }}
    >
      <div
        className="w-full h-full rounded-sm border border-white/10"
        style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}40` }}
      />
    </motion.div>
  )
}

export default function VehicleSprite({ direction, count, isMoving }) {
  const maxDisplay = Math.min(count, 6)
  const cars = Array.from({ length: maxDisplay }, (_, i) => i)

  // Position the queue based on direction
  const positionClasses = {
    North: 'absolute bottom-[calc(50%+60px)] left-1/2 -translate-x-[8px] flex flex-col-reverse gap-1.5',
    South: 'absolute top-[calc(50%+60px)] left-1/2 translate-x-[2px] flex flex-col gap-1.5',
    East: 'absolute left-[calc(50%+60px)] top-1/2 -translate-y-[8px] flex flex-row gap-1.5',
    West: 'absolute right-[calc(50%+60px)] top-1/2 translate-y-[2px] flex flex-row-reverse gap-1.5',
  }

  return (
    <div className={positionClasses[direction]}>
      <AnimatePresence>
        {cars.map(i => (
          <Car key={`${direction}-${i}`} index={i} isMoving={isMoving} direction={direction} />
        ))}
      </AnimatePresence>
      {count > 6 && (
        <div className="text-[9px] text-gray-500 text-center">+{count - 6}</div>
      )}
    </div>
  )
}
