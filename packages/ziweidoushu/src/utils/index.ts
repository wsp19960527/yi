import { TIAN_GAN, DI_ZI } from './contants'
/**
 * 计算年干
 * @param year 年
 * @returns 年干
 */
export function niangan(year: number) {
  let index = (year - 3) % 10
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
  let tiangan = niangan(year)
  let index = TIAN_GAN.findIndex((g) => g === tiangan)
  let result = ''
  switch (index % 5) {
    case 0:
      result = '丙'
      break
    case 1:
      result = '戊'
      break
    case 2:
      result = '庚'
      break
    case 3:
      result = '壬'
      break
    case 4:
      result = '甲'
      break
  }
  console.log('index:', index, result)
  return `${result}${DI_ZI[month - 1]}月`
}


yuegan(2024, 5)
