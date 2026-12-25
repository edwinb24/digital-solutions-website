import {formatPostDate} from '@/app/utils/dateHandler'

describe('formatPostDate', () => {
    it('formats a WordPress date as a short US date', () => {
        const formattedDate = formatPostDate('2026-12-18T10:10:00')

        expect(formattedDate).toBe('Dec 18, 2026')
    })

    it('keeps the UTC calendar day when the time is late in the day', () => {
        const formattedDate = formatPostDate('2026-12-04T23:30:00+00:00')

        expect(formattedDate).toBe('Dec 4, 2026')
    })

    it('returns an empty string when the date is invalid', () => {
        expect(formatPostDate('not a date')).toBe('')
    })

    it('returns an empty string when the date is empty or missing', () => {
        expect(formatPostDate('')).toBe('')
        expect(formatPostDate(null)).toBe('')
        expect(formatPostDate(undefined)).toBe('')
    })
})
