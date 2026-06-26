import { useState, useRef } from 'react'
import { parseGen4Save } from '../utils/gen4Parser'
import styles from './SaveUpload.module.css'

export default function SaveUpload({ onImport, onClose }) {
  const [status, setStatus] = useState('idle') // idle | parsing | error | success
  const [error, setError] = useState('')
  const [count, setCount] = useState(0)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  async function handleFile(file) {
    if (!file) return
    setStatus('parsing')
    setError('')

    try {
      const buffer = await file.arrayBuffer()
      const pokemon = parseGen4Save(buffer)
      setCount(pokemon.length)
      setStatus('success')
      // Give PokeAPI name lookup a moment before handing off
      onImport(pokemon)
    } catch (err) {
      setStatus('error')
      setError(err.message)
    }
  }

  function onFileChange(e) {
    handleFile(e.target.files[0])
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`card ${styles.modal}`}>
        <div className={styles.header}>
          <span className={styles.title}>Import from save file</span>
          <button className="btn btn-ghost" onClick={onClose} style={{ fontSize: 20, padding: '2px 8px', lineHeight: 1 }}>×</button>
        </div>

        <p className={styles.intro}>
          Upload your HeartGold / SoulSilver <strong>.sav</strong> file and your party Pokémon will be imported automatically — EVs, IVs, level, and nature included.
        </p>

        <div className={styles.howto}>
          <div className={styles.howtoTitle}>How to get your .sav file</div>
          <ul className={styles.howtoList}>
            <li><strong>DeSmuME:</strong> File → Export Backup Memory → save as .sav</li>
            <li><strong>melonDS:</strong> Your save is already a .sav file next to the ROM</li>
            <li><strong>Cartridge backup:</strong> Use GodMode9 or a DS cart reader to dump</li>
          </ul>
        </div>

        {status === 'idle' || status === 'error' ? (
          <div
            className={`${styles.dropzone} ${dragging ? styles.dragging : ''}`}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".sav,.dsv,.0,.1,.nds"
              style={{ display: 'none' }}
              onChange={onFileChange}
            />
            <div className={styles.dropIcon}>📁</div>
            <div className={styles.dropMain}>Drop your .sav file here</div>
            <div className={styles.dropSub}>or click to browse — must be 512 KB</div>
          </div>
        ) : null}

        {status === 'parsing' && (
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <span>Decrypting Pokémon data…</span>
          </div>
        )}

        {status === 'success' && (
          <div className={`${styles.stateBox} ${styles.successBox}`}>
            <span style={{ fontSize: 22 }}>✅</span>
            <span>Found <strong>{count}</strong> Pokémon in your party!</span>
          </div>
        )}

        {status === 'error' && (
          <div className={`${styles.stateBox} ${styles.errorBox}`}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <span style={{ whiteSpace: 'pre-line', fontSize: 13 }}>{error}</span>
          </div>
        )}

        <div className={styles.footer}>
          <p className={styles.note}>
            Your save file is processed entirely in your browser — nothing is uploaded anywhere.
          </p>
          {status === 'success' && (
            <button className="btn btn-primary" onClick={onClose}>Done</button>
          )}
        </div>
      </div>
    </div>
  )
}
