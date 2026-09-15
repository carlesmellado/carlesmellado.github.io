/**
 * Central game constants — faithful to spec.md (1980 Pac-Man arcade replica).
 * All coordinates are in grid units unless noted "px". One grid unit = 8 px.
 */
// ─── Display & Grid ─────────────────────────────────────────────────────────
export const TILE_SIZE = 8;
export const GRID_COLS = 28;
export const GRID_ROWS = 36; // 3 top HUD rows + 31 playfield rows + 2 bottom HUD rows
export const PLAYFIELD_TOP = 3; // playfield row 0 == grid row 3
export const CANVAS_WIDTH = GRID_COLS * TILE_SIZE; // 224
export const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE; // 288
export const FPS = 60;
export const FRAME_MS = 1000 / FPS;
// ─── Original Palette (exact RGB values from spec) ─────────────────────────
export const PALETTE = {
    maze: '#2121ff',
    pacman: '#ffff00',
    blinky: '#ff0000',
    pinky: '#ffb8ff',
    inky: '#00ffff',
    clyde: '#ffb852',
    dot: '#ffb8ae',
    frightened: '#2121ff',
    frightenedFlash: '#ffffff',
    eyes: '#ffffff',
    door: '#ffb8de',
    background: '#000000',
    hudText: '#ffffff',
    scoreFruit: '#ffb852',
};
// ─── Directions ─────────────────────────────────────────────────────────────
/** Numeric order encodes the ghost intersection tie-breaker: UP > LEFT > DOWN > RIGHT. */
export var Direction;
(function (Direction) {
    Direction[Direction["UP"] = 0] = "UP";
    Direction[Direction["LEFT"] = 1] = "LEFT";
    Direction[Direction["DOWN"] = 2] = "DOWN";
    Direction[Direction["RIGHT"] = 3] = "RIGHT";
})(Direction || (Direction = {}));
export const DIR_VECTORS = {
    [Direction.UP]: { x: 0, y: -1 },
    [Direction.LEFT]: { x: -1, y: 0 },
    [Direction.DOWN]: { x: 0, y: 1 },
    [Direction.RIGHT]: { x: 1, y: 0 },
};
export const ALL_DIRECTIONS = [
    Direction.UP,
    Direction.LEFT,
    Direction.DOWN,
    Direction.RIGHT,
];
/** Tie-breaker priority order used by ghost intersection logic. */
export const DIRECTION_PRIORITY = ALL_DIRECTIONS;
// ─── Maze Layout ────────────────────────────────────────────────────────────
// Definitive 1980 Namco arcade layout, pixel-decoded from lvl1.png and
// cross-checked against Dossier Table A.1: 240 dots + 4 energizers (244
// pellets). Middle block (rows 12-22): wider ghost house (interior cols
// 11-16, door cols 13-14) with the central sub-house T-obstacle, side
// corridors at cols 9/18 (undotted), and the spawn niche at cols 13-14,
// row 26 (directly below the READY corridor).
// Legend:
//   '#' wall | '.' dot | 'o' energizer | ' ' empty path
//   '=' ghost house door (ghost-passable, blocks Pac-Man)
//   'H' ghost house interior (ghost-passable, blocks Pac-Man)
//   'T' side warp tunnel corridor (wraps horizontally, no pellets)
// Rows 0-2 and 34-35 are HUD bands (black); playfield occupies rows 3..33.
// Energizers: (1,6) (26,6) (1,26) (26,26).
export const MAZE_LAYOUT = [
    '                            ', //  0 HUD
    '                            ', //  1 HUD
    '                            ', //  2 HUD
    '############################', //  3
    '#............##............#', //  4
    '#.####.#####.##.#####.####.#', //  5
    '#o####.#####.##.#####.####o#', //  6
    '#.####.#####.##.#####.####.#', //  7
    '#..........................#', //  8
    '#.####.##.########.##.####.#', //  9
    '#.####.##.########.##.####.#', // 10
    '#......##....##....##......#', // 11
    '######.##### ## #####.######', // 12 cols 12/15 open passages (no dots)
    '######.##### ## #####.######', // 13
    '######.##          ##.######', // 14 corridor cols 9-18 (Blinky waits above door)
    '######.## ###==### ##.######', // 15 door cols 13-14; side corridors undotted
    '######.## #HHHHHH# ##.######', // 16 house interior cols 11-16
    'TTTTTT.   #H####H#   .TTTTTT', // 17 sub-house T-bar (cols 12-15) + tunnel row
    '######.## #HH#HHH# ##.######', // 18 sub-house stem (col 13)
    '######.## ######## ##.######', // 19
    '######.##          ##.######', // 20 READY corridor under the house (cols 9-18)
    '######.## ######## ##.######', // 21
    '######.## ######## ##.######', // 22
    '#............##............#', // 23
    '#.####.#####.##.#####.####.#', // 24
    '#.####.#####.##.#####.####.#', // 25
    '#o..##.......  .......##..o#', // 26 Pac-Man spawn niche cols 13-14 (no dots)
    '###.##.##.########.##.##.###', // 27
    '###.##.##.########.##.##.###', // 28
    '#......##....##....##......#', // 29 cols 13-14 are wall (no spawn niche)
    '#.##########.##.##########.#', // 30
    '#.##########.##.##########.#', // 31
    '#..........................#', // 32
    '############################', // 33 bottom wall
    '                            ', // 34 HUD
    '                            ', // 35 HUD (lives row)
];
export const TUNNEL_ROW = 17; // grid row where x wraps between col 0 and col 27
/**
 * Intersections directly above the ghost house where ghosts must NOT turn UP
 * (spec section D / Table A.1): grid tiles (12,14) and (15,14) — the two
 * passages that lead out of the house corridor (row 14) toward the maze.
 */
