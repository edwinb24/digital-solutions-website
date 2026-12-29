import sharedClasses from '@/sharedStyles.module.css'
import type {TypeServiceDetailsEntry} from '@/SharedTypes'
import {
    CHESS_PIECE_ICONS,
    CODE_DOCTORS_SLUG,
    START_CODE_REVIEW_LINK,
} from '@/utils/constants'
import {parseCmsHtml} from '@/utils/htmlHandler'
import Link from 'next/link'
import classes from './ServiceDetailsEntry.module.css'

// Renders one service with its details, reachable by its slug in the URL
export default function ServiceDetailsEntry({
    slug,
    numberLabel,
    title,
    description,
    details,
    chessPiece,
}: TypeServiceDetailsEntry) {
    const codeReviewLink =
        slug === CODE_DOCTORS_SLUG ? (
            <p className={classes.serviceDetailsEntryLink}>
                <Link
                    className={sharedClasses.textLink}
                    href={START_CODE_REVIEW_LINK.link}
                >
                    {START_CODE_REVIEW_LINK.title}{' '}
                    <span aria-hidden='true'>{'→'}</span>
                </Link>
            </p>
        ) : null

    return (
        <article className={classes.serviceDetailsEntry} id={slug}>
            <div>
                <p className={classes.serviceDetailsEntryNumberLabel}>
                    {numberLabel}
                </p>
                {chessPiece && (
                    <span className={classes.serviceDetailsEntryIcon}>
                        {CHESS_PIECE_ICONS.get(chessPiece)}
                    </span>
                )}
            </div>
            <div>
                <h2 className={classes.serviceDetailsEntryTitle}>{title}</h2>
                <p className={classes.serviceDetailsEntryDescription}>
                    {description}
                </p>
                <div className={classes.serviceDetailsEntryText}>
                    {parseCmsHtml(details)}
                </div>
                {codeReviewLink}
            </div>
        </article>
    )
}
