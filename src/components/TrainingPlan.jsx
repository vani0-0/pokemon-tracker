import { useState } from 'react'
import { STATS, STAT_COLORS, EV_SPREADS } from '../constants'
import styles from './TrainingPlan.module.css'

// ── HeartGold/SoulSilver training data ───────────────────────────────────────
// Each entry: which stat it trains, EV yield per battle, location, and notes.
const HG_TRAINERS = {
  HP: [
    { mon: 'Wooper',    yield: 1, loc: 'Union Cave B1F (surf) · Ruins of Alph area',        tip: 'Very common, easy to chain' },
    { mon: 'Quagsire',  yield: 2, loc: 'Union Cave B1F (surf) · Route 32 (rare)',            tip: '2 EVs each — faster than Wooper' },
    { mon: 'Slowpoke',  yield: 1, loc: 'Slowpoke Well · Route 31 (surf)',                    tip: 'Available very early' },
  ],
  Atk: [
    { mon: 'Geodude',   yield: 1, loc: 'Rock Tunnel · Mt. Mortar · Dark Cave',               tip: 'Very abundant' },
    { mon: 'Graveler',  yield: 2, loc: 'Rock Tunnel (rare) · Mt. Mortar',                    tip: '2 EVs, watch out for Explosion' },
    { mon: 'Machop',    yield: 1, loc: 'Mt. Mortar',                                         tip: 'Guaranteed Atk EV' },
    { mon: 'Mankey',    yield: 1, loc: 'Route 42 (morning/day)',                              tip: 'Fast to find on the route' },
  ],
  Def: [
    { mon: 'Geodude',   yield: 1, loc: 'Rock Tunnel · Mt. Mortar · Dark Cave',               tip: 'Also trains Atk — slot matters' },
    { mon: 'Onix',      yield: 1, loc: 'Rock Tunnel · Violet City Gym',                      tip: 'Pure Def EV' },
    { mon: 'Kakuna',    yield: 1, loc: 'Ilex Forest · National Park',                        tip: 'Easiest early option' },
    { mon: 'Metapod',   yield: 1, loc: 'Ilex Forest',                                        tip: 'Same as Kakuna' },
  ],
  SpA: [
    { mon: 'Gastly',    yield: 1, loc: 'Sprout Tower · Burned Tower · Bell Tower',           tip: 'Abundant at night, common otherwise' },
    { mon: 'Haunter',   yield: 2, loc: 'Burned Tower · Bell Tower · Route 36 (night)',       tip: '2 EVs — best SpA farmer' },
    { mon: 'Slowpoke',  yield: 1, loc: 'Slowpoke Well',                                      tip: 'Also gives HP in some calcs — check!' },
  ],
  SpD: [
    { mon: 'Tentacool', yield: 1, loc: 'Surfing Routes 40 / 41 · Olivine City south',        tip: 'Very common on water routes' },
    { mon: 'Tentacruel',yield: 2, loc: 'Surfing Routes 40 / 41 (rarer)',                     tip: '2 EVs each — fast with Repel trick' },
    { mon: 'Psyduck',   yield: 1, loc: 'Route 35 (surf) · Mt. Mortar (surf)',                tip: 'Also available early' },
  ],
  Spe: [
    { mon: 'Rattata',   yield: 1, loc: 'Routes 29 / 30 / 31 / 33 / 46',                     tip: 'Most common Pokémon on early routes' },
    { mon: 'Raticate',  yield: 2, loc: 'Routes 22 / 26 / 27 (post-game)',                    tip: '2 EVs but only post-game' },
    { mon: 'Poliwag',   yield: 1, loc: 'Routes 22 / 28 (surf) · Mt. Silver area',            tip: 'Good Speed farmer via surfing' },
    { mon: 'Magikarp',  yield: 1, loc: 'Any fishing spot with Old / Good Rod',               tip: 'Available everywhere — easy to chain' },
  ],
}

// EV yields with item boosts (Pokérus doubles everything)
function calcBattles(evNeeded, monYield, items) {
  let evPerBattle = monYield
  if (items.powerItem) evPerBattle += 4
  if (items.machoBrace) evPerBattle *= 2
  if (items.pokerus) evPerBattle *= 2
  if (evPerBattle === 0) return Infinity
  return Math.ceil(evNeeded / evPerBattle)
}

function vitaminSavings(evNeeded) {
  // Vitamins give 10 EVs each, up to 100 per stat
  return Math.min(evNeeded, 100)
}