export const NO_UP_TURN_TILES = [
    { col: 12, row: 14 },
    { col: 15, row: 14 },
];
/** Tile just above the door where Blinky waits at level start (row 14, col 13 center). */
export const BLINKY_HOLDER_TILE = { col: 13, row: 14 };
/** Door tile ghosts pass through to enter/exit the house (door spans cols 13-14, row 15). */
export const GHOST_DOOR_TILE = { col: 13, row: 15 };
/** Ghost house interior center (bounce lane for caged ghosts). */
export const HOUSE_CENTER_PX = {
    x: 13 * TILE_SIZE + TILE_SIZE / 2, // col 13 center
    y: TUNNEL_ROW * TILE_SIZE + TILE_SIZE / 2, // tunnel row inside the house band
};
/** Vertical bounce limits while waiting inside the house (rows 16-18). */
export const HOUSE_BOUNCE_PX = { minY: 16 * TILE_SIZE + TILE_SIZE / 2, maxY: 18 * TILE_SIZE + TILE_SIZE / 2 };
/**
 * Pac-Man start: Table A.1 tile (13.5, 26) — ROM pixel (111, 212), the
 * undotted niche at cols 13-14 on the lower energizer row, facing LEFT.
 */
export const PACMAN_START_PX = {
    x: 111,
    y: 212,
};
export const PACMAN_START_DIR = Direction.LEFT;
/** Fruit spawns at the Table A.1 position (13.5, 26) on the lower energizer row. */
export const FRUIT_SPAWN_PX = {
    x: 13 * TILE_SIZE + TILE_SIZE / 2,
    y: 26 * TILE_SIZE + TILE_SIZE / 2,
};
/** Spawn px for the four ghosts (Pinky/Inky/Clyde start caged inside the house). */
export const GHOST_SPAWNS_PX = {
    blinky: { x: 13 * TILE_SIZE + TILE_SIZE / 2, y: 14 * TILE_SIZE + TILE_SIZE / 2 }, // corridor above the door
    pinky: { x: 13 * TILE_SIZE + TILE_SIZE / 2, y: TUNNEL_ROW * TILE_SIZE + TILE_SIZE / 2 }, // house center
    inky: { x: 12 * TILE_SIZE + TILE_SIZE / 2, y: TUNNEL_ROW * TILE_SIZE + TILE_SIZE / 2 }, // house, left of center
    clyde: { x: 15 * TILE_SIZE + TILE_SIZE / 2, y: TUNNEL_ROW * TILE_SIZE + TILE_SIZE / 2 }, // house, right of center
};
/** Scatter-target corners per ghost (grid tiles; spec C4 bottom-left for Clyde). */
export const SCATTER_TARGETS = {
    blinky: { col: 26, row: 3 },
    pinky: { col: 1, row: 3 },
    inky: { col: 26, row: 32 },
    clyde: { col: 1, row: 32 },
};
/** Columns (inclusive) where ghosts take the tunnel slow-down (Table A.1: 40% on L1). */
export const TUNNEL_SLOW_COLS = { leftMax: 10, rightMin: 17 };
/** Wrap margin: an entity fully off-screen reappears on the other side. */
export const TUNNEL_WRAP_MARGIN = TILE_SIZE;
// ─── Reference Speed (spec B: 100% = 75.75 px/s) ────────────────────────────
// Level-dependent run / frightened / tunnel speeds and the Cruise Elroy tiers
// now come from LEVEL_PROFILES / levelSpeeds() below. Only eyes returning to
// the house are level-invariant and stay here.
export const BASE_SPEED_PX_PER_SEC = 75.75;
const pxPerFrame = (pct) => (BASE_SPEED_PX_PER_SEC * pct) / FPS;
export const SPEEDS = {
    /** Eaten eyes returning to the ghost house (constant, level-invariant). */
    ghostEyes: pxPerFrame(1.5),
};
/** Pixels before a tile center within which Pac-Man may pre-turn (spec B). */
export const PRETURN_DISTANCE_PX = 4;
const SEC = FPS;
/** Wave 1 schedule: 7s scatter, 20s chase, 7s, 20s, 5s, 20s, 5s, chase forever. */
export const WAVE_SCHEDULE = [
    { mode: 'SCATTER', frames: 7 * SEC },
    { mode: 'CHASE', frames: 20 * SEC },
    { mode: 'SCATTER', frames: 7 * SEC },
    { mode: 'CHASE', frames: 20 * SEC },
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: 20 * SEC },
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: Infinity },
];
/** Scatter windows shrink and the first chase stretches at level 5 (Dossier B-2). */
export const WAVE_SCHEDULE_L5 = [
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: 20 * SEC },
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: 20 * SEC },
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: 1033 * SEC },
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: 20 * SEC },
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: Infinity },
];
/** From level 6 the scatters stay 5s and the last chase is permanent. */
export const WAVE_SCHEDULE_L6 = [
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: 20 * SEC },
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: 20 * SEC },
    { mode: 'SCATTER', frames: 5 * SEC },
    { mode: 'CHASE', frames: Infinity },
];
/**
 * Original arcade speed chart (Pac-Man Dossier, Table B-1). Index = level-1,
 * clamped to the last band. Ghosts speed up L1→L3, Pac-Man reaches full speed
 * at L2, fright windows are governed by FRIGHTENED_FRAMES_BY_LEVEL, and the
 * Elroy dot thresholds climb every level band.
 */
