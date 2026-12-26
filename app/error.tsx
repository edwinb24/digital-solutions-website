'use client'
import sharedClasses from '@/sharedStyles.module.css'
import {useEffect} from 'react'
import classes from './error.module.css'

// Shows a failed-to-load page below the site header when a page fails
export default function ErrorPage({error}: {error: Error & {digest?: string}}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <main
            className={`${sharedClasses.pageNarrowWrapper} ${classes.errorPage}`}
        >
            <h1 className={classes.errorPageTitle}>
                This page could not load.
            </h1>
            <p>Please come back in a few minutes.</p>
        </main>
    )
}
