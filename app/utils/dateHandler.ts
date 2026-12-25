import {POST_DATE_FORMAT} from '@/app/utils/constants'

// Formats a WordPress post date as a short US date, such as Dec 18, 2026
export const formatPostDate = (
    dateString: string | null | undefined,
): string => {
    const postDate = new Date(dateString || '')
    if (Number.isNaN(postDate.getTime())) return ''

    return new Intl.DateTimeFormat('en-US', POST_DATE_FORMAT).format(postDate)
}
