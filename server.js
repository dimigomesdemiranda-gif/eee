/* =============================================
   APOCALYPSE OPEN WORLD - Server v2.0
   250+ features - Open World Zombie Survival
   ============================================= */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// ==================== CONSTANTS ====================
const MAP_W = 8192;
const MAP_H = 8192;
const TICK_RATE = 1000 / 60;
const SAVE_FILE = './save.json';

const COLORS = ['#f38ba8','#a6e3a1','#89b4fa','#f9e2af','#cba6f7','#fab387','#94e2d5','#eba0ac','#b4befe','#6c7086'];
const BIOMES = ['forest','desert','city','mountain','swamp','snow','beach','radiation'];

const WEAPONS = {
  pistol:       { damage: 12,  fireRate: 300,  spread: 0.06,  speed: 14,  clip: 12,  reload: 1000,  range: 800,  auto: false, burst: 0 },
  smg:          { damage: 8,   fireRate: 100,  spread: 0.09,  speed: 15,  clip: 30,  reload: 1500,  range: 700,  auto: true,  burst: 0 },
  shotgun:      { damage: 7,   fireRate: 600,  spread: 0.20,  speed: 12,  clip: 6,   reload: 2000,  range: 400,  auto: false, burst: 5 },
  assault:      { damage: 15,  fireRate: 120,  spread: 0.05,  speed: 16,  clip: 30,  reload: 1800,  range: 1000, auto: true,  burst: 0 },
  sniper:       { damage: 80,  fireRate: 1200, spread: 0.01,  speed: 22,  clip: 5,   reload: 2500,  range: 2000, auto: false, burst: 0 },
  minigun:      { damage: 6,   fireRate: 60,   spread: 0.15,  speed: 16,  clip: 100, reload: 4000,  range: 900,  auto: true,  burst: 0 },
  rocket:       { damage: 100, fireRate: 1500, spread: 0.03,  speed: 8,   clip: 1,   reload: 3000,  range: 1200, auto: false, burst: 0, explosive: true, radius: 120 },
  crossbow:     { damage: 40,  fireRate: 800,  spread: 0.02,  speed: 18,  clip: 1,   reload: 1500,  range: 900,  auto: false, burst: 0 },
  flamethrower: { damage: 3,   fireRate: 50,   spread: 0.18,  speed: 10,  clip: 50,  reload: 2500,  range: 300,  auto: true,  burst: 0, fire: true },
  railgun:      { damage: 150, fireRate: 2000, spread: 0.00,  speed: 30,  clip: 1,   reload: 3500,  range: 3000, auto: false, burst: 0, pierce: true },
  melee_knife:  { damage: 25,  fireRate: 400,  spread: 0,     speed: 0,   clip: 0,   reload: 0,     range: 40,   auto: false, burst: 0, melee: true },
  melee_bat:    { damage: 35,  fireRate: 600,  spread: 0,     speed: 0,   clip: 0,   reload: 0,     range: 50,   auto: false, burst: 0, melee: true },
  melee_axe:    { damage: 50,  fireRate: 800,  spread: 0,     speed: 0,   clip: 0,   reload: 0,     range: 45,   auto: false, burst: 0, melee: true },
  grenade:      { damage: 80,  fireRate: 0,    spread: 0,     speed: 7,   clip: 0,   reload: 0,     range: 400,  auto: false, burst: 0, explosive: true, radius: 150, throwable: true },
  molotov:      { damage: 30,  fireRate: 0,    spread: 0,     speed: 6,   clip: 0,   reload: 0,     range: 350,  auto: false, burst: 0, fire: true, throwable: true },
};

const ZOMBIE_TYPES = {
  walker:   { hp: 3,  speed: 1.0, damage: 8,  radius: 16, color: '#a6e3a1', xp: 10,  loot: 0.15 },
  runner:   { hp: 2,  speed: 3.5, damage: 10, radius: 14, color: '#f9e2af', xp: 15,  loot: 0.20 },
  tank:     { hp: 20, speed: 0.8, damage: 25, radius: 28, color: '#45475a', xp: 50,  loot: 0.40 },
  spitter:  { hp: 4,  speed: 1.8, damage: 12, radius: 15, color: '#a6e3a1', xp: 20,  loot: 0.25, ranged: true, projectile: true },
  exploder: { hp: 5,  speed: 2.2, damage: 40, radius: 18, color: '#f38ba8', xp: 25,  loot: 0.30, explodeOnDeath: true, explodeRadius: 100 },
  crawler:  { hp: 2,  speed: 1.2, damage: 6,  radius: 10, color: '#cba6f7', xp: 8,   loot: 0.10 },
  screamer: { hp: 6,  speed: 1.5, damage: 5,  radius: 16, color: '#fab387', xp: 30,  loot: 0.35, scream: true, screamRange: 600 },
  boss:     { hp: 200,speed: 1.0, damage: 50, radius: 45, color: '#f38ba8', xp: 500, loot: 1.00, boss: true, regen: 2 }
};

