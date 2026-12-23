const files = ['crops', 'fish', 'villagers', 'festivals', 'stories', 'workshop']

// Only fetch versioned handbook resources. Never send filter values.
export async function loadCatalog() {
  const entries = await Promise.all(files.map(async key => {
    const url = new URL(`../data/${key}.json`, import.meta.url)
    const response = await fetch(url, { cache: 'no-cache' })
    if (!response.ok) throw new Error(`${key}: ${response.status}`)
    return [key, await response.json()]
  }))
  return Object.fromEntries(entries)
}

