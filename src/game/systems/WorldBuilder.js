import Phaser from 'phaser';
import worldZones, { ROAD_NETWORK, WORLD_SIZE } from '../config/worldZones';
import StreetLight from '../objects/StreetLight';

/**
 * WorldBuilder — constructs the 2500×2500 open world.
 *
 * Design rule: Roads are sacred. NO building sits on a road.
 * Block-based placement: buildings only go inside road-bounded blocks.
 * validateNoRoadBlocking() enforces this at the end of buildAll().
 *
 * Depth guide:
 *   0     – base grass fill
 *   0.1   – zone color fill
 *   0.2   – zone edge softening
 *   0.3   – sea water tile (animated)
 *   0.35  – water overlay
 *   0.4   – island shape
 *   0.8   – surf line
 *   1     – road sidewalks
 *   1.05  – intersection squares
 *   1.1   – road surfaces
 *   1.15  – road edge lines
 *   1.2   – road centerline markings
 *   1.3   – crosswalk stripes
 *   4     – dock / decor
 *   5     – trees / bushes / rocks
 *   6     – buildings
 */
export default class WorldBuilder {
  constructor(scene) {
    this.scene        = scene;
    this.tileSize     = 32;
    this.waterTile    = null;   // animated via update()
    this.waterOverlay = null;   // second offset overlay
    this.treesGroup   = null;   // forest collision group
    this.streetLights = [];     // all StreetLight instances
    this._seed        = 12345;  // nature seed
    this._bSeed       = 98765;  // building seed (per spec)
  }

  /* ── Seeded LCGs ──────────────────────────────────────────── */
  _rng() {
    this._seed = ((this._seed * 1664525) + 1013904223) >>> 0;
    return this._seed / 4294967296;
  }

  // Per spec: returns 0–0.999
  _bRng() {
    this._bSeed = ((this._bSeed * 1664525) + 1013904223) >>> 0;
    return (this._bSeed >>> 0) / 4294967296;
  }

  /* ── Entry point ──────────────────────────────────────────── */
  buildAll() {
    this.treesGroup = this.scene.physics.add.staticGroup();
    this.buildTerrain();
    this.buildRoads();
    this.buildStreetLights();
    this.buildWater();
    this.buildNature();
    this.buildRegularBuildings();
    this.buildIsland();
    this.validateNoRoadBlocking();
  }

  /* ── 1. Terrain ───────────────────────────────────────────── */
  buildTerrain() {
    const W = WORLD_SIZE.width;
    const H = WORLD_SIZE.height;

    // Step 1 – base grass
    this.scene.add.rectangle(W / 2, H / 2, W, H, 0x4a7c2f).setDepth(0);

    // Step 2 – zone color fills
    worldZones.forEach(zone => {
      this.scene.add.rectangle(
        zone.x + zone.width  / 2,
        zone.y + zone.height / 2,
        zone.width, zone.height,
        zone.groundColor
      ).setDepth(0.1);
    });

    // Step 3 – zone edge softening
    worldZones.forEach(zone => {
      if (zone.id === 'sea' || zone.id === 'island') return;
      const g = this.scene.add.graphics().setDepth(0.2);
      g.lineStyle(20, zone.groundColor, 0.5);
      g.strokeRect(zone.x, zone.y, zone.width, zone.height);
    });

    // Step 4 – sea animated tile (stored for update())
    this.waterTile = this.scene.add.tileSprite(1250, 2350, 2500, 100, 'tile-water')
      .setDepth(0.3);

    // Step 5 – island organic oval (overrides rectangular sea tile)
    const ig = this.scene.add.graphics().setDepth(0.4);
    ig.fillStyle(0xc8965a, 0.5);
    ig.fillEllipse(1250, 2260, 410, 250);
    ig.fillStyle(0xd4aa70, 1);
    ig.fillEllipse(1250, 2260, 380, 220);
  }

