import Phaser from 'phaser';
import { EventBus } from '../utils/EventBus';
import WorldBuilder from '../systems/WorldBuilder';
import Player from '../objects/Player';
import InfoBuilding from '../objects/InfoBuilding';
import NPC from '../objects/NPC';
import Animal from '../objects/Animal';
import { WORLD_SIZE, INFO_BUILDING_POSITIONS } from '../config/worldZones';

/**
 * MainScene — primary 2500×2500 game world.
 *
 * Stages complete: E1-E5
 *   E4: Player tap-to-move, camera follow, collision
 *   E5: NPCs, animals, ambient vehicles (this update)
 *   Info buildings with door-walk entry sequence
 */
export default class MainScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainScene' });

    this.player           = null;
    this.buildingsGroup   = null;
    this.worldBuilder     = null;
    this.infoBuildingsMap = {};
    this._activeBuilding  = null;
    this.npcsGroup        = [];
    this.animalsGroup     = [];
  }

  /* ══════════════════════════════════════════════════════════ */
  create() {
    const W = WORLD_SIZE.width;
    const H = WORLD_SIZE.height;

    /* ── Physics & camera ─────────────────────────────────── */
    this.physics.world.setBounds(0, 0, W, H);
    this.cameras.main.setBounds(0, 0, W, H);
    this.cameras.main.setZoom(2.5);
    this.cameras.main.setBackgroundColor('#2d5a1b');

    this.buildingsGroup = this.physics.add.staticGroup();

    /* ── Build world ──────────────────────────────────────── */
    this.worldBuilder = new WorldBuilder(this);
    this.worldBuilder.buildAll();

    /* ── Player ───────────────────────────────────────────── */
    this.player = new Player(this, 1395, 315);
    this.cameras.main.startFollow(this.player.sprite, true, 0.08, 0.08);

    /* ── Colliders ────────────────────────────────────────── */
    this.physics.add.collider(this.player.sprite, this.buildingsGroup);
    if (this.worldBuilder.treesGroup) {
      this.physics.add.collider(this.player.sprite, this.worldBuilder.treesGroup);
    }

    /* ── Info buildings ───────────────────────────────────── */
    INFO_BUILDING_POSITIONS.forEach(pos => {
      const b = new InfoBuilding(this, pos.x, pos.y, pos, pos.doorX, pos.doorY);
      this.infoBuildingsMap[pos.id] = b;
    });

    /* ── NPCs, Animals, Vehicles ──────────────────────────── */
    this._spawnNPCs();
    this._spawnAnimals();
    this._spawnAmbientVehicles();

    /* ── Input ────────────────────────────────────────────── */
    this.input.on('pointerdown', pointer => this._onTap(pointer));

    /* ── EventBus ─────────────────────────────────────────── */
    EventBus.on('react:close-book', data => {
      this.input.enabled = true;
      const id       = data?.buildingId ?? this._activeBuilding?.buildingData?.id;
      const building = this.infoBuildingsMap[id] ?? this._activeBuilding;
      this._activeBuilding = null;
      building?.exitAnimation(this.player);
    });

    EventBus.on('player:enter-building', data => {
      this._activeBuilding = this.infoBuildingsMap[data.buildingId] ?? null;
    });

    EventBus.on('react:toggle-day-night', () => {
      if (this.dayNightSystem) this.dayNightSystem.toggle();
      else {
        // Quick inline toggle for testing
        const night = !(this._nightMode);
        this._nightMode = night;
        if (this.streetLights) this.streetLights.forEach(l => l.setNightMode(night));
      }
    });

    this.scene.launch('UIScene');
    this.time.delayedCall(500, () => EventBus.emit('game:ready', {}));
  }

  /* ══════════════════════════════════════════════════════════ */
  /*  NPC SPAWNING                                             */
  /* ══════════════════════════════════════════════════════════ */
  _spawnNPCs() {
    const ALL_TEX = ['npc-business', 'npc-casual', 'npc-female', 'npc-security'];
    const CITY_TEX = ['npc-business', 'npc-casual', 'npc-female', 'npc-security'];
    const SUB_TEX  = ['npc-casual', 'npc-female'];
    const rnd = (a, b) => Phaser.Math.Between(a, b);

    /* Helper: make a 3-point patrol on a horizontal sidewalk */
    const hPatrol = (x, y, range = 180) => [
      { x,             y },
      { x: x + range,  y },
      { x: x + range / 2, y: y + rnd(-15, 15) },
    ];

    /* Helper: make a 3-point patrol on a vertical sidewalk */
    const vPatrol = (x, y, range = 180) => [
      { x,                  y },
      { x,                  y: y + range },
      { x: x + rnd(-15,15), y: y + range / 2 },
    ];

    const spawnNPC = (x, y, tex, patrol, speed) => {
      const npc = new NPC(this, x, y, tex, patrol, speed);
      this.npcsGroup.push(npc);
      return npc;
    };

    // ── CITY — ch1 north sidewalk (y≈282) ──────────────────
    [1270, 1420, 1580, 1740, 1900, 2060, 2220].forEach((x, i) => {
      const tex = CITY_TEX[i % CITY_TEX.length];
      spawnNPC(x, 282, tex, hPatrol(x, 282, rnd(120, 200)), rnd(42, 68));
    });

    // ── CITY — ch2 south sidewalk (y≈648) ──────────────────
    [1300, 1500, 1680, 1850, 2040, 2220].forEach((x, i) => {
      const tex = CITY_TEX[(i + 2) % CITY_TEX.length];
      spawnNPC(x, 648, tex, hPatrol(x, 648, rnd(100, 180)), rnd(38, 62));
    });

    // ── CITY — cv1 west sidewalk (x≈1398) ──────────────────
    [200, 380, 560, 740].forEach((yOff, i) => {
      const y   = 160 + yOff;
      const tex = CITY_TEX[(i + 1) % CITY_TEX.length];
      spawnNPC(1398, y, tex, vPatrol(1398, y, rnd(100, 160)), rnd(38, 58));
    });

    // ── CITY — cv2 west sidewalk (x≈1748) ──────────────────
    [220, 480, 700].forEach((yOff, i) => {
      const y   = 160 + yOff;
      const tex = CITY_TEX[(i + 3) % CITY_TEX.length];
      spawnNPC(1748, y, tex, vPatrol(1748, y, rnd(100, 160)), rnd(40, 60));
    });

    // ── SUBURBS — sidewalks (ss1 y≈835, ss2 y≈1135) ────────
    [140, 280, 440, 580].forEach((x, i) => {
      const y   = (i < 2) ? 822 : 1122;
      const tex = SUB_TEX[i % 2];
      spawnNPC(x + 110, y - 14, tex,
        hPatrol(x + 110, y - 14, rnd(80, 140)),
        rnd(28, 42));
    });

    // ── BEACH — wandering along waterline ──────────────────
    // Beach is near y≈2200, x around 800-1700 (island approach)
    [900, 1080, 1250, 1400, 1600].forEach((x, i) => {
      const y   = 2180 + rnd(-20, 20);
      const tex = SUB_TEX[i % 2];
      const patrol = [
        { x,            y },
        { x: x + rnd(60,120), y: y + rnd(-15, 15) },
        { x: x - rnd(40,80),  y: y + rnd(-10, 10) },
      ];
      spawnNPC(x, y, tex, patrol, rnd(22, 36));
    });

    console.log(`[MainScene] NPCs spawned: ${this.npcsGroup.length}`);
  }

  /* ══════════════════════════════════════════════════════════ */
  /*  ANIMAL SPAWNING                                          */
  /* ══════════════════════════════════════════════════════════ */
  _spawnAnimals() {
    const rnd   = (a, b) => Phaser.Math.Between(a, b);
    const rndF  = (a, b) => a + Math.random() * (b - a);
    const spawn = (x, y, tex, radius, speedOverride) => {
      const a = new Animal(this, x, y, tex, radius, speedOverride ?? null);
      this.animalsGroup.push(a);
      return a;
    };

    // ── DEER — forest (northwest, x:80-750, y:80-580) ───────
    for (let i = 0; i < 20; i++) {
      spawn(rndF(80, 750), rndF(80, 580), 'animal-deer', 200);
    }

    // ── BIRDS — forest + city canopy ────────────────────────
    for (let i = 0; i < 10; i++) {
      // Forest birds
      spawn(rndF(80, 750), rndF(80, 580), 'animal-bird', 300, rnd(80, 110));
    }
    for (let i = 0; i < 5; i++) {
      // City rooftop birds
      spawn(rndF(1250, 2380), rndF(140, 900), 'animal-bird', 200, rnd(75, 105));
    }

    // ── CATS — city alleys + suburbs ────────────────────────
    [[1350,400],[1550,500],[1820,300],[1720,680],
     [420,900],[200,720],[680,1050],[300,1100]].forEach(([x,y]) => {
      spawn(x + rnd(-20,20), y + rnd(-20,20), 'animal-cat', 80);
    });

    // ── DOGS — suburbs + city streets ───────────────────────
    [[180,850],[360,1080],[540,920],[700,1050],[1450,650],[1700,330]].forEach(([x,y]) => {
      spawn(x + rnd(-15,15), y + rnd(-15,15), 'animal-dog', 120);
    });

    // ── BEACH BIRDS — wandering waterline ───────────────────
    for (let i = 0; i < 5; i++) {
      spawn(rndF(850, 1650), 2205 + rnd(-20,20), 'animal-bird', 80, rnd(28, 42));
    }

    // ── FISH — sea zone (partially visible, alpha 0.7) ───────
    for (let i = 0; i < 10; i++) {
      const fish = spawn(rndF(200, 2200), rndF(2320, 2480), 'animal-fish', 100, rnd(35, 55));
      fish.sprite.setAlpha(0.65);
    }

    // ── ISLAND — birds + crab placeholders ──────────────────
    for (let i = 0; i < 3; i++) {
      spawn(1250 + rnd(-130,130), 2260 + rnd(-80,80), 'animal-bird', 60, rnd(28,44));
    }
    // Crab placeholders: small orange-tinted rocks
    for (let i = 0; i < 2; i++) {
      const crab = this.add.image(
        1250 + rnd(-100,100), 2260 + rnd(-60,60), 'rock'
      ).setScale(0.55).setDepth(8).setTint(0xff8840);
      // Gentle side-to-side tween (scuttle effect)
      this.tweens.add({
        targets: crab, x: crab.x + 8,
        duration: 600 + rnd(0,400), yoyo: true,
        repeat: -1, ease: 'Sine.easeInOut',
      });
    }

    console.log(`[MainScene] Animals spawned: ${this.animalsGroup.length}`);
  }

  /* ══════════════════════════════════════════════════════════ */
  /*  AMBIENT VEHICLE TRAFFIC                                  */
  /* ══════════════════════════════════════════════════════════ */
  _spawnAmbientVehicles() {
    /* Helper: move image along waypoints looping, setting rotation */
    const driveRoute = (car, waypoints, speedPxSec) => {
      let idx = 0;
      const step = () => {
        const from = waypoints[idx];
        const to   = waypoints[(idx + 1) % waypoints.length];
        const dist = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
        const dur  = (dist / speedPxSec) * 1000;
        const angle = Phaser.Math.Angle.Between(from.x, from.y, to.x, to.y);
        car.setRotation(angle + Math.PI / 2); // sprites face up by default
        this.tweens.add({
          targets: car, x: to.x, y: to.y,
          duration: dur, ease: 'Linear',
          onComplete: () => {
            idx = (idx + 1) % waypoints.length;
            step();
          },
        });
      };
      step();
    };

    /* ── Route A — clockwise loop around block A1/B1 ──────── */
    // ch1 y≈315, cv1 x≈1425, ch2 y≈615, cv2 x≈1775
    const routeA = [
      { x:1450, y:315 }, { x:1730, y:315 },
      { x:1775, y:480 }, { x:1775, y:615 },
      { x:1580, y:615 }, { x:1425, y:615 },
      { x:1425, y:480 }, { x:1425, y:315 },
    ];

    /* ── Route B — north-south run on cv1 ────────────────── */
    const routeB = [
      { x:1425, y:175 }, { x:1425, y:880 },
      { x:1425, y:175 },
    ];

    /* ── Route C — east-west on ch2, using two vertical roads */
    const routeC = [
      { x:1250, y:615 }, { x:1750, y:615 },
      { x:1775, y:700 }, { x:2100, y:615 },
      { x:2380, y:615 }, { x:2100, y:615 },
      { x:1775, y:700 }, { x:1250, y:615 },
    ];

    const carTextures = ['vehicle-car', 'vehicle-car-blue', 'vehicle-car-yellow'];
    const routes      = [routeA, routeB, routeC, routeA, routeB, routeC, routeA, routeC];

    // 6 cars
    for (let i = 0; i < 6; i++) {
      const tex   = carTextures[i % 3];
      const route = routes[i];
      // Stagger start position along route
      const startIdx = Math.floor((i / 6) * route.length);
      const startPt  = route[startIdx % route.length];
      const car = this.add.image(startPt.x, startPt.y, tex).setDepth(7).setScale(0.9);
      driveRoute(car, route, Phaser.Math.Between(180, 220));
    }

    // 2 motorcycles (faster, route A and C)
    for (let i = 0; i < 2; i++) {
      const route = i === 0 ? routeA : routeC;
      const startPt = route[i % route.length];
      const moto = this.add.image(startPt.x, startPt.y, 'vehicle-motorcycle')
        .setDepth(7).setScale(0.85);
      driveRoute(moto, route, Phaser.Math.Between(260, 300));
    }

    /* ── TRAM — east-west on ch2, with stops ─────────────── */
    // ch2 is at y≈615; tram runs x: 1250 → 2380
    const TRAM_STOPS = [
      { x: 1260, y: 615 },
      { x: 1600, y: 615 },
      { x: 1940, y: 615 },
      { x: 2280, y: 615 },
    ];

    const tram = this.add.image(TRAM_STOPS[0].x, TRAM_STOPS[0].y, 'vehicle-tram')
      .setDepth(7).setScale(1.0).setRotation(Math.PI / 2);

    let tramIdx = 0;
    const tramStep = () => {
      const next = TRAM_STOPS[(tramIdx + 1) % TRAM_STOPS.length];
      const dist = Phaser.Math.Distance.Between(
        tram.x, tram.y, next.x, next.y
      );
      const dur = (dist / 65) * 1000; // 65 px/sec tram speed

      // Face direction
      const angle = Phaser.Math.Angle.Between(tram.x, tram.y, next.x, next.y);
      tram.setRotation(angle + Math.PI / 2);

      this.tweens.add({
        targets:  tram,
        x:        next.x,
        y:        next.y,
        duration: dur,
        ease:     'Linear',
        onComplete: () => {
          tramIdx = (tramIdx + 1) % TRAM_STOPS.length;
          // Stop at station for 1.5s
          this.time.delayedCall(1500, tramStep);
        },
      });
    };
    tramStep();

    console.log('[MainScene] Ambient vehicles spawned');
  }

  /* ══════════════════════════════════════════════════════════ */
  /*  TAP HANDLER                                              */
  /* ══════════════════════════════════════════════════════════ */
  _onTap(pointer) {
    if (this.player.isInVehicle) return;

    const worldX = pointer.worldX;
    const worldY = pointer.worldY;

    /* Sea guard */
    const onIsland = worldX >= 1050 && worldX <= 1450 &&
                     worldY >= 2150 && worldY <= 2400;
    if (worldY > 2300 && !onIsland) {
      EventBus.emit('player:attempted-water-entry', {});
      return;
    }

    /* Tap on building → walk to door then enter */
    let tappedBuilding = null;
    Object.values(this.infoBuildingsMap).forEach(b => {
      if (Phaser.Math.Distance.Between(worldX, worldY, b.sprite.x, b.sprite.y) < 55)
        tappedBuilding = b;
    });
    if (tappedBuilding) {
      this.player.moveTo(tappedBuilding.doorX, tappedBuilding.doorY, () => {
        tappedBuilding.triggerEntry(this.player);
      });
      return;
    }

    /* Already near door → enter */
    let nearDoor = null;
    Object.values(this.infoBuildingsMap).forEach(b => {
      const d = Phaser.Math.Distance.Between(
        this.player.sprite.x, this.player.sprite.y, b.doorX, b.doorY
      );
      if (d < 30 && b.playerNearby) nearDoor = b;
    });
    if (nearDoor) { nearDoor.triggerEntry(this.player); return; }

    /* Normal movement */
    this.player.moveTo(worldX, worldY);
  }

  /* ══════════════════════════════════════════════════════════ */
  update(_time, delta) {
    if (this.worldBuilder) this.worldBuilder.update(delta);

    if (this.player) {
      this.player.update(_time, delta);

      const px = this.player.sprite.x;
      const py = this.player.sprite.y;

      Object.values(this.infoBuildingsMap).forEach(b => b.update(px, py));

      if (this.worldBuilder?.streetLights) {
        this.worldBuilder.streetLights.forEach(l => l.update(px, py));
      }
    }

    /* NPC patrol updates */
    this.npcsGroup.forEach(npc => npc.update(_time, delta));

    /* Animal wander updates */
    this.animalsGroup.forEach(a => a.update(delta));
  }
}
