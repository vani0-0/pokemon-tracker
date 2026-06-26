/**
 * Gen 4 (HeartGold / SoulSilver / Diamond / Pearl / Platinum) save file parser.
 *
 * Critical note on JavaScript:
 *   seed * 0x41C64E6D can exceed 2^53 when seed > ~8M (which happens after
 *   the first PRNG step). Plain JS number multiplication silently loses bits,
 *   producing wrong XOR keys, so every checksum fails.
 *   Fix: use BigInt for the multiplication.
 */

// ── helpers ──────────────────────────────────────────────────────────────────

const u8  = (d, i) => d[i]
const u16 = (d, i) => d[i] | (d[i + 1] << 8)
const u32 = (d, i) => ((d[i] | (d[i+1]<<8) | (d[i+2]<<16) | (d[i+3]<<24)) >>> 0)

// Gen 4 linear-congruential PRNG — BigInt required to avoid float overflow
const MULT = 0x41C64E6Dn
const ADD  = 0x6073n
const MASK = 0xFFFFFFFFn

function nextSeed(seed) {
  return Number(BigInt(seed) * MULT + ADD & MASK)
}

// ── block shuffle table ───────────────────────────────────────────────────────
// 24 permutations of 4 blocks (A=0 B=1 C=2 D=3).
// BLOCK_ORDERS[n][shuffledPos] = original block index at that shuffled position.
const BLOCK_ORDERS = [
  [0,1,2,3],[0,1,3,2],[0,2,1,3],[0,2,3,1],[0,3,1,2],[0,3,2,1],
  [1,0,2,3],[1,0,3,2],[1,2,0,3],[1,2,3,0],[1,3,0,2],[1,3,2,0],
  [2,0,1,3],[2,0,3,1],[2,1,0,3],[2,1,3,0],[2,3,0,1],[2,3,1,0],
  [3,0,1,2],[3,0,2,1],[3,1,0,2],[3,1,2,0],[3,2,0,1],[3,2,1,0],
]

// ── nature names (PID % 25) ──────────────────────────────────────────────────
const NATURE_NAMES = [
  'Hardy (neutral)',     'Lonely (+Atk/−Def)',  'Brave (+Atk/−Spe)',
  'Adamant (+Atk/−SpA)','Naughty (+Atk/−SpD)', 'Bold (+Def/−Atk)',
  'Docile (neutral)',    'Relaxed (+Def/−Spe)', 'Impish (+Def/−SpA)',
  'Lax (+Def/−SpD)',     'Timid (+Spe/−Atk)',   'Hasty (+Spe/−Def)',
  'Serious (neutral)',   'Jolly (+Spe/−SpA)',   'Naive (+Spe/−SpD)',
  'Modest (+SpA/−Atk)', 'Mild (+SpA/−Def)',    'Quiet (+SpA/−Spe)',
  'Rash (+SpA/−SpD)',    'Calm (+SpD/−Atk)',    'Gentle (+SpD/−Def)',
  'Sassy (+SpD/−Spe)',   'Careful (+SpD/−SpA)', 'Quirky (neutral)',
  'Bashful (neutral)',
]

// ── single Pokémon decryptor ──────────────────────────────────────────────────
const POKEMON_SIZE = 236

