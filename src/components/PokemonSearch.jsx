import { useState, useEffect, useRef } from 'react'
import { usePokedex } from '../hooks/usePokedex'
import styles from './PokemonSearch.module.css'

export default function PokemonSearch({ onSelect }) {
  const { list, loading } = usePokedex()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [activeIdx, setActiveIdx] = useState(-1)
  const dropdownRef = useRef(null)

  useEffect(() => {
    if (!query.trim()) { setResults([]); return }
    const q = query.toLowerCase()
    const filtered = list
      .filter(p => p.name.toLowerCase().startsWith(q) || p.name.toLowerCase().includes(q))
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(q)
        const bStarts = b.name.toLowerCase().startsWith(q)
        if (aStarts && !bStarts) return -1
        if (!aStarts && bStarts) return 1
        return a.id - b.id
      })
      .slice(0, 10)
    setResults(filtered)
    setActiveIdx(-1)
  }, [query, list])

  function pick(pokemon) {
    onSelect(pokemon)
    setQuery('')
    setResults([])
  }

  function onKeyDown(e) {
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx(i => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault()
      pick(results[activeIdx])
    } else if (e.key === 'Escape') {
      setResults([])
    }
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setResults([])
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={styles.wrap} ref={dropdownRef}>
      <input
        type="text"
        value={query}
        placeholder={loading ? 'Loading Pokédex…' : 'Search Pokémon name…'}
        disabled={loading}
        autoComplete="off"
        style={{ width: '100%' }}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
      />
      {results.length > 0 && (
        <div className={styles.dropdown}>
          {results.map((p, i) => (
            <div
              key={p.id}
              className={`${styles.item} ${i === activeIdx ? styles.active : ''}`}
              onMouseDown={() => pick(p)}
              onMouseEnter={() => setActiveIdx(i)}
            >
              <img
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`}
                alt=""
                className={styles.sprite}
                onError={e => { e.target.style.visibility = 'hidden' }}
              />
              <span className={styles.name}>{p.name}</span>
              <span className={styles.id}>#{String(p.id).padStart(4, '0')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