const VEHICLES = {
  jeep:     { speed: 8,  hp: 200, capacity: 4, type: 'land',   fuel: 100, fuelRate: 0.05, color: '#89b4fa' },
  motorcycle:{speed: 12, hp: 60,  capacity: 2, type: 'land',   fuel: 40,  fuelRate: 0.03, color: '#f9e2af' },
  boat:     { speed: 7,  hp: 120, capacity: 3, type: 'water',  fuel: 80,  fuelRate: 0.04, color: '#94e2d5' },
  helicopter:{speed: 15, hp: 150, capacity: 2, type: 'air',    fuel: 60,  fuelRate: 0.08, color: '#cba6f7' },
  tank:     { speed: 4,  hp: 500, capacity: 3, type: 'land',   fuel: 150, fuelRate: 0.06, color: '#45475a', weapon: 'cannon' }
};

const ITEMS = {
  wood: { stack: 99, type: 'resource', value: 2 },
  stone: { stack: 99, type: 'resource', value: 3 },
  metal: { stack: 99, type: 'resource', value: 8 },
  cloth: { stack: 99, type: 'resource', value: 4 },
  food_can: { stack: 20, type: 'consumable', hunger: 20, thirst: 0, hp: 5, value: 15 },
  water_bottle: { stack: 10, type: 'consumable', hunger: 0, thirst: 30, hp: 0, value: 10 },
  medkit: { stack: 5, type: 'consumable', hunger: 0, thirst: 0, hp: 50, value: 50 },
  bandage: { stack: 10, type: 'consumable', hunger: 0, thirst: 0, hp: 20, value: 20 },
  ammo_pistol: { stack: 60, type: 'ammo', weapon: 'pistol', value: 5 },
  ammo_rifle: { stack: 60, type: 'ammo', weapon: 'assault', value: 8 },
  ammo_shotgun: { stack: 24, type: 'ammo', weapon: 'shotgun', value: 6 },
  ammo_sniper: { stack: 20, type: 'ammo', weapon: 'sniper', value: 12 },
  fuel: { stack: 20, type: 'fuel', value: 25 },
  blueprint: { stack: 1, type: 'blueprint', value: 100 },
  key_card: { stack: 1, type: 'key', value: 200 },
  gold_bar: { stack: 10, type: 'valuable', value: 500 },
};

const RECIPES = {
  wall_wood: { wood: 20, stone: 0, metal: 0, cloth: 0 },
  wall_stone: { wood: 10, stone: 30, metal: 0, cloth: 0 },
  wall_metal: { wood: 5, stone: 10, metal: 20, cloth: 0 },
  door_wood: { wood: 15, stone: 0, metal: 5, cloth: 0 },
  chest: { wood: 30, stone: 0, metal: 5, cloth: 0 },
  bed: { wood: 20, stone: 0, metal: 0, cloth: 10 },
  campfire: { wood: 10, stone: 5, metal: 0, cloth: 0 },
  turret: { wood: 10, stone: 10, metal: 30, cloth: 0 },
  vehicle_jeep: { wood: 50, stone: 20, metal: 60, cloth: 10, fuel: 10 },
};

// ==================== STATE ====================
const players = {};
const zombies = {};
const bullets = {};
const grenades = {};
const particles = [];
const lootDrops = {};
const buildings = {};
const vehicles = {};
const fires = {};
const quests = {};
const npcs = {};
const worldEvents = [];
let nextId = { zombie: 1, bullet: 1, loot: 1, building: 1, vehicle: 1, fire: 1, quest: 1, npc: 1, grenade: 1 };

let gameTime = 0;
let isNight = false;
let weather = 'clear';
let weatherTimer = 0;
let hordeActive = false;
let hordeTimer = 0;
let bossActive = false;

// ==================== UTILS ====================
function rand(min, max) { return Math.random() * (max - min) + min; }
function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
function dist(a, b) { const dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx*dx + dy*dy); }
function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }
function angle(a, b) { return Math.atan2(b.y - a.y, b.x - a.x); }
function saveData() {
  const data = { leaderboard: [] };
  fs.writeFileSync(SAVE_FILE, JSON.stringify(data));
}
function loadData() {
  try { return JSON.parse(fs.readFileSync(SAVE_FILE)); } catch { return { leaderboard: [] }; }
}

// ==================== MAP / BIOMES ====================
function getBiome(x, y) {
  const nx = x / MAP_W, ny = y / MAP_H;
  if (nx < 0.2 && ny < 0.3) return 'snow';
  if (nx > 0.7 && ny > 0.6) return 'desert';
  if (nx > 0.4 && nx < 0.7 && ny > 0.3 && ny < 0.6) return 'city';
  if (nx < 0.3 && ny > 0.6) return 'swamp';
  if (y > MAP_H - 400) return 'beach';
  if (nx > 0.8 && ny < 0.2) return 'mountain';
  if (nx > 0.5 && nx < 0.6 && ny > 0.5 && ny < 0.7) return 'radiation';
  return 'forest';
}

