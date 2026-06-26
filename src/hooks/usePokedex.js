import { useState, useEffect } from 'react'

const CACHE_KEY = 'pokeapi_list_v2'

export function usePokedex() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      setList(JSON.parse(cached))
      setLoading(false)
      return
    }

    fetch('https://pokeapi.co/api/v2/pokemon?limit=1025&offset=0')
      .then(r => r.json())
      .then(data => {
        const parsed = data.results.map(p => {
          const id = parseInt(p.url.split('/').filter(Boolean).pop())
          const name = p.name
            .split('-')
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ')
          return { id, name, raw: p.name }
        }).sort((a, b) => a.id - b.id)

        localStorage.setItem(CACHE_KEY, JSON.stringify(parsed))
        setList(parsed)
        setLoading(false)
      })
      .catch(err => {
        setError(err)
        setLoading(false)
      })
  }, [])

  return { list, loading, error }
}
