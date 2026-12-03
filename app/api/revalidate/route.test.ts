/** @jest-environment node */
import {timingSafeEqual} from 'node:crypto'
import {revalidateTag} from 'next/cache'

import {
    HOME_PAGE_CACHE_TAG,
    REVALIDATION_SECRET_HEADER,
} from '@/app/utils/constants'

import {POST} from './route'

let mockSecret = ''

jest.mock('next/cache', () => ({revalidateTag: jest.fn()}))

jest.mock('node:crypto', () => {
    const actualCrypto = jest.requireActual('node:crypto')

    return {
        ...actualCrypto,
        timingSafeEqual: jest.fn(actualCrypto.timingSafeEqual),
    }
})

jest.mock('@/app/utils/privateConstants', () => ({
    get REVALIDATION_SECRET() {
        return mockSecret
    },
}))

const CONFIGURED_SECRET = 'correct-horse-battery'

// Builds a POST request to the route with the given headers and optional body
const buildRequest = (
    headers: Record<string, string> = {},
    body?: string,
): Request =>
    new Request('http://localhost/api/revalidate', {
        body,
        headers,
        method: 'POST',
    })

// Builds a POST request that carries the secret header with the given value
const buildRequestWithSecret = (secret: string): Request =>
    buildRequest({[REVALIDATION_SECRET_HEADER]: secret})

describe('POST /api/revalidate', () => {
    beforeEach(() => {
        mockSecret = CONFIGURED_SECRET
        jest.clearAllMocks()
    })

    describe('when the request is rejected', () => {
        it('returns 401 for an empty secret with a header', async () => {
            mockSecret = ''

            const response = await POST(buildRequestWithSecret('anything'))

            expect(response.status).toBe(401)
            expect(await response.text()).toBe('')
            expect(revalidateTag).not.toHaveBeenCalled()
        })

        it('returns 401 for an empty secret without a header', async () => {
            mockSecret = ''

            const response = await POST(buildRequest())

            expect(response.status).toBe(401)
            expect(await response.text()).toBe('')
            expect(revalidateTag).not.toHaveBeenCalled()
        })

        it('returns 401 when the header is missing', async () => {
            const response = await POST(buildRequest())

            expect(response.status).toBe(401)
            expect(revalidateTag).not.toHaveBeenCalled()
        })

        it('returns 401 when the header is an empty string', async () => {
            const response = await POST(buildRequestWithSecret(''))

            expect(response.status).toBe(401)
            expect(revalidateTag).not.toHaveBeenCalled()
        })

        it('returns 401 when the value is wrong at same length', async () => {
            const wrongSecret = 'x'.repeat(CONFIGURED_SECRET.length)

            const response = await POST(buildRequestWithSecret(wrongSecret))

            expect(response.status).toBe(401)
            expect(revalidateTag).not.toHaveBeenCalled()
        })

        it.each([
            ['shorter', CONFIGURED_SECRET.slice(0, -3)],
            ['longer', `${CONFIGURED_SECRET}-extra`],
            ['a prefix of the secret', CONFIGURED_SECRET.slice(0, 7)],
        ])(
            'returns 401 without throwing when the header is %s',
            async (_: string, receivedSecret: string) => {
                const response = await POST(
                    buildRequestWithSecret(receivedSecret),
                )

                expect(response.status).toBe(401)
                expect(revalidateTag).not.toHaveBeenCalled()
            },
        )

        it('returns 401 for a header with other byte length', async () => {
            mockSecret = 'abcd'

            const response = await POST(buildRequestWithSecret('abcé'))

            expect(response.status).toBe(401)
            expect(revalidateTag).not.toHaveBeenCalled()
        })
    })

    describe('when the secret matches', () => {
        it('returns 200 and expires the home page tag', async () => {
            const timeBeforeRequest = Date.now()

            const response = await POST(
                buildRequestWithSecret(CONFIGURED_SECRET),
            )
            const responseBody = await response.json()

            expect(response.status).toBe(200)
            expect(responseBody.revalidated).toBe(true)
            expect(typeof responseBody.now).toBe('number')
            expect(responseBody.now).toBeGreaterThanOrEqual(timeBeforeRequest)
            expect(revalidateTag).toHaveBeenCalledTimes(1)
            expect(revalidateTag).toHaveBeenCalledWith(HOME_PAGE_CACHE_TAG, {
                expire: 0,
            })
            expect(HOME_PAGE_CACHE_TAG).toBe('home-page')
        })

        it('returns 200 and ignores the body and other headers', async () => {
            const request = buildRequest(
                {
                    [REVALIDATION_SECRET_HEADER]: CONFIGURED_SECRET,
                    'content-type': 'application/json',
                    'x-other-header': 'other-value',
                },
                JSON.stringify({post: 12, secret: 'not-the-secret'}),
            )

            const response = await POST(request)

            expect(response.status).toBe(200)
            expect(revalidateTag).toHaveBeenCalledTimes(1)
        })
    })

    describe('when revalidation fails', () => {
        it('returns 500, logs the error and hides its text', async () => {
            const revalidationError = new Error('cache store exploded')
            const consoleErrorSpy = jest
                .spyOn(console, 'error')
                .mockImplementation(() => undefined)
            ;(revalidateTag as jest.Mock).mockImplementationOnce(() => {
                throw revalidationError
            })

            const response = await POST(
                buildRequestWithSecret(CONFIGURED_SECRET),
            )
            const responseText = await response.text()

            expect(response.status).toBe(500)
            expect(responseText).toBe('')
            expect(responseText).not.toContain('cache store exploded')
            expect(consoleErrorSpy).toHaveBeenCalledWith(revalidationError)
            consoleErrorSpy.mockRestore()
        })
    })

    describe('constant-time comparison', () => {
        it('compares two same-length buffers when lengths match', async () => {
            await POST(
                buildRequestWithSecret('x'.repeat(CONFIGURED_SECRET.length)),
            )

            expect(timingSafeEqual).toHaveBeenCalledTimes(1)
            const [expectedBytes, receivedBytes] = (
                timingSafeEqual as jest.Mock
            ).mock.calls[0]
            expect(Buffer.isBuffer(expectedBytes)).toBe(true)
            expect(Buffer.isBuffer(receivedBytes)).toBe(true)
            expect(expectedBytes.length).toBe(receivedBytes.length)
        })

        it('does not compare when the lengths differ', async () => {
            await POST(buildRequestWithSecret(`${CONFIGURED_SECRET}-extra`))

            expect(timingSafeEqual).not.toHaveBeenCalled()
        })

        it('does not compare when the header is missing', async () => {
            await POST(buildRequest())

            expect(timingSafeEqual).not.toHaveBeenCalled()
        })
    })
})
