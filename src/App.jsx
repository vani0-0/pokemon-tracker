import { useState } from 'react'
import PokeCard from './components/PokeCard'
import Tracker from './components/Tracker'
import Guide from './components/Guide'
import AddModal from './components/AddModal'
import SaveUpload from './components/SaveUpload'
import { usePersist } from './hooks/usePersist'
import styles from './App.module.css'

const TABS = [
  { id: 'party',   label: 'My Party' },
  { id: 'tracker', label: 'EV / IV Tracker' },
  { id: 'guide',   label: 'Training Guide' },
]

// Fetch name + raw slug from PokeAPI for a numeric dexId
async function fetchPokeInfo(dexId) {
  try {
    const cached = localStorage.getItem(`poke_info_${dexId}`)
    if (cached) return JSON.parse(cached)
    const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${dexId}`)
    const d = await r.json()
    const name = d.name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    const info = { name, raw: d.name }
    localStorage.setItem(`poke_info_${dexId}`, JSON.stringify(info))
    return info
  } catch {
    return { name: `#${dexId}`, raw: `${dexId}` }
  }
}

export default function App() {
  const [tab, setTab] = useState('party')
  const [party, setParty] = usePersist('poke_party_v2', [])
  const [selectedId, setSelectedId] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [showSave, setShowSave] = useState(false)
  const [importing, setImporting] = useState(false)

  const selected = party.find(p => p.id === selectedId) ?? null

  function addPokemon(p) {
    setParty(prev => [...prev, p])
    setSelectedId(p.id)
  }

  function updatePokemon(updated) {
    setParty(prev => prev.map(p => p.id === updated.id ? updated : p))
  }

  function deletePokemon(id) {
    if (!confirm('Remove this Pokémon from your party?')) return
    setParty(prev => prev.filter(p => p.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  function selectAndTrack(id) {
    setSelectedId(id)
    setTab('tracker')
  }

  // Called by SaveUpload with raw parsed data from gen4Parser
  async function handleSaveImport(rawPokemon) {
    setImporting(true)
    const newParty = []
    for (const raw of rawPokemon) {
      const info = await fetchPokeInfo(raw.dexId)
      newParty.push({
        id: Date.now() + Math.random(),
        dexId: raw.dexId,
        name:  info.name,
        raw:   info.raw,
        nick:  '',
        level: raw.level,
        nature: raw.nature,
        ev: raw.ev,
        iv: raw.iv,
      })
    }
    setParty(prev => [...prev, ...newParty])
    if (newParty.length > 0) {
      setSelectedId(newParty[0].id)
      setTab('tracker')
    }
    setImporting(false)
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Pokémon EV/IV Tracker</h1>
          <p className={styles.subtitle}>HeartGold · SoulSilver · Gen 3–9 compatible</p>
        </div>
      </header>

      <nav className={styles.tabs}>
        {TABS.map(t => (
          <button
            key={t.id}
            className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className={styles.main}>
        {/* PARTY TAB */}
        {tab === 'party' && (
          <div>
            <div className={styles.pageHeader}>
              <div>
                <h2 className={styles.pageTitle}>My Party</h2>
                <p className={styles.pageDesc}>Click a card to jump to the EV/IV tracker and training plan</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn" onClick={() => setShowSave(true)}>
                  💾 Import save
                </button>
                <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
                  + Add Pokémon
                </button>
              </div>
            </div>

            {importing && (
              <div style={{ padding: '12px 16px', background: 'var(--purple-lt)', borderRadius: 'var(--r)', marginBottom: 12, fontSize: 13, color: 'var(--purple)' }}>
                Looking up Pokémon names from Pokédex…
              </div>
            )}

            {party.length === 0 ? (
              <div className={styles.emptyParty}>
                <div className={styles.emptyIcon}>🎮</div>
                <p>Your party is empty.</p>
                <p style={{ fontSize: 13, marginTop: 4 }}>Import your HeartGold save file, or add Pokémon manually.</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'center' }}>
                  <button className="btn" onClick={() => setShowSave(true)}>💾 Import save file</button>
                  <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add manually</button>
                </div>
              </div>
            ) : (
              <div className={styles.partyGrid}>
                {party.map(p => (
                  <PokeCard
                    key={p.id}
                    pokemon={p}
                    isSelected={selectedId === p.id}
                    onClick={() => selectAndTrack(p.id)}
                    onDelete={() => deletePokemon(p.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TRACKER TAB */}
        {tab === 'tracker' && (
          <div className={styles.trackerLayout}>
            {party.length > 0 && (
              <aside className={styles.sidebar}>
                <div className={styles.sidebarLabel}>PARTY</div>
                {party.map(p => (
                  <div
                    key={p.id}
                    className={`${styles.sideItem} ${selectedId === p.id ? styles.sideItemActive : ''}`}
                    onClick={() => setSelectedId(p.id)}
                  >
                    <img
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.dexId}.png`}
                      alt=""
                      className={styles.sideSprite}
                      onError={e => { e.target.style.visibility = 'hidden' }}
                    />
                    <div>
                      <div className={styles.sideName}>{p.nick || p.name}</div>
                      <div className={styles.sideMeta}>Lv.{p.level}</div>
                    </div>
                  </div>
                ))}
              </aside>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <Tracker pokemon={selected} onChange={updatePokemon} />
            </div>
          </div>
        )}

        {/* GUIDE TAB */}
        {tab === 'guide' && <Guide />}
      </main>

      {showAdd  && <AddModal  onAdd={addPokemon}       onClose={() => setShowAdd(false)} />}
      {showSave && <SaveUpload onImport={handleSaveImport} onClose={() => setShowSave(false)} />}
    </div>
  )
}
