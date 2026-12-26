import {normalizeDate} from '@/app/utils/dateHandler'

describe('normalizeDate', () => {
    it('formats a long US date with the time when the date is valid', () => {
        const formattedDate = normalizeDate('2026-12-18T10:10:00+00:00')

        expect(formattedDate).toBe('December 18, 2026 at 10:10 AM')
    })

    it('keeps the UTC day when the time is late', () => {
        const formattedDate = normalizeDate('2026-12-18T23:30:00+00:00')

        expect(formattedDate).toBe('December 18, 2026 at 11:30 PM')
    })

    it('returns TBD when the date is invalid or empty', () => {
        expect(normalizeDate('not a date')).toBe('TBD')
        expect(normalizeDate('')).toBe('TBD')
    })
})
