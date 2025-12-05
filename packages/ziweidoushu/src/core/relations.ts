export function sanfangIndices(index: number): number[] {
  return [index, (index + 4) % 12, (index + 8) % 12]
}

export function oppositeIndex(index: number): number {
  return (index + 6) % 12
}

export function jiaGongIndices(index: number): number[] {
  return [(index + 2) % 12, (index + 10) % 12]
}

export function relationOf(from: number, to: number): '同宫'|'三方'|'对宫'|'夹宫'|'其他' {
  if (from === to) return '同宫'
  if (sanfangIndices(from).includes(to)) return '三方'
  if (oppositeIndex(from) === to) return '对宫'
  if (jiaGongIndices(from).includes(to)) return '夹宫'
  return '其他'
}