  /* ── 2. Roads ─────────────────────────────────────────────── */
  buildRoads() {
    const ROAD_COLOR     = 0x6a6a7a;
    const SIDEWALK_COLOR = 0x8a8a96;
    const MARKING_COLOR  = 0xffffff;
    const TRAIL_COLOR    = 0x9a7a4a;

    const drawRoad = (road) => {
      const isTrail      = road.id.startsWith('ft');
      const isSideStreet = road.id.startsWith('ss') || road.id.startsWith('pp') || road.id.startsWith('da');
      const isHighway    = road.id.startsWith('hw') || road.id.startsWith('cr');
      const isCityRoad   = road.id.startsWith('ch') || road.id.startsWith('cv');

      const roadColor    = isTrail ? TRAIL_COLOR : ROAD_COLOR;
      const sidewalkSize = isTrail ? 0 : (isSideStreet ? 4 : 6);
      const cx = road.x + road.width  / 2;
      const cy = road.y + road.height / 2;

      // Sidewalk — drawn first, slightly wider
      if (sidewalkSize > 0) {
        this.scene.add.rectangle(
          cx, cy,
          road.width  + sidewalkSize * 2,
          road.height + sidewalkSize * 2,
          SIDEWALK_COLOR
        ).setDepth(1);
      }

      // Road surface
      this.scene.add.rectangle(cx, cy, road.width, road.height, roadColor).setDepth(1.1);

      // Center-line markings
      if (!isTrail) {
        const gfx = this.scene.add.graphics().setDepth(1.2);
        gfx.fillStyle(MARKING_COLOR, 0.55);
        const dashLen = 16, gapLen = 12;

        if (road.type === 'h') {
          const midY = road.y + road.height / 2;
          for (let x = road.x; x < road.x + road.width - dashLen; x += dashLen + gapLen) {
            gfx.fillRect(x, midY - 1, dashLen, 2);
          }
        } else {
          const midX = road.x + road.width / 2;
          for (let y = road.y; y < road.y + road.height - dashLen; y += dashLen + gapLen) {
            gfx.fillRect(midX - 1, y, 2, dashLen);
          }
        }
      }

      // Edge highlight lines for highways and city roads
      if (isHighway || isCityRoad) {
        const eg = this.scene.add.graphics().setDepth(1.15);
        eg.lineStyle(1, 0xffffff, 0.3);
        if (road.type === 'h') {
          eg.lineBetween(road.x, road.y + 1,              road.x + road.width, road.y + 1);
          eg.lineBetween(road.x, road.y + road.height - 1, road.x + road.width, road.y + road.height - 1);
        } else {
          eg.lineBetween(road.x + 1,              road.y, road.x + 1,              road.y + road.height);
          eg.lineBetween(road.x + road.width - 1, road.y, road.x + road.width - 1, road.y + road.height);
        }
      }
    };

    ROAD_NETWORK.forEach(road => drawRoad(road));

    // ── Intersections ──────────────────────────────────────────
    const hRoads = ROAD_NETWORK.filter(r => r.type === 'h');
    const vRoads = ROAD_NETWORK.filter(r => r.type === 'v');

    hRoads.forEach(h => {
      vRoads.forEach(v => {
        const xOvlp = h.x < v.x + v.width  && h.x + h.width  > v.x;
        const yOvlp = v.y < h.y + h.height && v.y + v.height > h.y;
        if (!xOvlp || !yOvlp) return;

        this.scene.add.rectangle(
          v.x + v.width  / 2,
          h.y + h.height / 2,
          v.width  + 4,
          h.height + 4,
          0x5a5a6a
        ).setDepth(1.05);
      });
    });

    // ── Crosswalk zebra stripes at city intersections ──────────
    const cityH = ROAD_NETWORK.filter(r => r.id.startsWith('ch'));
    const cityV = ROAD_NETWORK.filter(r => r.id.startsWith('cv'));

    cityH.forEach(h => {
      cityV.forEach(v => {
        const xOvlp = h.x < v.x + v.width  && h.x + h.width  > v.x;
        const yOvlp = v.y < h.y + h.height && v.y + v.height > h.y;
        if (!xOvlp || !yOvlp) return;

        const intX = v.x + v.width  / 2;
        const intY = h.y + h.height / 2;
        const cg   = this.scene.add.graphics().setDepth(1.3);
        cg.fillStyle(0xffffff, 0.45);

        // North crosswalk stripes (above h-road)
        for (let i = 0; i < 4; i++) {
          cg.fillRect(intX - 12 + i * 7, h.y - 12, 4, 10);
        }
        // South crosswalk stripes (below h-road)
        for (let i = 0; i < 4; i++) {
          cg.fillRect(intX - 12 + i * 7, h.y + h.height + 2, 4, 10);
        }
        // West crosswalk stripes (left of v-road)
        for (let i = 0; i < 4; i++) {
          cg.fillRect(v.x - 12, intY - 12 + i * 7, 10, 4);
        }
        // East crosswalk stripes (right of v-road)
        for (let i = 0; i < 4; i++) {
          cg.fillRect(v.x + v.width + 2, intY - 12 + i * 7, 10, 4);
        }
      });
    });
  }

