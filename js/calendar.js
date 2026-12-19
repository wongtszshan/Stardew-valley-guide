export const seasons = '春夏秋冬'
export const year = t => Math.floor(t / 112) + 1
export const season = t => seasons[Math.floor(t / 28) % 4]
export const day = t => t % 28 + 1
export const week = t => '一二三四五六日'[t % 7]
export const stamp = t => `${season(t)} ${day(t)} 日`
export const dateIndex = (y, s, d) => (y - 1) * 112 + s * 28 + d - 1

export function untilBirthday(person, t) {
  const y = Math.max(person.fromYear, year(t))
  const birthday = dateIndex(y, seasons.indexOf(person.season), person.day)
  return birthday - t + (birthday < t ? 112 : 0)
}
