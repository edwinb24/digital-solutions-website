import sharedClasses from '@/sharedStyles.module.css'
import {
    type CHESS_PIECE,
    CHESS_PIECE_ICONS,
    RETURN_TO_HOME_LINK,
} from '@/utils/constants'
import Link from 'next/link'
import type {ReactNode} from 'react'
import classes from './SharedPageHero.module.css'

// Renders the chessboard hero that opens every page except the home page
export default function SharedPageHero({
    title,
    eyebrow,
    meta,
    lead,
    chessPiece,
    backLink = RETURN_TO_HOME_LINK,
    children,
}: {
    title: string
    eyebrow?: string
    meta?: string
    lead?: ReactNode
    chessPiece?: CHESS_PIECE
    backLink?: {link: string; title: string}
    children?: ReactNode
}) {
    return (
        <section className={`${sharedClasses.heroBoard} ${classes.pageHero}`}>
            <div
                className={`${sharedClasses.pageWideWrapper} ${classes.pageHeroContent}`}
            >
                <div>
                    <Link
                        className={classes.pageHeroBackLink}
                        href={backLink.link}
                    >
                        {backLink.title}
                    </Link>
                    {eyebrow && (
                        <p className={classes.pageHeroEyebrow}>{eyebrow}</p>
                    )}
                    {meta && <p className={classes.pageHeroMeta}>{meta}</p>}
                    <h1 className={classes.pageHeroTitle}>{title}</h1>
                    {lead && <div className={classes.pageHeroLead}>{lead}</div>}
                    {children && (
                        <div className={classes.pageHeroActions}>
                            {children}
                        </div>
                    )}
                </div>
                {chessPiece && (
                    <div className={classes.pageHeroChessPiece}>
                        {CHESS_PIECE_ICONS.get(chessPiece)}
                    </div>
                )}
            </div>
        </section>
    )
}
