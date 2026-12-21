'use client'
import sharedClasses from '@/app/sharedStyles.module.css'
import {PAGE_ERROR_MESSAGE, TRY_AGAIN_LABEL} from '@/app/utils/constants'
import {useEffect} from 'react'

// Shows a fallback when a page fails to load, below the site header
export default function ErrorPage({
    error,
    reset,
}: {
    error: Error & {digest?: string}
    reset: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <main className={sharedClasses.pageNarrowWrapper}>
            <p>{PAGE_ERROR_MESSAGE}</p>
            <button type='button' onClick={reset}>
                {TRY_AGAIN_LABEL}
            </button>
        </main>
    )
}
