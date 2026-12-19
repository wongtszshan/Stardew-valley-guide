export const empty = '<p class="empty">没有匹配的结果，试试放宽筛选条件。</p>'

export function chips(labels, active) {
  return labels.map((label, i) =>
    `<button data-mode="${i}" aria-pressed="${i === active}" class="${i === active ? 'on' : ''}">${label}</button>`
  ).join('')
}

export function select(key, labels, current, title = labels[0]) {
  const options = labels.map((label, i) =>
    `<option value="${i}" ${current === i ? 'selected' : ''}>${label}</option>`
  ).join('')
  return `<select data-key="${key}" aria-label="${title}">${options}</select>`
}

export function wiki(name) {
  return `<a target="_blank" rel="noopener noreferrer" href="https://zh.stardewvalleywiki.com/${encodeURIComponent(name)}">${name} ↗</a>`
}
