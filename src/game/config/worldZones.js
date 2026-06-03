/**
 * worldZones.js — Zone, road, and info-building config for the 2500×2500 world.
 *
 * Design rule: Roads are the skeleton. Zones fill the space between roads.
 * Info buildings are placed beside specific roads — door always faces the road.
 */

export const WORLD_SIZE = { width: 2500, height: 2500 };

export const worldZones = [
  {
    id: 'city_core',
    label: 'CITY CENTER',
    x: 1200, y: 100, width: 1200, height: 1000,
    groundTile: 'tile-grass',
    groundColor: 0x4a4a5a,
    description: 'Main city district — skyscrapers, offices, shops',
  },
  {
    id: 'suburbs',
    label: 'SUBURBS',
    x: 100, y: 600, width: 900, height: 800,
    groundTile: 'tile-grass',
    groundColor: 0x4a7c2f,
    description: 'Residential area — houses, bungalows, parks',
  },
  {
    id: 'forest',
    label: 'FOREST PARK',
    x: 100, y: 100, width: 800, height: 500,
    groundTile: 'tile-forest-floor',
    groundColor: 0x2d5a1b,
    description: 'Green park with forest trail',
  },
  {
    id: 'beach',
    label: 'WATERFRONT',
    x: 100, y: 2000, width: 2200, height: 300,
    groundTile: 'tile-sand',
    groundColor: 0xd4aa70,
    description: 'Sandy beach along the coast',
  },
  {
    id: 'sea',
    label: 'OPEN SEA',
    x: 0, y: 2300, width: 2500, height: 200,
    groundTile: 'tile-water',
    groundColor: 0x1a6fa8,
    description: 'Calm sea — boat required',
  },
  {
    id: 'island',
    label: 'PALM ISLAND',
    x: 1050, y: 2150, width: 400, height: 250,
    groundTile: 'tile-sand',
    groundColor: 0xd4aa70,
    description: 'Small island — accessible by boat only',
  },
  {
    id: 'docklands',
    label: 'DOCKLANDS',
    x: 900, y: 1900, width: 400, height: 200,
    groundTile: 'tile-dirt',
    groundColor: 0x8b6914,
    description: 'Dock area — board a boat here',
  },
  {
    id: 'open_plains',
    label: 'CIVIC PARK',
    x: 600, y: 1400, width: 800, height: 500,
    groundTile: 'tile-grass',
    groundColor: 0x5a8a30,
    description: 'Open green civic park',
  },
];

export const ROAD_NETWORK = [
  // ── City main grid ─────────────────────────────────────────
  { id: 'ch1', x: 1200, y:  300, width: 1200, height: 30, type: 'h' },
  { id: 'ch2', x: 1200, y:  600, width: 1200, height: 30, type: 'h' },
  { id: 'ch3', x: 1200, y:  900, width: 1200, height: 30, type: 'h' },
  { id: 'cv1', x: 1380, y:  100, width:   30, height: 1000, type: 'v' },
  { id: 'cv2', x: 1760, y:  100, width:   30, height: 1000, type: 'v' },
  { id: 'cv3', x: 2140, y:  100, width:   30, height: 1000, type: 'v' },

  // ── Main highway (city ↔ all zones) ────────────────────────
  { id: 'hw1', x:  800, y:  600, width:  430, height: 24, type: 'h' },
  { id: 'hw2', x:  800, y:  600, width:   24, height: 1400, type: 'v' },

  // ── Suburb streets ─────────────────────────────────────────
  { id: 'ss1', x:  100, y:  800, width:  900, height: 22, type: 'h' },
  { id: 'ss2', x:  100, y: 1100, width:  900, height: 22, type: 'h' },
  { id: 'ss3', x:  250, y:  600, width:   22, height: 600, type: 'v' },
  { id: 'ss4', x:  600, y:  600, width:   22, height: 600, type: 'v' },

  // ── Forest trail (narrow) ──────────────────────────────────
  { id: 'ft1', x:  350, y:  100, width:   14, height: 500, type: 'v' },
  { id: 'ft2', x:  100, y:  350, width:  600, height: 14,  type: 'h' },

  // ── Coastal road ───────────────────────────────────────────
  { id: 'cr1', x:  100, y: 1950, width: 2200, height: 24, type: 'h' },

  // ── Dock access ────────────────────────────────────────────
  { id: 'da1', x: 1000, y: 1800, width:   24, height: 180, type: 'v' },
  { id: 'da2', x:  950, y: 1950, width:  200, height: 18,  type: 'h' },

  // ── Civic park paths ───────────────────────────────────────
  { id: 'pp1', x:  700, y: 1400, width:  600, height: 18, type: 'h' },
  { id: 'pp2', x:  700, y: 1800, width:  600, height: 18, type: 'h' },
  { id: 'pp3', x:  950, y: 1400, width:   18, height: 400, type: 'v' },
];

export const INFO_BUILDING_POSITIONS = [
  {
    id: 'home',
    x: 1570, y: 450,
    doorFacing: 'south',
    doorX: 1570, doorY: 485,
    signX: 1570, signY: 530,
    signLabel: 'JOSEPH HQ',
    arrow: '↑',
    zone: 'city_core',
  },
  {
    id: 'about',
    x: 2240, y: 200,
    doorFacing: 'south',
    doorX: 2240, doorY: 235,
    signX: 2240, signY: 280,
    signLabel: 'ABOUT ME',
    arrow: '↑',
    zone: 'city_core',
  },
  {
    id: 'projects',
    x: 1950, y: 750,
    doorFacing: 'south',
    doorX: 1950, doorY: 785,
    signX: 1950, signY: 830,
    signLabel: 'THE LAB',
    arrow: '↑',
    zone: 'city_core',
  },
  {
    id: 'skills',
    x: 350, y: 220,
    doorFacing: 'east',
    doorX: 385, doorY: 220,
    signX: 440, signY: 220,
    signLabel: 'SKILL\nCENTER',
    arrow: '←',
    zone: 'forest',
  },
  {
    id: 'services',
    x: 420, y: 950,
    doorFacing: 'north',
    doorX: 420, doorY: 915,
    signX: 420, signY: 870,
    signLabel: 'SERVICES',
    arrow: '↓',
    zone: 'suburbs',
  },
  {
    id: 'experience',
    x: 960, y: 1600,
    doorFacing: 'east',
    doorX: 995, doorY: 1600,
    signX: 1040, signY: 1600,
    signLabel: 'MY\nJOURNEY',
    arrow: '←',
    zone: 'open_plains',
  },
  {
    id: 'contact',
    x: 1250, y: 2230,
    doorFacing: 'north',
    doorX: 1250, doorY: 2195,
    signX: 1250, signY: 2165,
    signLabel: 'CONTACT',
    arrow: '↓',
    zone: 'island',
  },
  {
    id: 'blog',
    x: 200, y: 350,
    doorFacing: 'south',
    doorX: 200, doorY: 365,
    signX: 200, signY: 395,
    signLabel: 'MY BLOG',
    arrow: '↑',
    zone: 'forest',
  },
];

export default worldZones;
