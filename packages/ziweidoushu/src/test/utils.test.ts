import { expect, test } from 'vitest'
import { yuegan } from '../utils'

test('yuegan', () => {
  expect(yuegan(2024, 5)).toBe('庚午月')
  expect(yuegan(2024, 1)).toBe('丙寅月')
  expect(yuegan(2024, 2)).toBe('丁卯月')
})
