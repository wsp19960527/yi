import { TIAN_GAN, DI_ZI } from './contants'
/**
 * 计算年干
 * @param year 年
 * @returns 年干
 */
export function niangan(year: number) {
  let index = (year - 4) % 10
  if (index < 0) {
    return TIAN_GAN[index + 10]
  }
  return TIAN_GAN[index]
}
/**
 * 依据五虎遁 计算月干
 * @param year 年
 * @param month 月
 * @returns 月干
 */
export function yuegan(year: number, month: number) {
  const yearStem = niangan(year)
  const yearStemIndex = TIAN_GAN.findIndex((g) => g === yearStem)
  let baseStem: string
  switch (yearStemIndex % 5) {
    case 0:
      baseStem = '丙'
      break
    case 1:
      baseStem = '戊'
      break
    case 2:
      baseStem = '庚'
      break
    case 3:
      baseStem = '壬'
      break
    default:
      baseStem = '甲'
  }
  const baseIndex = TIAN_GAN.indexOf(baseStem)
  const monthStem = TIAN_GAN[(baseIndex + (month - 1)) % 10]
  return `${monthStem}${DI_ZI[month - 1]}月`
}
