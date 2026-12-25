import {formatPostDate} from '@/app/utils/dateHandler'

describe('formatPostDate', () => {
    it('formats a short US date when WordPress sends a date and time', () => {
        const formattedDate = formatPostDate('2026-12-18T10:10:00')

        expect(formattedDate).toBe('Dec 18, 2026')
    })

    it('keeps the WordPress day when a time with no zone is late', () => {
        const formattedDate = formatPostDate('2026-12-18T23:30:00')

        expect(formattedDate).toBe('Dec 18, 2026')
    })

    it('uses the UTC day when the date has a time zone', () => {
        const formattedDate = formatPostDate('2026-12-04T23:30:00+00:00')

        expect(formattedDate).toBe('Dec 4, 2026')
    })

    it('formats the day when the value has no time', () => {
        const formattedDate = formatPostDate('2026-12-18')

        expect(formattedDate).toBe('Dec 18, 2026')
    })

    it('returns an empty string when the date is invalid', () => {
        const formattedDate = formatPostDate('not a date')

        expect(formattedDate).toBe('')
    })

    it('returns an empty string when the date is empty or missing', () => {
        expect(formatPostDate('')).toBe('')
        expect(formatPostDate(null)).toBe('')
        expect(formatPostDate(undefined)).toBe('')
    })
})