function spawnLootDrop(x, y, tier = 1) {
  const id = 'l' + nextId.loot++;
  const items = [];
  const count = randInt(1, 3 + tier);
  const keys = Object.keys(ITEMS);
  for (let i = 0; i < count; i++) {
    const k = keys[randInt(0, keys.length - 1)];
    items.push({ item: k, qty: randInt(1, ITEMS[k].stack) });
  }
  lootDrops[id] = { id, x, y, items, radius: 20, tier, timer: 6000 };
  return id;
}

// ==================== ZOMBIE AI ====================
function spawnZombieType(typeKey, x, y) {
  const t = ZOMBIE_TYPES[typeKey];
  const id = 'z' + nextId.zombie++;
  zombies[id] = {
    id, x, y, type: typeKey,
    hp: t.hp, maxHp: t.hp, speed: t.speed, damage: t.damage,
    radius: t.radius, color: t.color, xp: t.xp, loot: t.loot,
    attackCooldown: 0, state: 'chase', wanderTarget: null,
    ranged: t.ranged || false, projectileCooldown: 0,
    explodeOnDeath: t.explodeOnDeath || false, explodeRadius: t.explodeRadius || 0,
    scream: t.scream || false, screamCooldown: 0,
    boss: t.boss || false, regen: t.regen || 0,
    poison: 0, slow: 0, onFire: 0, stun: 0
  };
}

function spawnZombieNear(x, y, count = 1) {
  for (let i = 0; i < count; i++) {
    const types = Object.keys(ZOMBIE_TYPES);
    const t = types[randInt(0, types.length - 1)];
    spawnZombieType(t, x + rand(-300, 300), y + rand(-300, 300));
  }
}

function findNearestPlayer(z, range = Infinity) {
  let nearest = null, minD = range;
  for (const pid in players) {
    const p = players[pid];
    if (p.dead || p.invisible) continue;
    const d = dist(z, p);
    if (d < minD) { minD = d; nearest = p; }
  }
  return nearest;
}

function updateZombies() {
  for (const zid in zombies) {
    const z = zombies[zid];
    if (z.stun > 0) { z.stun--; continue; }
    if (z.slow > 0) z.slow--;
    if (z.onFire > 0) { z.onFire--; z.hp -= 0.5; if (z.hp <= 0) { killZombie(zid, 'fire'); continue; } }
    if (z.poison > 0) { z.poison--; z.hp -= 0.3; if (z.hp <= 0) { killZombie(zid, 'poison'); continue; } }
    if (z.boss && z.hp < z.maxHp) z.hp = clamp(z.hp + z.regen * 0.01, 0, z.maxHp);

    const target = findNearestPlayer(z, z.scream ? 900 : 700);
    if (target) {
      const dx = target.x - z.x, dy = target.y - z.y;
      const d = Math.sqrt(dx*dx + dy*dy);
      const spd = z.slow > 0 ? z.speed * 0.5 : z.speed;
      if (d > (z.ranged ? 250 : z.radius + target.radius)) {
        z.x += (dx/d) * spd;
        z.y += (dy/d) * spd;
      }
      if (z.ranged && z.projectileCooldown <= 0 && d < 500) {
        z.projectileCooldown = 120;
        const b = {
          id: 'b' + nextId.bullet++, x: z.x, y: z.y,
          vx: (dx/d) * 9, vy: (dy/d) * 9,
          damage: z.damage, life: 90, owner: null, fromZombie: true, acid: true
        };
        bullets[b.id] = b;
      }
      if (d < z.radius + target.radius + 5 && z.attackCooldown <= 0) {
        target.hp -= z.damage;
        z.attackCooldown = z.boss ? 40 : 60;
        if (z.type === 'spitter') target.poison = 180;
        if (target.hp <= 0) playerDie(target, z.type === 'boss' ? 'Boss' : 'Zumbi');
      }
      if (z.scream && z.screamCooldown <= 0 && d < z.screamRange) {
        z.screamCooldown = 600;
        spawnZombieNear(z.x, z.y, 3);
        io.emit('event', { type: 'scream', x: z.x, y: z.y });
      }
    } else {
      if (!z.wanderTarget || dist(z, z.wanderTarget) < 10) {
        z.wanderTarget = { x: clamp(z.x + rand(-200, 200), 0, MAP_W), y: clamp(z.y + rand(-200, 200), 0, MAP_H) };
      }
      const wx = z.wanderTarget.x - z.x, wy = z.wanderTarget.y - z.y;
      const wd = Math.sqrt(wx*wx + wy*wy);
      if (wd > 0) { z.x += (wx/wd) * z.speed * 0.3; z.y += (wy/wd) * z.speed * 0.3; }
    }
    if (z.attackCooldown > 0) z.attackCooldown--;
    if (z.projectileCooldown > 0) z.projectileCooldown--;
    if (z.screamCooldown > 0) z.screamCooldown--;
    z.x = clamp(z.x, 0, MAP_W);
    z.y = clamp(z.y, 0, MAP_H);
  }
}

