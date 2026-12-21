'use client'
import sharedClasses from '@/app/sharedStyles.module.css'
import {PAGE_ERROR_MESSAGE, TRY_AGAIN_LABEL} from '@/app/utils/constants'
import {useEffect} from 'react'

// Shows a fallback when a page fails to load, below the site header
export default function ErrorPage({
    error,
    retry,
}: {
    error: Error & {digest?: string}
    retry: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <main className={sharedClasses.pageNarrowWrapper}>
            <p>{PAGE_ERROR_MESSAGE}</p>
            <button type='button' onClick={retry}>
                {TRY_AGAIN_LABEL}
            </button>
        </main>
    )
}
