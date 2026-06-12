import { create } from 'zustand'

export const useTrafficStore = create((set) => ({
  // Intersection
  vehicleCounts: { North: 10, South: 5, East: 18, West: 3 },
  setVehicleCounts: (counts) => set({ vehicleCounts: counts }),
  signalTimings: null,
  setSignalTimings: (t) => set({ signalTimings: t }),
  isRushHour: false,
  setIsRushHour: (v) => set({ isRushHour: v }),

  // Emergency
  selectedSource: 'A',
  setSelectedSource: (v) => set({ selectedSource: v }),
  selectedTarget: 'H',
  setSelectedTarget: (v) => set({ selectedTarget: v }),
  selectedAlgo: 'dijkstra',
  setSelectedAlgo: (v) => set({ selectedAlgo: v }),
  emergencyResult: null,
  setEmergencyResult: (r) => set({ emergencyResult: r }),
  negativeMode: false,
  setNegativeMode: (v) => set({ negativeMode: v }),

  // Complexity
  complexityData: null,
  setComplexityData: (d) => set({ complexityData: d }),
  isBenchmarking: false,
  setIsBenchmarking: (v) => set({ isBenchmarking: v }),

  // Patrol
  patrolResult: null,
  setPatrolResult: (r) => set({ patrolResult: r }),

  // Backend status
  backendOnline: false,
  setBackendOnline: (v) => set({ backendOnline: v }),
}))