function killZombie(zid, cause) {
  const z = zombies[zid];
  if (!z) return;
  if (z.explodeOnDeath) {
    for (const pid in players) {
      const p = players[pid];
      if (!p.dead && dist(z, p) < z.explodeRadius) {
        p.hp -= z.damage;
        if (p.hp <= 0) playerDie(p, 'Explosao');
      }
    }
    io.emit('explosion', { x: z.x, y: z.y, radius: z.explodeRadius });
  }
  if (z.boss) {
    io.emit('event', { type: 'boss_kill', x: z.x, y: z.y });
    spawnLootDrop(z.x, z.y, 5);
  } else if (Math.random() < z.loot) {
    spawnLootDrop(z.x, z.y, z.xp > 30 ? 2 : 1);
  }
  delete zombies[zid];
}

// ==================== PLAYER SYSTEM ====================
function createPlayer(socketId, name) {
  return {
    id: socketId,
    x: MAP_W / 2 + rand(-200, 200),
    y: MAP_H / 2 + rand(-200, 200),
    angle: 0,
    hp: 100, maxHp: 100,
    stamina: 100, maxStamina: 100,
    hunger: 100, thirst: 100,
    xp: 0, level: 1,
    speed: 4, baseSpeed: 4,
    radius: 14,
    dead: false, deathTime: 0,
    score: 0, zombieKills: 0, playerKills: 0, deaths: 0,
    name: name || 'Player',
    color: COLORS[Object.keys(players).length % COLORS.length],
    weapon: 'pistol',
    weapons: { pistol: { ammo: 24, clip: 12, maxClip: 12 } },
    inventory: [],
    maxInventory: 20,
    weight: 0, maxWeight: 100,
    buildingMode: false,
    inVehicle: null,
    vehicleSeat: 0,
    sprinting: false,
    crouching: false,
    prone: false,
    invisible: false,
    poison: 0, bleeding: 0, brokenLeg: false,
    money: 0,
    perks: {},
    skills: { combat: 0, survival: 0, crafting: 0, driving: 0 },
    squad: null,
    pvp: true,
    safeZone: false,
    chatCooldown: 0,
    lastShoot: 0,
    reloadUntil: 0,
    perksUnlocked: [],
    achievements: [],
    playTime: 0,
    distanceTraveled: 0,
    highestScore: 0
  };
}

function playerDie(p, cause) {
  p.dead = true;
  p.deathTime = Date.now();
  p.deaths++;
  p.bleeding = 0;
  p.poison = 0;
  if (p.score > p.highestScore) p.highestScore = p.score;
  if (p.inVehicle) { p.inVehicle = null; p.vehicleSeat = 0; }
  io.emit('kill_feed', { text: `${p.name} morreu (${cause})` });
  io.emit('player_die', { id: p.id, x: p.x, y: p.y });
  if (p.inventory.length > 0) {
    spawnLootDrop(p.x, p.y, 3);
  }
}

function playerRespawn(p) {
  p.dead = false;
  p.hp = p.maxHp;
  p.stamina = p.maxStamina;
  p.hunger = 50;
  p.thirst = 50;
  p.x = MAP_W / 2 + rand(-300, 300);
  p.y = MAP_H / 2 + rand(-300, 300);
  p.poison = 0;
  p.bleeding = 0;
  p.brokenLeg = false;
}

function addXp(p, amount) {
  p.xp += amount;
  const needed = p.level * 100;
  if (p.xp >= needed) {
    p.xp -= needed;
    p.level++;
    p.maxHp += 5;
    p.maxStamina += 5;
    io.emit('level_up', { id: p.id, level: p.level });
  }
}

// ==================== VEHICLES ====================
function spawnVehicle(typeKey, x, y) {
  const t = VEHICLES[typeKey];
  const id = 'v' + nextId.vehicle++;
  vehicles[id] = {
    id, type: typeKey, x, y, angle: 0,
    hp: t.hp, maxHp: t.hp,
    speed: 0, maxSpeed: t.speed,
    fuel: t.fuel, maxFuel: t.fuel,
    fuelRate: t.fuelRate,
    capacity: t.capacity,
    occupants: [],
    color: t.color,
    radius: typeKey === 'helicopter' ? 35 : typeKey === 'tank' ? 40 : 28
  };
  return id;
}

function updateVehicles() {
  for (const vid in vehicles) {
    const v = vehicles[vid];
    if (v.occupants.length === 0) continue;
    const driver = players[v.occupants[0]];
    if (!driver) { v.occupants = []; continue; }
    v.x = driver.x;
    v.y = driver.y;
    v.angle = driver.angle;
    v.fuel = clamp(v.fuel - v.fuelRate, 0, v.maxFuel);
    if (v.fuel <= 0) {
      driver.inVehicle = null;
      driver.vehicleSeat = 0;
      v.occupants = [];
      io.emit('vehicle_empty', { id: vid });
    }
  }
}

// ==================== BUILDINGS ====================
function placeBuilding(pid, type, x, y) {
  const id = 'bd' + nextId.building++;
  buildings[id] = { id, type, x, y, owner: pid, hp: 500, maxHp: 500, radius: 40 };
  return id;
}

