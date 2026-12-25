import {
    DATE_TIME_SEPARATOR,
    DATE_TIME_ZONE_PATTERN,
    POST_DATE_FORMAT,
    UTC_TIME_ZONE_SUFFIX,
} from '@/app/utils/constants'

// Reads a WordPress date and time with no time zone as a UTC time
const toUtcDateString = (dateString: string): string =>
    dateString.includes(DATE_TIME_SEPARATOR) &&
    !DATE_TIME_ZONE_PATTERN.test(dateString)
        ? `${dateString}${UTC_TIME_ZONE_SUFFIX}`
        : dateString

// Formats a WordPress post date as a short US date, such as Dec 18, 2026
export const formatPostDate = (
    dateString: string | null | undefined,
): string => {
    const postDate = new Date(toUtcDateString(dateString || ''))
    if (Number.isNaN(postDate.getTime())) return ''

    return new Intl.DateTimeFormat('en-US', POST_DATE_FORMAT).format(postDate)
}