export default function TrainingPlan({ pokemon }) {
  const [powerItem,   setPowerItem]   = useState(false)
  const [machoBrace,  setMachoBrace]  = useState(false)
  const [pokerus,     setPokerus]     = useState(false)
  const [vitamins,    setVitamins]    = useState(false)
  const [targetSpread, setTargetSpread] = useState(null)

  if (!pokemon) {
    return (
      <div className={styles.empty}>
        Select a Pokémon in the tracker to see a training plan.
      </div>
    )
  }

  // Build the EV "gap" between current EVs and target
  const target = targetSpread ? EV_SPREADS[targetSpread] : null
  const items  = { powerItem, machoBrace, pokerus }

  // Which stats still need EVs?
  const needs = STATS.map((s, i) => {
    const current = pokemon.ev[i]
    const goal    = target ? target[i] : 252
    const raw     = Math.max(0, goal - current)
    const afterVit = vitamins ? Math.max(0, raw - vitaminSavings(raw)) : raw
    return { stat: s, current, goal: target ? goal : null, needed: raw, afterVitamins: afterVit }
  }).filter(n => n.needed > 0)

  const totalRemaining = needs.reduce((a, n) => a + n.needed, 0)
  const totalEVs = pokemon.ev.reduce((a, b) => a + b, 0)

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <div className={styles.title}>Training plan</div>
          <div className={styles.sub}>
            {totalEVs}/510 EVs trained
            {totalRemaining > 0 && ` · ${totalRemaining} remaining${target ? ' to reach goal' : ''}`}
          </div>
        </div>
      </div>

      {/* Target spread picker */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>Target spread</div>
        <div className={styles.spreadRow}>
          {Object.keys(EV_SPREADS).map(k => (
            <button
              key={k}
              className={`btn ${targetSpread === k ? 'btn-primary' : ''}`}
              style={{ fontSize: 11, padding: '4px 10px' }}
              onClick={() => setTargetSpread(k === targetSpread ? null : k)}
            >
              {k}
            </button>
          ))}
        </div>
        {target && (
          <div className={styles.spreadVals}>
            {STATS.map((s, i) => target[i] > 0 && (
              <span key={s} className="badge badge-purple" style={{ marginRight: 4 }}>
                {target[i]} {s}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Item toggles */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>Items you have</div>
        <div className={styles.itemRow}>
          {[
            { key: 'powerItem',  val: powerItem,  set: setPowerItem,  label: '⚡ Power item', tip: '+4 EVs per battle to target stat' },
            { key: 'machoBrace', val: machoBrace, set: setMachoBrace, label: '💪 Macho Brace', tip: '×2 all EVs per battle' },
            { key: 'pokerus',    val: pokerus,    set: setPokerus,    label: '🦠 Pokérus',     tip: '×2 all EVs (stacks with items)' },
            { key: 'vitamins',   val: vitamins,   set: setVitamins,   label: '💊 Vitamins',    tip: 'Use up to 100 EVs per stat first' },
          ].map(item => (
            <button
              key={item.key}
              className={`btn ${item.val ? 'btn-primary' : ''}`}
              style={{ fontSize: 12, padding: '5px 10px' }}
              onClick={() => item.set(v => !v)}
              title={item.tip}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Per-stat training suggestions */}
      {needs.length === 0 ? (
        <div className={styles.done}>
          <span style={{ fontSize: 24 }}>🎉</span>
          <span>
            {target
              ? `Already at the "${targetSpread}" spread!`
              : 'All 510 EVs are fully trained!'}
          </span>
        </div>
      ) : (
        <div className={styles.planList}>
          {needs.map((n, ni) => {
            const statIdx = STATS.indexOf(n.stat)
            const color   = STAT_COLORS[statIdx]
            const trainers = HG_TRAINERS[n.stat] || []
            const best     = trainers[0]
            const battles  = best ? calcBattles(n.afterVitamins, best.yield, items) : '?'
            const evPerBattle = best
              ? (() => {
                  let e = best.yield
                  if (powerItem)  e += 4
                  if (machoBrace) e *= 2
                  if (pokerus)    e *= 2
                  return e
                })()
              : '?'

            return (
              <div key={n.stat} className={styles.statBlock}>
                <div className={styles.statHeader}>
                  <div className={styles.statPill} style={{ background: color }}>
                    {n.stat}
                  </div>
                  <div className={styles.statProgress}>
                    <div className={styles.statBarBg}>
                      <div
                        className={styles.statBarFill}
                        style={{
                          width: `${Math.round(n.current / (n.goal ?? 252) * 100)}%`,
                          background: color
                        }}
                      />
                    </div>
                    <span className={styles.statNum}>
                      {n.current} / {n.goal ?? 252}
                    </span>
                  </div>
                  <span className={styles.needed}>{n.needed} needed</span>
                </div>

                {/* Vitamin suggestion */}
                {vitamins && n.needed > 0 && (
                  <div className={styles.vitaminRow}>
                    <span className="badge badge-amber">Step 1</span>
                    <span className={styles.vitaminText}>
                      Use <strong>{Math.ceil(Math.min(n.needed, 100) / 10)}</strong> {vitaminName(n.stat)} (saves ~{vitaminSavings(n.needed)} battles)
                    </span>
                  </div>
                )}

                {/* Battle suggestions */}
                <div className={styles.battleLabel}>
                  {vitamins && n.afterVitamins > 0 ? 'Step 2 — ' : ''}
                  Battle <strong>~{battles}</strong> {battles === 1 ? 'time' : 'times'}
                  {best && ` · ${evPerBattle} EV${evPerBattle !== 1 ? 's' : ''} per battle`}
                </div>

                <div className={styles.monList}>
                  {trainers.map(t => (
                    <div key={t.mon} className={styles.monRow}>
                      <div className={styles.monName}>{t.mon}</div>
                      <span className="badge badge-purple" style={{ marginRight: 6 }}>
                        +{t.yield} {n.stat}
                      </span>
                      <div className={styles.monLoc}>{t.loc}</div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function vitaminName(stat) {
  return {
    HP: 'HP Up', Atk: 'Protein', Def: 'Iron',
    SpA: 'Calcium', SpD: 'Zinc', Spe: 'Carbos'
  }[stat] ?? 'Vitamin'
}