// ==================== BULLETS & COMBAT ====================
function shootWeapon(p, weaponKey) {
  const w = WEAPONS[weaponKey];
  if (!w || p.dead) return;
  const ws = p.weapons[weaponKey];
  if (!ws) return;
  if (Date.now() < p.lastShoot + w.fireRate) return;
  if (p.reloadUntil > Date.now()) return;
  if (w.melee) {
    p.lastShoot = Date.now();
    for (const zid in zombies) {
      const z = zombies[zid];
      if (dist(p, z) < w.range) {
        z.hp -= w.damage;
        z.stun = 10;
        if (z.hp <= 0) { killZombie(zid, p.name); addXp(p, z.xp); p.zombieKills++; p.score += z.xp; }
      }
    }
    for (const pid in players) {
      const tp = players[pid];
      if (tp.id !== p.id && !tp.dead && p.pvp && tp.pvp && dist(p, tp) < w.range) {
        tp.hp -= w.damage;
        if (tp.hp <= 0) { playerDie(tp, p.name); p.playerKills++; p.score += 100; }
      }
    }
    io.emit('melee_swing', { id: p.id, angle: p.angle, range: w.range });
    return;
  }
  if (ws.clip <= 0) {
    if (ws.ammo > 0) {
      p.reloadUntil = Date.now() + w.reload;
      const needed = w.clip - ws.clip;
      const take = Math.min(needed, ws.ammo);
      ws.ammo -= take;
      ws.clip += take;
    }
    return;
  }
  p.lastShoot = Date.now();
  ws.clip--;
  const spread = w.spread * (p.crouching ? 0.6 : 1) * (p.prone ? 0.4 : 1);
  const sa = p.angle + rand(-spread, spread);

  if (w.throwable) {
    const gid = 'g' + nextId.grenade++;
    grenades[gid] = {
      id: gid, x: p.x, y: p.y,
      vx: Math.cos(sa) * w.speed,
      vy: Math.sin(sa) * w.speed,
      life: 90, damage: w.damage, radius: w.radius,
      fire: w.fire || false, owner: p.id
    };
    return;
  }

  const bursts = w.burst || 1;
  for (let i = 0; i < bursts; i++) {
    const ba = sa + (i - bursts/2) * 0.03;
    const bid = 'b' + nextId.bullet++;
    bullets[bid] = {
      id: bid, x: p.x, y: p.y,
      vx: Math.cos(ba) * w.speed,
      vy: Math.sin(ba) * w.speed,
      damage: w.damage, life: w.range / w.speed * 4,
      owner: p.id, explosive: w.explosive || false,
      explodeRadius: w.radius || 0, fire: w.fire || false,
      pierce: w.pierce || false
    };
  }
}

function updateBullets() {
  for (const bid in bullets) {
    const b = bullets[bid];
    b.x += b.vx;
    b.y += b.vy;
    b.life--;

    if (b.explosive) {
      for (const zid in zombies) {
        const z = zombies[zid];
        if (dist(b, z) < 20) {
          b.life = 0;
          for (const z2id in zombies) {
            const z2 = zombies[z2id];
            if (dist(b, z2) < b.explodeRadius) {
              z2.hp -= b.damage;
              if (z2.hp <= 0) { const owner = players[b.owner]; killZombie(z2id, b.owner ? owner?.name : 'Explosao'); if (owner) { addXp(owner, z2.xp); owner.zombieKills++; owner.score += z2.xp; } }
            }
          }
          for (const pid in players) {
            const p = players[pid];
            if (!p.dead && dist(b, p) < b.explodeRadius) {
              p.hp -= b.damage * 0.5;
              if (p.hp <= 0) playerDie(p, 'Explosao');
            }
          }
          io.emit('explosion', { x: b.x, y: b.y, radius: b.explodeRadius });
          break;
        }
      }
    } else {
      let hit = false;
      for (const zid in zombies) {
        const z = zombies[zid];
        if (dist(b, z) < z.radius + 4) {
          z.hp -= b.damage;
          if (b.fire) z.onFire = 300;
          if (z.hp <= 0) {
            const owner = players[b.owner];
            killZombie(zid, b.owner ? owner?.name : 'Tiro');
            if (owner) { addXp(owner, z.xp); owner.zombieKills++; owner.score += z.xp; }
          }
          if (!b.pierce) { hit = true; b.life = 0; break; }
        }
      }
      if (!hit) {
        for (const pid in players) {
          const tp = players[pid];
          if (tp.id !== b.owner && !tp.dead && tp.pvp && dist(b, tp) < tp.radius + 4) {
            tp.hp -= b.damage;
            if (tp.hp <= 0) { playerDie(tp, players[b.owner]?.name || 'Tiro'); const owner = players[b.owner]; if (owner) { owner.playerKills++; owner.score += 100; } }
            if (!b.pierce) { b.life = 0; break; }
          }
        }
      }
    }
    if (b.x < 0 || b.x > MAP_W || b.y < 0 || b.y > MAP_H || b.life <= 0) delete bullets[bid];
  }
}

