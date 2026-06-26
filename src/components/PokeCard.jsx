import { STATS, STAT_COLORS } from '../constants'
import styles from './PokeCard.module.css'

export default function PokeCard({ pokemon, isSelected, onClick, onDelete }) {
  const total = pokemon.ev.reduce((a, b) => a + b, 0)
  const badgeCls = total >= 510 ? 'badge-green' : total > 0 ? 'badge-purple' : 'badge-amber'

  return (
    <div className={`${styles.card} ${isSelected ? styles.selected : ''}`} onClick={onClick}>
      <button
        className={styles.deleteBtn}
        onClick={e => { e.stopPropagation(); onDelete() }}
        title="Remove"
        aria-label="Remove Pokémon"
      >×</button>

      <div className={styles.top}>
        <img
          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.dexId}.png`}
          alt={pokemon.name}
          className={styles.sprite}
          onError={e => { e.target.style.visibility = 'hidden' }}
        />
        <div className={styles.info}>
          <div className={styles.displayName}>{pokemon.nick || pokemon.name}</div>
          <div className={styles.meta}>
            Lv.{pokemon.level} {pokemon.nick ? pokemon.name : ''} · {pokemon.nature.split(' ')[0]}
          </div>
        </div>
      </div>

      <span className={`badge ${badgeCls}`} style={{ marginBottom: 8 }}>{total}/510 EVs</span>

      <div className={styles.bars}>
        {STATS.map((s, i) => (
          <div key={s} className={styles.barRow}>
            <span className={styles.barLabel}>{s}</span>
            <div className={styles.barBg}>
              <div
                className={styles.barFill}
                style={{
                  width: `${Math.round(pokemon.ev[i] / 252 * 100)}%`,
                  background: STAT_COLORS[i],
                }}
              />
            </div>
            <span className={styles.barVal}>{pokemon.ev[i]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
