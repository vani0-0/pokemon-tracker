import { useState } from 'react'
import { STATS, STAT_COLORS, EV_SPREADS, NATURES } from '../constants'
import TrainingPlan from './TrainingPlan'
import styles from './Tracker.module.css'

function StatRow({ label, value, max, color, onChange, extra }) {
  return (
    <div className={styles.statRow}>
      <span className={styles.statLabel}>{label}</span>
      <div className={styles.barBg}>
        <div className={styles.barFill} style={{ width: `${Math.round(value / max * 100)}%`, background: color }} />
      </div>
      <input
        type="number"
        min={0}
        max={max}
        value={value}
        onChange={e => onChange(Math.max(0, Math.min(max, parseInt(e.target.value) || 0)))}
        className={styles.statInput}
      />
      {extra && <span className={styles.statExtra}>{extra}</span>}
    </div>
  )
}

export default function Tracker({ pokemon, onChange }) {
  const [innerTab, setInnerTab] = useState('evs') // evs | ivs | plan
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({})

  if (!pokemon) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>👈</div>
        <p>Select a Pokémon from your party to edit its EVs and IVs</p>
      </div>
    )
  }

  const total = pokemon.ev.reduce((a, b) => a + b, 0)
  const totalPct = Math.round(total / 510 * 100)

  function setEV(i, v) {
    const ev = [...pokemon.ev]
    const others = ev.reduce((a, b, j) => j === i ? a : a + b, 0)
    ev[i] = Math.min(v, 510 - others)
    onChange({ ...pokemon, ev })
  }

  function setIV(i, v) {
    const iv = [...pokemon.iv]; iv[i] = v
    onChange({ ...pokemon, iv })
  }

  const ivLabel = v => v === 31 ? 'perfect' : v >= 25 ? 'great' : v >= 15 ? 'decent' : 'poor'
  const ivBadge = v => v === 31 ? 'badge-green' : v >= 25 ? 'badge-purple' : v >= 15 ? 'badge-amber' : 'badge-red'

  return (
    <div className={styles.wrap}>
      {/* Hero */}
      <div className={styles.hero}>
        <img
          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.dexId}.png`}
          alt={pokemon.name}
          className={styles.heroSprite}
          onError={e => { e.target.style.display = 'none' }}
        />
        <div style={{ flex: 1 }}>
          <h2 className={styles.heroName}>
            {pokemon.nick || pokemon.name}
            {pokemon.nick && <span className={styles.heroSub}> ({pokemon.name})</span>}
          </h2>
          <p className={styles.heroMeta}>Lv.{pokemon.level} · {pokemon.nature}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <span className={`badge ${total >= 510 ? 'badge-green' : total > 400 ? 'badge-amber' : 'badge-purple'}`}>
            {total}/510 EVs
          </span>
          <button
            className="btn"
            style={{ fontSize: 11, padding: '3px 8px' }}
            onClick={() => { setDraft({ nick: pokemon.nick, level: pokemon.level, nature: pokemon.nature }); setEditing(true) }}
          >
            ✏️ Edit details
          </button>
        </div>
      </div>

      {/* Inline detail editor */}
      {editing && (
        <div className="card" style={{ marginBottom: 12 }}>
          <h3 className={styles.sectionTitle} style={{ marginBottom: 12 }}>Edit Pokémon details</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: 'var(--text2)', flex: '1 1 100px' }}>
              Nickname
              <input
                className={styles.statInput}
                style={{ width: '100%', textAlign: 'left' }}
                placeholder={pokemon.name}
                value={draft.nick}
                onChange={e => setDraft(d => ({ ...d, nick: e.target.value }))}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: 'var(--text2)', flex: '0 0 80px' }}>
              Level
              <input
                type="number" min={1} max={100}
                className={styles.statInput}
                style={{ width: '100%', textAlign: 'left' }}
                value={draft.level}
                onChange={e => setDraft(d => ({ ...d, level: Math.max(1, Math.min(100, parseInt(e.target.value) || 1)) }))}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: 'var(--text2)', flex: '1 1 180px' }}>
              Nature
              <select
                style={{ padding: '4px 6px', fontSize: 12, borderRadius: 'var(--r)', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', fontFamily: 'inherit' }}
                value={draft.nature}
                onChange={e => setDraft(d => ({ ...d, nature: e.target.value }))}
              >
                {NATURES.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => { onChange({ ...pokemon, ...draft }); setEditing(false) }}>Save</button>
            <button className="btn" style={{ fontSize: 12 }} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Inner tabs */}
      <div className={styles.innerTabs}>
        {[
          { id: 'evs',  label: 'EVs' },
          { id: 'ivs',  label: 'IVs' },
          { id: 'plan', label: '📋 Training plan' },
        ].map(t => (
          <button
            key={t.id}
            className={`${styles.innerTab} ${innerTab === t.id ? styles.innerTabActive : ''}`}
            onClick={() => setInnerTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── EV editor ── */}
      {innerTab === 'evs' && (
        <div className="card">
          <div className={styles.sectionHeader}>
            <div>
              <h3 className={styles.sectionTitle}>Effort Values</h3>
              <p className={styles.sectionSub}>4 EVs = +1 stat point at Lv.100 · max 252 per stat</p>
            </div>
          </div>

          {/* Total bar */}
          <div className={styles.totalBar}>
            <div
              className={styles.totalFill}
              style={{ width: totalPct + '%', background: total >= 510 ? 'var(--green)' : 'var(--purple)' }}
            />
          </div>

          {/* Quick spreads */}
          <div className={styles.spreads}>
            {Object.entries(EV_SPREADS).map(([label, evs]) => (
              <button key={label} className="btn" style={{ fontSize: 11, padding: '4px 10px' }}
                onClick={() => onChange({ ...pokemon, ev: [...evs] })}>
                {label}
              </button>
            ))}
            <button className="btn btn-danger" style={{ fontSize: 11, padding: '4px 10px' }}
              onClick={() => onChange({ ...pokemon, ev: [0,0,0,0,0,0] })}>
              Clear
            </button>
          </div>

          {STATS.map((s, i) => (
            <StatRow
              key={s}
              label={s}
              value={pokemon.ev[i]}
              max={252}
              color={STAT_COLORS[i]}
              onChange={v => setEV(i, v)}
              extra={`+${Math.floor(pokemon.ev[i] / 4)} pts`}
            />
          ))}
        </div>
      )}

      {/* ── IV editor ── */}
      {innerTab === 'ivs' && (
        <div className="card">
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Individual Values</h3>
            <p className={styles.sectionSub}>0–31 · set at birth/capture · cannot be changed in HeartGold</p>
          </div>
          <div style={{ marginTop: 12 }}>
            {STATS.map((s, i) => (
              <div key={s} className={styles.ivRow}>
                <span className={styles.statLabel}>{s}</span>
                <div className={styles.barBg}>
                  <div className={styles.barFill} style={{ width: `${Math.round(pokemon.iv[i] / 31 * 100)}%`, background: STAT_COLORS[i] }} />
                </div>
                <input
                  type="number" min={0} max={31} value={pokemon.iv[i]}
                  onChange={e => setIV(i, Math.max(0, Math.min(31, parseInt(e.target.value) || 0)))}
                  className={styles.statInput}
                />
                <span className={`badge ${ivBadge(pokemon.iv[i])}`} style={{ width: 52, justifyContent: 'center' }}>
                  {ivLabel(pokemon.iv[i])}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Training plan ── */}
      {innerTab === 'plan' && (
        <TrainingPlan pokemon={pokemon} />
      )}
    </div>
  )
}