function updateGrenades() {
  for (const gid in grenades) {
    const g = grenades[gid];
    g.x += g.vx;
    g.y += g.vy;
    g.vy += 0.1;
    g.life--;
    if (g.life <= 0) {
      for (const zid in zombies) {
        const z = zombies[zid];
        if (dist(g, z) < g.radius) {
          z.hp -= g.damage;
          if (g.fire) z.onFire = 400;
          if (z.hp <= 0) { const owner = players[g.owner]; killZombie(zid, 'Granada'); if (owner) { addXp(owner, z.xp); owner.zombieKills++; owner.score += z.xp; } }
        }
      }
      for (const pid in players) {
        const p = players[pid];
        if (!p.dead && dist(g, p) < g.radius) {
          p.hp -= g.damage * 0.5;
          if (g.fire) p.poison = 180;
          if (p.hp <= 0) playerDie(p, 'Granada');
        }
      }
      io.emit('explosion', { x: g.x, y: g.y, radius: g.radius, fire: g.fire });
      delete grenades[gid];
    }
  }
}

// ==================== WEATHER & TIME ====================
function updateEnvironment() {
  gameTime++;
  const dayLength = 18000;
  isNight = (gameTime % dayLength) > dayLength * 0.6;
  weatherTimer--;
  if (weatherTimer <= 0) {
    const weathers = ['clear', 'rain', 'fog', 'storm', 'snow'];
    weather = weathers[randInt(0, weathers.length - 1)];
    weatherTimer = randInt(3000, 9000);
  }
}

// ==================== WORLD EVENTS ====================
function updateEvents() {
  hordeTimer--;
  if (hordeTimer <= 0 && !hordeActive) {
    hordeActive = true;
    hordeTimer = 18000;
    io.emit('event', { type: 'horde_start' });
    const center = { x: MAP_W/2, y: MAP_H/2 };
    for (let i = 0; i < 30 + Object.keys(players).length * 5; i++) {
      const angle = rand(0, Math.PI * 2);
      const dist2 = rand(800, 2000);
      spawnZombieType(i % 5 === 0 ? 'runner' : 'walker', center.x + Math.cos(angle)*dist2, center.y + Math.sin(angle)*dist2);
    }
  }
  if (hordeActive) {
    if (Object.keys(zombies).length < 5) {
      hordeActive = false;
      io.emit('event', { type: 'horde_end' });
      for (const pid in players) {
        const p = players[pid];
        if (!p.dead) { p.score += 200; addXp(p, 100); }
      }
    }
  }

  if (!bossActive && Math.random() < 0.0002) {
    bossActive = true;
    const bx = rand(1000, MAP_W - 1000);
    const by = rand(1000, MAP_H - 1000);
    spawnZombieType('boss', bx, by);
    io.emit('event', { type: 'boss_spawn', x: bx, y: by });
  }
  if (bossActive && !Object.values(zombies).some(z => z.boss)) {
    bossActive = false;
    io.emit('event', { type: 'boss_defeated' });
  }
}

// ==================== SAFE ZONES ====================
const safeZones = [
  { x: MAP_W/2, y: MAP_H/2, radius: 300 },
  { x: 1000, y: 1000, radius: 200 },
  { x: MAP_W - 1000, y: MAP_H - 1000, radius: 200 },
];

function updateSafeZones() {
  for (const pid in players) {
    const p = players[pid];
    p.safeZone = safeZones.some(z => dist(p, z) < z.radius);
    if (p.safeZone) {
      p.hp = clamp(p.hp + 0.5, 0, p.maxHp);
      p.stamina = clamp(p.stamina + 0.3, 0, p.maxStamina);
      p.pvp = false;
    }
  }
}

