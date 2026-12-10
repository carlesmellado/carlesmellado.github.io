/**
 * Wall outline tracing for the baked maze layer.
 *
 * The wall-vs-open border is collected as unit edges running TILE_SIZE/2
 * inside wall tiles (the tile centerline), then chained into polylines.
 * Stroking those polylines blue at 6px with round joins/caps and cutting a
 * 2px black line on top yields the arcade double-line walls whose straight
 * segments sit at insets 2/6 from the wall edge, while every convex corner
 * closes as a concentric rounded bend and inside corners are bridged.
 */
import { GRID_COLS, GRID_ROWS, TILE_SIZE, TUNNEL_ROW } from '../constants/index.js';
import { TileType } from '../grid/tilemap.js';
/** Walls/OOB connect for border purposes; paths, doors and house do not. */
function isSolid(map, col, row) {
    const t = map.tileAt(col, row);
    return t === TileType.WALL || t === TileType.OUT_OF_BOUNDS;
}
const keyOf = (p) => `${p.x},${p.y}`;
/** Trace every wall outline of the map as chained centerline polylines. */
export function traceWallBorders(map) {
    const m = TILE_SIZE / 2;
    const adj = new Map();
    const addEdge = (a, b) => {
        if (a.x === b.x && a.y === b.y)
            return; // collapsed (cap handled by round cap)
        const bucket = adj.get(keyOf(a)) ?? [];
        if (bucket.some((e) => e.to.x === b.x && e.to.y === b.y))
            return; // coincident face pair
        bucket.push({ to: b, used: false });
        adj.set(keyOf(a), bucket);
        const rev = adj.get(keyOf(b)) ?? [];
        rev.push({ to: a, used: false });
        adj.set(keyOf(b), rev);
    };
    // Straight face centerlines, trimmed at the tile midline when the same
    // tile also exposes the perpendicular face (convex corner meets there).
    for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
            if (map.tileAt(col, row) !== TileType.WALL)
                continue;
            const x = col * TILE_SIZE;
            const y = row * TILE_SIZE;
            const up = !isSolid(map, col, row - 1);
            const down = !isSolid(map, col, row + 1);
            const left = !isSolid(map, col - 1, row);
            const right = !isSolid(map, col + 1, row);
            if (up) {
                addEdge({ x: left ? x + m : x, y: y + m }, { x: right ? x + TILE_SIZE - m : x + TILE_SIZE, y: y + m });
            }
            if (down) {
                addEdge({ x: left ? x + m : x, y: y + TILE_SIZE - m }, { x: right ? x + TILE_SIZE - m : x + TILE_SIZE, y: y + TILE_SIZE - m });
            }
            if (left) {
                addEdge({ x: x + m, y: up ? y + m : y }, { x: x + m, y: down ? y + TILE_SIZE - m : y + TILE_SIZE });
            }
            if (right) {
                addEdge({ x: x + TILE_SIZE - m, y: up ? y + m : y }, { x: x + TILE_SIZE - m, y: down ? y + TILE_SIZE - m : y + TILE_SIZE });
            }
        }
    }
    // Concave joins: at a grid vertex with exactly one open quadrant the two
    // offset centerlines stop m short of their intersection; bridge the two
    // m-long steps so the double line wraps the inside corner without a gap.
    // Each bridge is only added when its maze-side endpoint is a dangling
    // line end; when a centerline merely passes through (1-tile-thick border
    // walls) the line is already there and a bridge would fake a T-junction.
    const wallAt = (c, r) => map.tileAt(c, r) === TileType.WALL;
    const dangling = (p) => (adj.get(keyOf(p))?.length ?? 0) <= 1;
    for (let row = 0; row <= GRID_ROWS; row++) {
        for (let col = 0; col <= GRID_COLS; col++) {
            const gx = col * TILE_SIZE;
            const gy = row * TILE_SIZE;
            const ul = isSolid(map, col - 1, row - 1);
            const ur = isSolid(map, col, row - 1);
            const dl = isSolid(map, col - 1, row);
            const dr = isSolid(map, col, row);
            if ([ul, ur, dl, dr].filter((s) => !s).length !== 1)
                continue;
            if (!ul && ur && dl && dr) {
                if (wallAt(col, row - 1) && wallAt(col - 1, row)) {
                    addEdge({ x: gx + m, y: gy }, { x: gx + m, y: gy + m });
                    if (dangling({ x: gx, y: gy + m }))
                        addEdge({ x: gx + m, y: gy + m }, { x: gx, y: gy + m });
                }
            }
            else if (!ur && ul && dl && dr) {
                if (wallAt(col - 1, row - 1) && wallAt(col, row)) {
                    addEdge({ x: gx - m, y: gy }, { x: gx - m, y: gy + m });
                    if (dangling({ x: gx, y: gy + m }))
                        addEdge({ x: gx - m, y: gy + m }, { x: gx, y: gy + m });
                }
            }
            else if (!dl && ul && ur && dr) {
                if (wallAt(col - 1, row - 1) && wallAt(col, row)) {
                    if (dangling({ x: gx, y: gy - m }))
                        addEdge({ x: gx, y: gy - m }, { x: gx + m, y: gy - m });
                    addEdge({ x: gx + m, y: gy - m }, { x: gx + m, y: gy });
                }
            }
            else if (!dr && ul && ur && dl) {
                if (wallAt(col, row - 1) && wallAt(col - 1, row)) {
                    if (dangling({ x: gx, y: gy - m }))
                        addEdge({ x: gx, y: gy - m }, { x: gx - m, y: gy - m });
                    addEdge({ x: gx - m, y: gy - m }, { x: gx - m, y: gy });
                }
            }
        }
    }
    // Frame corners on the side margins: the outer border line runs flush to
    // the screen edge while the perpendicular side line stops m short of it,
    // so the corner was only patched by a dangling bridge whose carve nicked
    // the joint. Split the flush end at the corner inset instead, which lets
    // the border chain into the side line and close as one rounded 90° bend
    // like every other convex corner. The side warp mouths end flush too but
    // must stay that way (the corridor runs off-screen), hence the skip.
    const danglingEdge = (p) => {
        const list = adj.get(keyOf(p)) ?? [];
        return list.length === 1 ? list[0].to : null;
    };
    const dropEdge = (a, b) => {
        for (const [from, to] of [[a, b], [b, a]]) {
            const list = adj.get(keyOf(from));
            const i = list?.findIndex((e) => e.to.x === to.x && e.to.y === to.y) ?? -1;
            if (list && i >= 0)
                list.splice(i, 1);
        }
    };
    for (const [key, edges] of [...adj]) {
        if (edges.length !== 1)
            continue;
        const [ex, ey] = key.split(',').map(Number);
        const inward = ex === 0 ? m : ex === GRID_COLS * TILE_SIZE ? -m : 0;
        if (inward === 0)
            continue;
        const row = Math.floor(ey / TILE_SIZE);
        if (Math.abs(row - TUNNEL_ROW) <= 1)
            continue;
        const run = edges[0].to;
        if (run.y !== ey)
            continue;
        const corner = { x: ex + inward, y: ey };
        const side = danglingEdge(corner);
        if (!side || side.y === ey)
            continue;
        dropEdge({ x: ex, y: ey }, run);
        addEdge(corner, run);
    }
    // Walk unused edges into polylines; every vertex has degree <= 2 in this
    // maze (no diagonal wall touches), so the walk is deterministic.
    const outlines = [];
    for (const [k, edges] of adj) {
        for (const seed of edges) {
            if (seed.used)
                continue;
            const [sx, sy] = k.split(',').map(Number);
            const start = { x: sx, y: sy };
            const pts = [start];
            let cur = start;
            let closed = false;
            for (;;) {
                const list = adj.get(keyOf(cur)) ?? [];
                const next = list.find((e) => !e.used);
                if (!next)
                    break;
                next.used = true;
                const back = adj.get(keyOf(next.to))?.find((e) => !e.used && e.to.x === cur.x && e.to.y === cur.y);
                if (back)
                    back.used = true;
                cur = next.to;
                if (cur.x === start.x && cur.y === start.y) {
                    closed = true;
                    break;
                }
                pts.push(cur);
            }
            if (!closed) {
                // A seed only walks forward, which would cut a run in two wherever a
                // previous walk had already consumed the far half; extend backwards
                // so each outline is the whole continuous stroke it really is and no
                // round cap pokes into the neighbouring line's black centerline.
                const head = [];
                cur = start;
                for (;;) {
                    const list = adj.get(keyOf(cur)) ?? [];
                    const next = list.find((e) => !e.used);
                    if (!next)
                        break;
                    next.used = true;
                    const back = adj.get(keyOf(next.to))?.find((e) => !e.used && e.to.x === cur.x && e.to.y === cur.y);
                    if (back)
                        back.used = true;
                    cur = next.to;
                    head.push(cur);
                }
                pts.unshift(...head.reverse());
            }
            outlines.push({ pts, closed });
        }
    }
    return outlines;
}
