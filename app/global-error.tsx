'use client'
import {GLOBAL_ERROR_TITLE, PAGE_ERROR_MESSAGE} from '@/app/utils/constants'
import {useEffect} from 'react'

// Replaces the whole layout with an error page when the root layout fails
export default function GlobalError({
    error,
}: {
    error: Error & {digest?: string}
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <html lang='en'>
            <body
                style={{
                    backgroundColor: '#202023',
                    color: '#eeeeee',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    padding: '120px 20px',
                    textAlign: 'center',
                }}
            >
                <h1>{GLOBAL_ERROR_TITLE}</h1>
                <p>{PAGE_ERROR_MESSAGE}</p>
            </body>
        </html>
    )
}
