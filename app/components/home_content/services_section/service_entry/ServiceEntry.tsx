import type {TypeServiceEntry} from '@/SharedTypes'
import {CHESS_PIECE_ICONS, SEE_SERVICES_LINK} from '@/utils/constants'
import Link from 'next/link'
import classes from './ServiceEntry.module.css'

// Renders one service card that links to its block on the services page
export default function ServiceEntry({
    slug,
    numberLabel,
    title,
    description,
    chessPiece,
}: TypeServiceEntry) {
    const chessPieceIcon = chessPiece ? (
        <span className={classes.serviceEntryIcon}>
            {CHESS_PIECE_ICONS.get(chessPiece)}
        </span>
    ) : null

    return (
        <li className={classes.serviceEntry}>
            <Link
                className={classes.serviceEntryLink}
                href={`${SEE_SERVICES_LINK.link}#${slug}`}
            >
                <p className={classes.serviceEntryNumberLabel}>
                    {numberLabel}
                </p>
                <h3 className={classes.serviceEntryTitle}>{title}</h3>
                <p className={classes.serviceEntryDescription}>
                    {description}
                </p>
                {chessPieceIcon}
            </Link>
        </li>
    )
}
