import { describe, expect, it } from 'vitest'
import { getNextOrderStatuses, parsePriceCents } from '../services/merchantCatalog'

describe('merchant catalog validation and order progression', () => {
  it('converts valid prices to integer cents and rejects invalid values', () => {
    expect(parsePriceCents('12.49')).toBe(1249)
    expect(parsePriceCents('0')).toBe(0)
    expect(parsePriceCents('')).toBeNull()
    expect(parsePriceCents('-1')).toBeNull()
    expect(parsePriceCents('1.239')).toBeNull()
    expect(parsePriceCents('21474836.48')).toBeNull()
    expect(parsePriceCents('abc')).toBeNull()
  })

  it('exposes only the next allowed order states and none after completion', () => {
    expect(getNextOrderStatuses('pending')).toEqual(['confirmed', 'cancelled'])
    expect(getNextOrderStatuses('ready')).toEqual(['in_delivery'])
    expect(getNextOrderStatuses('delivered')).toEqual([])
    expect(getNextOrderStatuses('cancelled')).toEqual([])
  })

})
