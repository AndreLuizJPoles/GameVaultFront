import { describe, expect, it } from 'vitest'
import {
  getLibraryStatusLabel,
  LIBRARY_STATUS_LABELS,
  LIBRARY_STATUS_VALUES,
} from './library-status'

describe('library-status', () => {
  it('maps every status to a pt-BR label', () => {
    for (const status of LIBRARY_STATUS_VALUES) {
      expect(LIBRARY_STATUS_LABELS[status].length).toBeGreaterThan(0)
      expect(getLibraryStatusLabel(status)).toBe(LIBRARY_STATUS_LABELS[status])
    }
  })

  it('keeps completed_100 label explicit', () => {
    expect(getLibraryStatusLabel('completed_100')).toBe('100% completo')
  })
})