  /* ── 2b. Street lights ────────────────────────────────────── */
  buildStreetLights() {
    this.streetLights = [];

    const LAMP_SPACING = 150; // px between poles — tuned for ~80–100 total lights
    const LAMP_OFFSET  = 7;   // px from road edge where pole base sits

    ROAD_NETWORK.forEach(road => {
      // Skip unpaved trails and park paths
      const isTrail = road.id.startsWith('ft') || road.id.startsWith('pp');
      if (isTrail) return;

      // Major roads (city + highway) get lamps on both sides; others one side only
      const isMajorRoad = road.id.startsWith('c') || road.id.startsWith('hw');

      if (road.type === 'h') {
        // Horizontal road — poles above and/or below
        for (let x = road.x + LAMP_SPACING / 2; x < road.x + road.width - 20; x += LAMP_SPACING) {
          // Top side
          const topY = road.y - LAMP_OFFSET;
          this.streetLights.push(new StreetLight(this.scene, x, topY, 'left'));

          // Bottom side (major roads only)
          if (isMajorRoad) {
            const botY = road.y + road.height + LAMP_OFFSET;
            this.streetLights.push(new StreetLight(this.scene, x, botY, 'right'));
          }
        }
      } else {
        // Vertical road — poles left and/or right
        for (let y = road.y + LAMP_SPACING / 2; y < road.y + road.height - 20; y += LAMP_SPACING) {
          // Left side
          const leftX = road.x - LAMP_OFFSET;
          this.streetLights.push(new StreetLight(this.scene, leftX, y, 'left'));

          // Right side (major roads only)
          if (isMajorRoad) {
            const rightX = road.x + road.width + LAMP_OFFSET;
            this.streetLights.push(new StreetLight(this.scene, rightX, y, 'right'));
          }
        }
      }
    });

    // Expose on scene so DayNightSystem can reach them
    this.scene.streetLights = this.streetLights;
    console.log('[WorldBuilder] Street lights placed:', this.streetLights.length);
  }

