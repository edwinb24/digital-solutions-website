import {timingSafeEqual} from 'node:crypto'
import {revalidateTag} from 'next/cache'

import {
    HOME_PAGE_CACHE_TAG,
    REVALIDATION_SECRET_HEADER,
} from '@/app/utils/constants'
import {REVALIDATION_SECRET} from '@/app/utils/privateConstants'

// Tells whether the received secret equals the configured one in constant time
const isSecretValid = (receivedSecret: string | null): boolean => {
    if (!REVALIDATION_SECRET || !receivedSecret) return false

    const expectedBytes = Buffer.from(REVALIDATION_SECRET)
    const receivedBytes = Buffer.from(receivedSecret)

    if (expectedBytes.length !== receivedBytes.length) return false

    return timingSafeEqual(expectedBytes, receivedBytes)
}

// Marks the cached home page content as stale when the CMS sends its webhook
export async function POST(request: Request) {
    try {
        if (!isSecretValid(request.headers.get(REVALIDATION_SECRET_HEADER))) {
            return new Response(null, {status: 401})
        }

        revalidateTag(HOME_PAGE_CACHE_TAG, {expire: 0})

        return Response.json({revalidated: true, now: Date.now()})
    } catch (e) {
        console.error(e)

        return new Response(null, {status: 500})
    }
}
