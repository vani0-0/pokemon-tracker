import { HG_EV_SPOTS, SPEED_ITEMS, RECOMMENDED_SPREADS, TIPS } from '../constants'
import styles from './Guide.module.css'

export default function Guide() {
  return (
    <div className={styles.wrap}>

      <div className={`card ${styles.intro}`}>
        <h2 className={styles.sectionTitle}>What are EVs and IVs?</h2>
        <div className={styles.twoCol}>
          <div className={styles.explainBlock}>
            <div className={styles.explainHeading}>EVs — Effort Values</div>
            <p>Bonus stats your Pokémon earns by defeating specific Pokémon. Every <strong>4 EVs = +1 stat point</strong> at Lv.100. You have <strong>510 total EVs</strong> to distribute across 6 stats, with a max of <strong>252 per stat</strong>. A fully maxed stat gives +63 points.</p>
          </div>
          <div className={styles.explainBlock}>
            <div className={styles.explainHeading}>IVs — Individual Values</div>
            <p>Hidden genetic stats randomly assigned at birth or capture. They range <strong>0–31 per stat</strong> — a 31 is "perfect". You <strong>cannot change IVs</strong> in HeartGold. Breeding is the only way to get good IVs consistently.</p>
          </div>
        </div>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>EV training spots — HeartGold / SoulSilver</h2>
        <div className={styles.spotGrid}>
          {HG_EV_SPOTS.map(s => (
            <div key={s.stat} className="card" style={{ padding: '10px 14px' }}>
              <div className={styles.spotHeader}>
                <span className={`badge ${s.badge}`}>{s.stat}</span>
                <span className={styles.spotMon}>{s.mon}</span>
              </div>
              <p className={styles.spotDesc}>{s.loc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Speed up EV training</h2>
        <div className={styles.itemGrid}>
          {SPEED_ITEMS.map(item => (
            <div key={item.title} className="card" style={{ padding: '10px 14px' }}>
              <div className={styles.itemTitle}>{item.icon} {item.title}</div>
              <p className={styles.itemDesc}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Recommended EV spreads</h2>
        <div className={styles.spreadGrid}>
          {RECOMMENDED_SPREADS.map(s => (
            <div key={s.name} className="card" style={{ padding: '10px 14px' }}>
              <div className={styles.spreadName}>{s.name}</div>
              <div className={styles.spreadWho}>{s.who}</div>
              <div className={styles.spreadVals}>{s.vals}</div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Tips for beginners</h2>
        <div className="card">
          {TIPS.map((tip, i) => (
            <div key={i} className={styles.tip}>
              <span className={styles.tipNum}>{i + 1}</span>
              <span dangerouslySetInnerHTML={{ __html: tip }} />
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