// ==================== GAME LOOP ====================
function gameLoop() {
  updateZombies();
  updateBullets();
  updateGrenades();
  updateVehicles();
  updateEnvironment();
  updateEvents();
  updateSafeZones();

  for (const pid in players) {
    const p = players[pid];
    if (p.dead && Date.now() - p.deathTime > 5000) playerRespawn(p);
    if (p.dead) continue;
    p.playTime++;
    if (p.poison > 0) { p.poison--; p.hp -= 0.2; if (p.hp <= 0) playerDie(p, 'Veneno'); }
    if (p.bleeding > 0) { p.bleeding--; p.hp -= 0.3; }
    if (p.stamina < p.maxStamina && !p.sprinting) p.stamina += 0.2;
    p.hunger -= 0.005;
    p.thirst -= 0.008;
    if (p.hunger <= 0 || p.thirst <= 0) p.hp -= 0.1;
    if (p.hp <= 0) playerDie(p, 'Fome/Sede');
    p.hunger = clamp(p.hunger, 0, 100);
    p.thirst = clamp(p.thirst, 0, 100);
    p.stamina = clamp(p.stamina, 0, p.maxStamina);
    p.hp = clamp(p.hp, 0, p.maxHp);
    p.x = clamp(p.x, 0, MAP_W);
    p.y = clamp(p.y, 0, MAP_H);
    if (p.chatCooldown > 0) p.chatCooldown--;
  }

  for (const lid in lootDrops) {
    lootDrops[lid].timer--;
    if (lootDrops[lid].timer <= 0) delete lootDrops[lid];
  }

  const targetZombies = 20 + Object.keys(players).length * 10;
  if (Object.keys(zombies).length < targetZombies && Math.random() < 0.05) {
    const types = Object.keys(ZOMBIE_TYPES).filter(t => t !== 'boss');
    const t = types[randInt(0, types.length - 1)];
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) { x = rand(0, MAP_W); y = -50; }
    else if (edge === 1) { x = MAP_W + 50; y = rand(0, MAP_H); }
    else if (edge === 2) { x = rand(0, MAP_W); y = MAP_H + 50; }
    else { x = -50; y = rand(0, MAP_H); }
    spawnZombieType(t, x, y);
  }

  // State broadcast
  const state = {
    players: {}, zombies: {}, bullets: {},
    grenades: {}, loot: {}, buildings: {},
    vehicles: {}, gameTime, isNight, weather,
    hordeActive, bossActive, safeZones
  };
  for (const pid in players) {
    const p = players[pid];
    state.players[pid] = {
      x: p.x, y: p.y, angle: p.angle,
      hp: p.hp, maxHp: p.maxHp, stamina: p.stamina,
      dead: p.dead, score: p.score, zombieKills: p.zombieKills,
      playerKills: p.playerKills, level: p.level, xp: p.xp,
      name: p.name, color: p.color,
      weapon: p.weapon, inVehicle: p.inVehicle,
      sprinting: p.sprinting, crouching: p.crouching,
      prone: p.prone, hunger: p.hunger, thirst: p.thirst,
      safeZone: p.safeZone
    };
  }
  for (const zid in zombies) {
    const z = zombies[zid];
    state.zombies[zid] = { x: z.x, y: z.y, hp: z.hp, maxHp: z.maxHp, color: z.color, radius: z.radius, type: z.type, boss: z.boss };
  }
  for (const bid in bullets) {
    const b = bullets[bid];
    state.bullets[bid] = { x: b.x, y: b.y };
  }
  for (const gid in grenades) {
    const g = grenades[gid];
    state.grenades[gid] = { x: g.x, y: g.y };
  }
  for (const lid in lootDrops) {
    const l = lootDrops[lid];
    state.loot[lid] = { x: l.x, y: l.y, tier: l.tier };
  }
  for (const bid in buildings) {
    const b = buildings[bid];
    state.buildings[bid] = { x: b.x, y: b.y, type: b.type, hp: b.hp, maxHp: b.maxHp };
  }
  for (const vid in vehicles) {
    const v = vehicles[vid];
    state.vehicles[vid] = { x: v.x, y: v.y, angle: v.angle, type: v.type, color: v.color, radius: v.radius, occupants: v.occupants.length };
  }

  io.emit('state', state);
}

setInterval(gameLoop, TICK_RATE);

