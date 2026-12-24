'use client'
import sharedClasses from '@/app/sharedStyles.module.css'
import {PAGE_ERROR_MESSAGE, PAGE_ERROR_TITLE} from '@/app/utils/constants'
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
            <h1 className={classes.errorPageTitle}>{PAGE_ERROR_TITLE}</h1>
            <p>{PAGE_ERROR_MESSAGE}</p>
        </main>
    )
}