export const LEVEL_PROFILES = [
    { pacman: 0.8, pacmanFrightened: 0.5, ghost: 0.75, ghostFrightened: 0.5, tunnel: 0.5, elroy1: 20, elroy2: 10, waves: WAVE_SCHEDULE }, // 1
    { pacman: 1.0, pacmanFrightened: 0.75, ghost: 0.85, ghostFrightened: 0.55, tunnel: 0.55, elroy1: 30, elroy2: 20, waves: WAVE_SCHEDULE }, // 2
    { pacman: 1.0, pacmanFrightened: 0.75, ghost: 0.95, ghostFrightened: 0.55, tunnel: 0.6, elroy1: 40, elroy2: 25, waves: WAVE_SCHEDULE }, // 3
    { pacman: 1.0, pacmanFrightened: 0.75, ghost: 0.95, ghostFrightened: 0.55, tunnel: 0.6, elroy1: 40, elroy2: 25, waves: WAVE_SCHEDULE }, // 4
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 40, elroy2: 30, waves: WAVE_SCHEDULE_L5 }, // 5
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 50, elroy2: 35, waves: WAVE_SCHEDULE_L6 }, // 6
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 50, elroy2: 35, waves: WAVE_SCHEDULE_L6 }, // 7
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 50, elroy2: 35, waves: WAVE_SCHEDULE_L6 }, // 8
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 50, elroy2: 35, waves: WAVE_SCHEDULE_L6 }, // 9
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 50, elroy2: 35, waves: WAVE_SCHEDULE_L6 }, // 10
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 55, elroy2: 40, waves: WAVE_SCHEDULE_L6 }, // 11
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 55, elroy2: 40, waves: WAVE_SCHEDULE_L6 }, // 12
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 60, elroy2: 45, waves: WAVE_SCHEDULE_L6 }, // 13
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 60, elroy2: 45, waves: WAVE_SCHEDULE_L6 }, // 14
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 60, elroy2: 45, waves: WAVE_SCHEDULE_L6 }, // 15
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 70, elroy2: 50, waves: WAVE_SCHEDULE_L6 }, // 16
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 70, elroy2: 50, waves: WAVE_SCHEDULE_L6 }, // 17
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 80, elroy2: 55, waves: WAVE_SCHEDULE_L6 }, // 18
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 80, elroy2: 55, waves: WAVE_SCHEDULE_L6 }, // 19
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 80, elroy2: 55, waves: WAVE_SCHEDULE_L6 }, // 20
    { pacman: 1.0, pacmanFrightened: 0.85, ghost: 0.95, ghostFrightened: 0.6, tunnel: 0.65, elroy1: 90, elroy2: 60, waves: WAVE_SCHEDULE_L6 }, // 21+
];
/** Cruise Elroy adds a flat speed bump on top of the level's ghost speed. */
const ELROY1_BUMP = 0.05;
const ELROY2_BUMP = 0.1;
/** Eating a dot costs a fixed fraction of Pac-Man's run speed (≈ -7%). */
const PAC_EAT_FACTOR = 0.93;
/** Level profile for a level number (clamped to the last band). */
export function getLevelProfile(level) {
    const idx = Math.max(0, Math.min(level - 1, LEVEL_PROFILES.length - 1));
    return LEVEL_PROFILES[idx];
}
/** Absolute px/frame speeds + Elroy thresholds derived from a level profile. */
export function levelSpeeds(level) {
    const p = getLevelProfile(level);
    return {
        pacmanNormal: pxPerFrame(p.pacman),
        pacmanEating: pxPerFrame(p.pacman * PAC_EAT_FACTOR),
        pacmanFrightened: pxPerFrame(p.pacmanFrightened),
        ghostNormal: pxPerFrame(p.ghost),
        ghostElroy1: pxPerFrame(p.ghost + ELROY1_BUMP),
        ghostElroy2: pxPerFrame(p.ghost + ELROY2_BUMP),
        ghostTunnel: pxPerFrame(p.tunnel),
        ghostFrightened: pxPerFrame(p.ghostFrightened),
        elroy1: p.elroy1,
        elroy2: p.elroy2,
    };
}
/** Frightened duration by level (index = level-1, clamped). Last ≈2s flash. */
export const FRIGHTENED_FRAMES_BY_LEVEL = [
    6 * SEC, 5 * SEC, 4 * SEC, 3 * SEC, 2 * SEC, 5 * SEC, 2 * SEC, 2 * SEC,
    1 * SEC, 5 * SEC, 2 * SEC, 1 * SEC, 1 * SEC, 3 * SEC, 1 * SEC, 1 * SEC,
];
export const FRIGHTENED_FLASH_FRAMES = 2 * SEC;
export const FRIGHTENED_FLASH_PERIOD = 14; // blink every ~14 frames
// ─── Scoring (spec E) ───────────────────────────────────────────────────────
export const SCORING = {
    dot: 10,
    energizer: 50,
    ghostCascade: [200, 400, 800, 1600],
    extraLifeAt: 10_000,
};
// ─── Fruit / Bonus (spec E) ─────────────────────────────────────────────────
export const FRUIT = {
    /** Spawns after this many dots eaten... */
    spawnAfterDots: [70, 170],
    /** ...and disappears after ~9.5 s. */
    lifetimeFrames: Math.round(9.5 * SEC),
    /** Point values by level (index = level-1, clamped). */
    pointsByLevel: [100, 300, 500, 700, 1000, 2000, 3000, 5000],
};
// ─── Misc Timings ───────────────────────────────────────────────────────────
export const READY_FRAMES = 3 * SEC;
export const LEVEL_CLEAR_FRAMES = 3 * SEC;
/** On/off period of the arcade maze flash during level clear. */
export const MAZE_FLASH_FRAMES = 20;
export const DEATH_ANIM_FRAMES = 4 * SEC;
export const POPUP_FRAMES = 60; // floating score popups last 1 s
export const PAUSE_AFTER_LEVEL_CLEAR_FRAMES = 1 * SEC;
export const GHOST_RELEASE_FRAMES = [0, 3 * SEC, 6 * SEC, 9 * SEC];
export const GHOST_ORDER = ['blinky', 'pinky', 'inky', 'clyde'];