function parsePokemon(data, offset) {
  if (offset + POKEMON_SIZE > data.length) return null

  const raw = data.slice(offset, offset + POKEMON_SIZE)
  const pid      = u32(raw, 0)
  const checksum = u16(raw, 6)

  // Decrypt the 128-byte block region (bytes 8–135) using PRNG seeded by checksum
  const dec = new Uint8Array(raw)
  let seed = checksum
  for (let i = 8; i < 136; i += 2) {
    seed = nextSeed(seed)
    const xor = (seed >>> 16) & 0xFFFF
    dec[i]     ^= (xor & 0xFF)
    dec[i + 1] ^= (xor >>> 8)
  }

  // Validate: sum all 16-bit words of the decrypted blocks, must equal stored checksum
  let sum = 0
  for (let i = 8; i < 136; i += 2) {
    sum = (sum + u16(dec, i)) & 0xFFFF
  }
  if (sum !== checksum) return null

  // Unshuffle the 4 × 32-byte blocks back into canonical ABCD order
  const blockIdx = ((pid >>> 13) & 0x1F) % 24
  const order    = BLOCK_ORDERS[blockIdx]
  const blocks   = new Uint8Array(128)

  for (let shuffledPos = 0; shuffledPos < 4; shuffledPos++) {
    const origBlock = order[shuffledPos]
    for (let b = 0; b < 32; b++) {
      blocks[origBlock * 32 + b] = dec[8 + shuffledPos * 32 + b]
    }
  }

  // Block A (offset 0): species at bytes 0–1
  const speciesId = u16(blocks, 0)
  if (speciesId === 0 || speciesId > 1025) return null

  // Block C (offset 64): EVs — order is HP Atk Def SPE SpA SpD in file
  const evHP  = u8(blocks, 64)
  const evAtk = u8(blocks, 65)
  const evDef = u8(blocks, 66)
  const evSpe = u8(blocks, 67)
  const evSpA = u8(blocks, 68)
  const evSpD = u8(blocks, 69)

  // Block D (offset 96): IVs packed at bytes 4–7
  // Bit layout: HP[0-4] Atk[5-9] Def[10-14] Spe[15-19] SpA[20-24] SpD[25-29]
  const ivPacked = u32(blocks, 100)
  const ivHP  = (ivPacked)       & 0x1F
  const ivAtk = (ivPacked >>> 5)  & 0x1F
  const ivDef = (ivPacked >>> 10) & 0x1F
  const ivSpe = (ivPacked >>> 15) & 0x1F
  const ivSpA = (ivPacked >>> 20) & 0x1F
  const ivSpD = (ivPacked >>> 25) & 0x1F

  // Battle stats start at byte 136:  status(4) unknown(1) level(1) ...
  // 0x8D (141) = level
  const level = Math.max(1, Math.min(100, u8(dec, 141)))

  return {
    dexId:  speciesId,
    level,
    nature: NATURE_NAMES[pid % 25] ?? 'Hardy (neutral)',
    // Our STATS order: HP Atk Def SpA SpD Spe
    ev: [evHP, evAtk, evDef, evSpA, evSpD, evSpe],
    iv: [ivHP, ivAtk, ivDef, ivSpA, ivSpD, ivSpe],
  }
}

// ── party finder ─────────────────────────────────────────────────────────────

// Known (party_count_offset, party_data_offset) pairs relative to block start.
// HGSS: 0x94/0x98 — DPPt uses the same layout.
const KNOWN_OFFSETS = [
  { co: 0x94, po: 0x98 },
  { co: 0x98, po: 0x9C },
  { co: 0x88, po: 0x8C },
]

function tryKnownOffsets(data, blockStart) {
  for (const { co, po } of KNOWN_OFFSETS) {
    const count = u32(data, blockStart + co) & 0xFF // only lower byte needed
    if (count < 1 || count > 6) continue

    const party = []
    for (let slot = 0; slot < count; slot++) {
      const pk = parsePokemon(data, blockStart + po + slot * POKEMON_SIZE)
      if (pk) party.push(pk)
    }
    if (party.length > 0 && party.length >= Math.ceil(count / 2)) return party
  }
  return null
}

/**
 * Scan the first `scanBytes` of the block for any run of valid Pokémon.
 * Steps every 4 bytes and looks for a valid party-count byte followed by
 * that many consecutive valid Pokémon.
 */
function scanBlock(data, blockStart, scanBytes) {
  const limit = Math.min(blockStart + scanBytes, data.length - POKEMON_SIZE)

  for (let off = blockStart; off < limit; off += 4) {
    const count = data[off]
    if (count < 1 || count > 6) continue
    if (off + 4 + count * POKEMON_SIZE > data.length) continue

    const party = []
    let allValid = true
    for (let slot = 0; slot < count; slot++) {
      const pk = parsePokemon(data, off + 4 + slot * POKEMON_SIZE)
      if (!pk) { allValid = false; break }
      party.push(pk)
    }
    // Require ALL declared slots to be valid (strict match)
    if (allValid && party.length === count) return party
  }
  return null
}

// ── public API ───────────────────────────────────────────────────────────────

export function parseGen4Save(arrayBuffer) {
  if (arrayBuffer.byteLength < 0x80000) {
    throw new Error(
      `File is too small (${(arrayBuffer.byteLength / 1024).toFixed(0)} KB). ` +
      `Expected a 512 KB HeartGold / SoulSilver .sav file.`
    )
  }

  const data = new Uint8Array(arrayBuffer)

  // Try both save copies (0x00000 and 0x40000)
  for (const blockStart of [0x00000, 0x40000]) {
    // 1. Try known fixed offsets first (fast)
    const fixed = tryKnownOffsets(data, blockStart)
    if (fixed) return fixed

    // 2. Fall back to scanning the first 32 KB of the block
    const scanned = scanBlock(data, blockStart, 0x8000)
    if (scanned) return scanned
  }

  throw new Error(
    'Could not find valid Pokémon data in this file.\n\n' +
    'Make sure you are uploading a HeartGold / SoulSilver .sav file ' +
    '(exactly 512 KB). Files from DeSmuME "Export Backup Memory", ' +
    'melonDS, or a cartridge backup should work.\n\n' +
    'Tip: you can also add Pokémon manually with the "+ Add Pokémon" button.'
  )
}
