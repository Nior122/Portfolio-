/**
 * vehicleTypes.js
 * Defines every driveable vehicle in the portfolio city.
 * Coordinates are for the 2500×2500 world.
 */
const vehicleTypes = [
  {
    id: 'bicycle',
    texture: 'vehicle-bicycle',
    speed: 160,
    turnRate: 0.06,
    label: 'BICYCLE',
    emoji: '🚲',
    description: 'Eco-friendly ride. Fits narrow paths.',
    spawnZone: 'suburbs',
    spawnCount: 2,
    canGoOffRoad: true,
    isWaterVehicle: false,
  },
  {
    id: 'car',
    texture: 'vehicle-car',
    speed: 280,
    turnRate: 0.04,
    label: 'CAR',
    emoji: '🚗',
    description: 'Fast road vehicle. City & suburb roads.',
    spawnZone: 'city',
    spawnCount: 3,
    canGoOffRoad: false,
    isWaterVehicle: false,
  },
  {
    id: 'motorcycle',
    texture: 'vehicle-motorcycle',
    speed: 360,
    turnRate: 0.07,
    label: 'MOTORCYCLE',
    emoji: '🏍️',
    description: 'Fastest road vehicle.',
    spawnZone: 'city',
    spawnCount: 2,
    canGoOffRoad: false,
    isWaterVehicle: false,
  },
  {
    id: 'boat',
    texture: 'vehicle-boat',
    speed: 140,
    turnRate: 0.04,
    label: 'BOAT',
    emoji: '⛵',
    description: 'Cross the sea to reach the island.',
    spawnZone: 'dock',
    spawnCount: 1,
    canGoOffRoad: true,
    isWaterVehicle: true,
    // Dock on mainland (near the dock image in buildIsland)
    dockPosition: { x: 1250, y: 2165 },
  },
];

export default vehicleTypes;