  /* ── 3. Water edge ────────────────────────────────────────── */
  buildWater() {

    const sea = worldZones.find(z => z.id === 'sea');

    // Scrolling second water layer
    this.waterOverlay = this.scene.add.tileSprite(
      sea.x + sea.width / 2,
      sea.y + sea.height / 2,
      sea.width, sea.height,
      'tile-water'
    ).setAlpha(0.3).setDepth(0.35);

    // Animated surf strip at beach/sea boundary
    const surfLine = this.scene.add.tileSprite(
      sea.x + sea.width / 2, sea.y, sea.width, 18, 'tile-sand'
    ).setAlpha(0.55).setDepth(0.8);

    this.scene.tweens.add({
      targets: surfLine,
      y: { from: sea.y - 4, to: sea.y + 4 },
      duration: 2800,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  /* ── 4. Nature ────────────────────────────────────────────── */
  buildNature() {
    const s = this.scene;

    // City street trees alongside horizontal city roads
    ROAD_NETWORK.filter(r => r.id.startsWith('ch')).forEach(road => {
      for (let x = road.x + 24; x < road.x + road.width - 24; x += 75) {
        // Skip near intersections
        const nearInt = ROAD_NETWORK.filter(r => r.type === 'v')
          .some(v => Math.abs(x - (v.x + v.width / 2)) < 30);
        if (nearInt) continue;
        const scl = 0.8 + this._rng() * 0.3;
        s.add.image(x, road.y - 18,              'tree-city').setDepth(5).setScale(scl);
        s.add.image(x, road.y + road.height + 18, 'tree-city').setDepth(5).setScale(scl);
      }
    });

    // Forest trees (200, seeded, with collision)
    const forest = worldZones.find(z => z.id === 'forest');
    for (let i = 0; i < 180; i++) {
      const fx  = forest.x + 20 + this._rng() * (forest.width  - 40);
      const fy  = forest.y + 20 + this._rng() * (forest.height - 40);
      const scl = 0.8 + this._rng() * 0.5;
      const tex = this._rng() < 0.7 ? 'tree-forest' : 'bush';
      const t   = s.physics.add.staticImage(fx, fy, tex).setDepth(5).setScale(scl);
      this.treesGroup.add(t);
      const tg = 0x80 + Math.floor(this._rng() * 50);
      t.setTint(Phaser.Display.Color.GetColor(tg, 0xff, tg));
    }

    // Beach palms
    const beach = worldZones.find(z => z.id === 'beach');
    for (let i = 0; i < 14; i++) {
      s.add.image(
        beach.x + 40 + this._rng() * (beach.width  - 80),
        beach.y + 30 + this._rng() * (beach.height - 60),
        'tree-palm'
      ).setDepth(5).setScale(0.85 + this._rng() * 0.25);
    }

    // Rocks scattered on beach + suburbs
    const suburbs = worldZones.find(z => z.id === 'suburbs');
    for (let i = 0; i < 10; i++) {
      const zone = this._rng() < 0.5 ? beach : suburbs;
      s.add.image(
        zone.x + this._rng() * zone.width,
        zone.y + this._rng() * zone.height,
        'rock'
      ).setDepth(5).setScale(0.7 + this._rng() * 0.5);
    }

    // Civic park bushes + trees
    const park = worldZones.find(z => z.id === 'open_plains');
    for (let i = 0; i < 14; i++) {
      const tex = this._rng() < 0.6 ? 'bush' : 'tree-city';
      s.add.image(
        park.x + this._rng() * park.width,
        park.y + this._rng() * park.height,
        tex
      ).setDepth(5).setScale(0.8 + this._rng() * 0.3);
    }
  }

  /* ── 5. Regular buildings (block-based) ────────────────────── */
  buildRegularBuildings() {
    const s = this.scene;

    // ── Road-bounded city blocks ──────────────────────────────
    // Each block is the land rectangle between 4 road edges.
    // Coordinates derived from road network (road right/bottom edge → block start)
    const CITY_BLOCKS = [
      // Between ch1(y:330) & ch2(y:600), cv1(x:1410) & cv2(x:1760)
      { x: 1410, y: 330, width: 320, height: 240, zone: 'city', id: 'A1' },
      // Between ch1 & ch2, cv2(x:1790) & cv3(x:2140)
      { x: 1790, y: 330, width: 320, height: 240, zone: 'city', id: 'A2' },
      // Between ch1 & ch2, east of cv3(x:2170) → city east edge 2400
      { x: 2170, y: 330, width: 230, height: 240, zone: 'city', id: 'A3' },
      // Between ch2(y:630) & ch3(y:900), cv1 & cv2
      { x: 1410, y: 630, width: 320, height: 240, zone: 'city', id: 'B1' },
      // Between ch2 & ch3, cv2 & cv3
      { x: 1790, y: 630, width: 320, height: 240, zone: 'city', id: 'B2' },
      // Between ch2 & ch3, east of cv3
      { x: 2170, y: 630, width: 230, height: 240, zone: 'city', id: 'B3' },
      // City west edge: city start(x:1200) & cv1(x:1380), ch1 & ch2
      { x: 1200, y: 330, width: 150, height: 240, zone: 'city', id: 'A0' },
      // North of ch1(y:300): cv1 & cv2, city top(y:100)
      { x: 1410, y: 140, width: 320, height: 130, zone: 'city', id: 'N1' },
      // North of ch1: cv2 & cv3
      { x: 1790, y: 140, width: 320, height: 130, zone: 'city', id: 'N2' },
    ];

    const SUBURB_BLOCKS = [
      // Suburb blocks between ss3(x:272), ss4(x:600), ss1(y:822), ss2(y:1122)
      { x: 120, y: 640, width: 110, height: 140, zone: 'suburbs', id: 'S1' },
      { x: 120, y: 840, width: 110, height: 240, zone: 'suburbs', id: 'S2' },
      { x: 280, y: 640, width: 300, height: 140, zone: 'suburbs', id: 'S3' },
      { x: 280, y: 840, width: 300, height: 240, zone: 'suburbs', id: 'S4' },
      { x: 640, y: 640, width: 160, height: 140, zone: 'suburbs', id: 'S5' },
      { x: 640, y: 840, width: 160, height: 240, zone: 'suburbs', id: 'S6' },
    ];

    const CITY_TEX   = ['building-glass-tower', 'building-curved-tower', 'building-stepped', 'building-office-wide', 'building-residential-tower'];
    const SUBURB_TEX = ['building-house', 'building-bungalow', 'building-shop'];

    const placeBlock = (block) => {
      const isCity = block.zone === 'city';
      const texPool = isCity ? CITY_TEX : SUBURB_TEX;

      // Safe area (20px inset from every edge)
      const sx = block.x + 20;
      const sy = block.y + 20;
      const sw = block.width  - 40;
      const sh = block.height - 40;
      if (sw < 30 || sh < 30) return;

      // Count: city gets 1-2, suburbs get 1-3 based on width
      const count = isCity
        ? (sw > 220 ? 2 : 1)
        : Math.max(1, Math.min(3, Math.floor(sw / 70)));

      for (let i = 0; i < count; i++) {
        const tex  = texPool[Math.floor(this._bRng() * texPool.length)];
        const scl  = isCity
          ? 0.75 + this._bRng() * 0.65
          : 0.85 + this._bRng() * 0.15;
        const segW = sw / count;
        const bx   = sx + segW * i + segW / 2;
        const by   = sy + sh / 2;
        this._placeBuilding(s, bx, by, tex, scl);
      }
    };

    CITY_BLOCKS.forEach(b   => placeBlock(b));
    SUBURB_BLOCKS.forEach(b => placeBlock(b));

    // ── Road-side supplementary buildings ─────────────────────
    // Buildings that LINE the south edge of ch3 (below the last city road)
    const ch3 = ROAD_NETWORK.find(r => r.id === 'ch3');
    if (ch3) {
      // ch3 bottom edge = ch3.y + ch3.height = 930.
      // Tallest building (glass-tower, 100px) needs centre >= 930 + 50 + 8 = 988.
      const southY = ch3.y + ch3.height + 58;  // 900+30+58 = 988 → clears all building heights
      const vRoadXs = ROAD_NETWORK.filter(r => r.type === 'v').map(v => v.x + v.width / 2);

      for (let x = ch3.x + 60; x < ch3.x + ch3.width - 60; x += 95) {
        // Skip near vertical road intersections
        if (vRoadXs.some(vx => Math.abs(x - vx) < 40)) continue;
        const tex = CITY_TEX[Math.floor(this._bRng() * 3)]; // glass-tower / curved-tower / stepped
        this._placeBuilding(s, x, southY, tex, 0.65 + this._bRng() * 0.35);
      }
    }

    // Civic park small buildings (park pavilions / amenities)
    // hw2 highway centre-x ≈ 812; exclude a 40px exclusion band around it.
    const park  = worldZones.find(z => z.id === 'open_plains');
    const hw2   = ROAD_NETWORK.find(r => r.id === 'hw2');
    const hw2cx = hw2 ? hw2.x + hw2.width / 2 : -999;
    if (park) {
      for (let i = 0; i < 4; i++) {
        const px = park.x + 80 + this._bRng() * (park.width  - 160);
        const py = park.y + 80 + this._bRng() * (park.height - 160);
        if (Math.abs(px - hw2cx) < 40) continue; // skip hw2 spine
        this._placeBuilding(s, px, py, 'building-shop', 0.7 + this._bRng() * 0.2);
      }
    }
  }

  /* ── Building placement helper ────────────────────────────── */
  _placeBuilding(scene, x, y, texKey, scale = 1) {
    const bld = scene.physics.add.staticImage(x, y, texKey)
      .setDepth(6)
      .setScale(scale);
    bld.refreshBody();

    const rv = Math.min(255, Math.max(215, 238 + Math.floor((this._rng() - 0.5) * 30)));
    const gv = Math.min(255, Math.max(215, 238 + Math.floor((this._rng() - 0.5) * 30)));
    const bv = Math.min(255, Math.max(215, 238 + Math.floor((this._rng() - 0.5) * 30)));
    bld.setTint(Phaser.Display.Color.GetColor(rv, gv, bv));

    if (scene.buildingsGroup) scene.buildingsGroup.add(bld);
    return bld;
  }

  /* ── 6. Island decorations (shape drawn in buildTerrain) ──── */
  buildIsland() {
    const s = this.scene;
    const ix = 1250, iy = 2260;

    for (let i = 0; i < 8; i++) {
      s.add.image(
        ix - 140 + this._rng() * 280,
        iy - 80  + this._rng() * 160,
        'tree-palm'
      ).setDepth(5).setScale(1.1 + this._rng() * 0.4);
    }

    s.add.image(ix, iy - 100, 'dock').setDepth(4);
  }

  /* ── 7. Validation — remove any building touching a road ──── */
  validateNoRoadBlocking() {
    if (!this.scene.buildingsGroup) return;

    const toRemove = new Set();
    const children = this.scene.buildingsGroup.getChildren();

    children.forEach(body => {
      const bBounds = body.getBounds();
      ROAD_NETWORK.forEach(road => {
        const roadRect = new Phaser.Geom.Rectangle(road.x, road.y, road.width, road.height);
        if (Phaser.Geom.Intersects.RectangleToRectangle(bBounds, roadRect)) {
          console.warn(
            `[WorldBuilder] Road overlap on ${road.id} → removing building at`,
            Math.round(body.x), Math.round(body.y)
          );
          toRemove.add(body);
        }
      });
    });

    toRemove.forEach(b => b.destroy());
    if (toRemove.size > 0) this.scene.buildingsGroup.refresh();
    console.log(`[WorldBuilder] Validation done — ${toRemove.size} building(s) removed`);
  }

  /* ── Frame update (water scroll) ─────────────────────────── */
  update(delta) {
    const dt = delta / 16;
    if (this.waterTile)    this.waterTile.tilePositionX    += 0.15 * dt;
    if (this.waterOverlay) this.waterOverlay.tilePositionX += 0.28 * dt;
  }
}
