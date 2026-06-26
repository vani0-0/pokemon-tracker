import { useState } from 'react'
import PokemonSearch from './PokemonSearch'
import { NATURES } from '../constants'
import styles from './AddModal.module.css'

export default function AddModal({ onAdd, onClose }) {
  const [selected, setSelected] = useState(null)
  const [nick, setNick] = useState('')
  const [level, setLevel] = useState(50)
  const [nature, setNature] = useState(NATURES[0])

  function submit() {
    if (!selected) return
    onAdd({
      id: Date.now(),
      dexId: selected.id,
      name: selected.name,
      raw: selected.raw,
      nick: nick.trim(),
      level,
      nature,
      ev: [0, 0, 0, 0, 0, 0],
      iv: [31, 31, 31, 31, 31, 31],
    })
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`card ${styles.modal}`}>
        <div className={styles.header}>
          <span className={styles.title}>Add Pokémon</span>
          <button className="btn btn-ghost" onClick={onClose} style={{ fontSize: 20, padding: '2px 8px', lineHeight: 1 }}>×</button>
        </div>

        <div className={styles.field}>
          <label>Species</label>
          <PokemonSearch onSelect={p => { setSelected(p); }} />
        </div>

        {selected && (
          <div className={styles.preview}>
            <img
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${selected.id}.png`}
              alt={selected.name}
              className={styles.previewSprite}
              onError={e => { e.target.style.display = 'none' }}
            />
            <div>
              <div className={styles.previewName}>{selected.name}</div>
              <div className={styles.previewId}>#{String(selected.id).padStart(4, '0')}</div>
            </div>
          </div>
        )}

        <div className={styles.field}>
          <label>Nickname <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(optional)</span></label>
          <input
            type="text"
            value={nick}
            onChange={e => setNick(e.target.value)}
            placeholder={selected?.name ?? 'Nickname'}
            style={{ width: '100%' }}
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>Level</label>
            <input
              type="number"
              min={1} max={100}
              value={level}
              onChange={e => setLevel(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
              style={{ width: '100%' }}
            />
          </div>
          <div className={styles.field}>
            <label>Nature</label>
            <select value={nature} onChange={e => setNature(e.target.value)} style={{ width: '100%' }}>
              {NATURES.map(n => <option key={n}>{n}</option>)}
            </select>
          </div>
        </div>

        <div className={styles.actions}>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={!selected}>
            Add to party
          </button>
        </div>
      </div>
    </div>
  )
}