// ==================== SOCKET.IO ====================
io.on('connection', (socket) => {
  console.log('[+] Player connected:', socket.id);

  socket.on('join', (data) => {
    if (players[socket.id]) return;
    const p = createPlayer(socket.id, data.name);
    players[socket.id] = p;
    socket.emit('init', {
      id: socket.id, mapW: MAP_W, mapH: MAP_H,
      weapons: WEAPONS, items: ITEMS, recipes: RECIPES,
      biomes: BIOMES, vehicleTypes: VEHICLES
    });
    io.emit('kill_feed', { text: `${p.name} entrou no mundo` });
  });

  socket.on('input', (data) => {
    const p = players[socket.id];
    if (!p || p.dead) return;

    if (data.keys) {
      const k = data.keys;
      let spd = p.baseSpeed;
      if (p.crouching) spd *= 0.5;
      else if (p.prone) spd *= 0.2;
      else if (p.sprinting && p.stamina > 5) { spd *= 1.8; p.stamina -= 0.8; }
      if (p.brokenLeg) spd *= 0.5;
      if (p.inVehicle) spd = 0;
      if (k.w) p.y -= spd;
      if (k.s) p.y += spd;
      if (k.a) p.x -= spd;
      if (k.d) p.x += spd;
      p.distanceTraveled += spd;
    }
    if (data.angle !== undefined) p.angle = data.angle;
    if (data.sprint !== undefined) p.sprinting = data.sprint;
    if (data.crouch !== undefined) { p.crouching = data.crouch; if (p.crouching) p.prone = false; }
    if (data.prone !== undefined) { p.prone = data.prone; if (p.prone) p.crouching = false; }
    if (data.shoot) shootWeapon(p, p.weapon);
    if (data.reload) {
      const w = WEAPONS[p.weapon];
      const ws = p.weapons[p.weapon];
      if (ws && w.clip > 0 && ws.clip < w.clip && ws.ammo > 0) {
        p.reloadUntil = Date.now() + w.reload;
        const needed = w.clip - ws.clip;
        const take = Math.min(needed, ws.ammo);
        setTimeout(() => {
          if (players[socket.id]) {
            players[socket.id].weapons[p.weapon].ammo -= take;
            players[socket.id].weapons[p.weapon].clip += take;
          }
        }, w.reload);
      }
    }
    if (data.weaponSwitch && WEAPONS[data.weaponSwitch]) {
      if (p.weapons[data.weaponSwitch]) p.weapon = data.weaponSwitch;
    }
    if (data.interact) {
      for (const lid in lootDrops) {
        const l = lootDrops[lid];
        if (dist(p, l) < l.radius + p.radius) {
          l.items.forEach(item => {
            p.inventory.push(item);
          });
          delete lootDrops[lid];
          socket.emit('loot_pickup', { items: l.items });
          break;
        }
      }
    }
    if (data.build) {
      const recipe = RECIPES[data.buildType];
      if (recipe) {
        const hasResources = Object.entries(recipe).every(([k, v]) =>
          p.inventory.some(i => i.item === k && i.qty >= v)
        );
        if (hasResources) {
          Object.entries(recipe).forEach(([k, v]) => {
            const idx = p.inventory.findIndex(i => i.item === k && i.qty >= v);
            if (idx >= 0) { p.inventory[idx].qty -= v; if (p.inventory[idx].qty <= 0) p.inventory.splice(idx, 1); }
          });
          placeBuilding(p.id, data.buildType, p.x, p.y);
        }
      }
    }
    if (data.consume) {
      const idx = p.inventory.findIndex(i => i.item === data.item);
      if (idx >= 0) {
        const item = ITEMS[data.item];
        if (item && item.type === 'consumable') {
          p.hunger = clamp(p.hunger + (item.hunger || 0), 0, 100);
          p.thirst = clamp(p.thirst + (item.thirst || 0), 0, 100);
          p.hp = clamp(p.hp + (item.hp || 0), 0, p.maxHp);
          p.inventory[idx].qty--;
          if (p.inventory[idx].qty <= 0) p.inventory.splice(idx, 1);
        }
      }
    }
    if (data.drop) {
      const idx = p.inventory.findIndex(i => i.item === data.item);
      if (idx >= 0) {
        const qty = Math.min(data.qty || 1, p.inventory[idx].qty);
        p.inventory[idx].qty -= qty;
        if (p.inventory[idx].qty <= 0) p.inventory.splice(idx, 1);
        spawnLootDrop(p.x, p.y, 1);
      }
    }
    if (data.enterVehicle) {
      for (const vid in vehicles) {
        const v = vehicles[vid];
        if (dist(p, v) < v.radius + p.radius && v.occupants.length < v.capacity) {
          v.occupants.push(p.id);
          p.inVehicle = vid;
          p.vehicleSeat = v.occupants.length - 1;
          p.x = v.x;
          p.y = v.y;
          break;
        }
      }
    }
    if (data.exitVehicle && p.inVehicle) {
      const v = vehicles[p.inVehicle];
      if (v) v.occupants = v.occupants.filter(id => id !== p.id);
      p.inVehicle = null;
      p.vehicleSeat = 0;
    }
    if (data.chat && p.chatCooldown <= 0) {
      p.chatCooldown = 60;
      io.emit('chat', { name: p.name, text: data.text, id: p.id });
    }
    if (data.pvpToggle !== undefined) {
      p.pvp = data.pvpToggle;
    }

    p.x = clamp(p.x, 0, MAP_W);
    p.y = clamp(p.y, 0, MAP_H);
  });

  socket.on('disconnect', () => {
    console.log('[-] Player disconnected:', socket.id);
    const p = players[socket.id];
    if (p && p.inventory.length > 0) {
      spawnLootDrop(p.x, p.y, 2);
    }
    delete players[socket.id];
  });
});

// Pre-spawn some vehicles
for (let i = 0; i < 10; i++) {
  const types = Object.keys(VEHICLES);
  spawnVehicle(types[randInt(0, types.length - 1)], rand(500, MAP_W - 500), rand(500, MAP_H - 500));
}

// Pre-spawn loot around map
for (let i = 0; i < 50; i++) {
  spawnLootDrop(rand(100, MAP_W - 100), rand(100, MAP_H - 100), randInt(1, 3));
}

// Pre-spawn buildings
for (let i = 0; i < 30; i++) {
  const types = ['wall_wood', 'wall_stone', 'chest', 'campfire'];
  placeBuilding('world', types[randInt(0, types.length - 1)], rand(200, MAP_W - 200), rand(200, MAP_H - 200));
}

// Health check endpoint for Render
app.get('/api/status', (req, res) => {
  res.json({ status: 'online', players: Object.keys(players).length, zombies: Object.keys(zombies).length, uptime: Date.now() });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`[*] APOCALYPSE OPEN WORLD running on http://localhost:${PORT}`);
});
