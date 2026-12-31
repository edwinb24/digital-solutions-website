import SharedChessScene from '@/shared_components/chess_scene/SharedChessScene'
import sharedClasses from '@/sharedStyles.module.css'
import type {TypeChessScene} from '@/SharedTypes'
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
    chessScene,
    backLink = RETURN_TO_HOME_LINK,
    details,
    isDark = Boolean(chessScene),
    children,
}: {
    title: string
    eyebrow?: string
    meta?: string
    lead?: ReactNode
    chessPiece?: CHESS_PIECE
    chessScene?: TypeChessScene
    backLink?: {link: string; title: string}
    details?: ReactNode
    isDark?: boolean
    children?: ReactNode
}) {
    const backgroundClass = isDark
        ? classes.pageHeroDark
        : sharedClasses.heroBoard
    const columnsClass = chessScene
        ? classes.pageHeroContentWithScene
        : details && !chessPiece
            ? classes.pageHeroContentWithDetails
            : ''

    return (
        <section className={`${backgroundClass} ${classes.pageHero}`}>
            <div
                className={`${sharedClasses.pageWideWrapper} ${classes.pageHeroContent} ${columnsClass}`}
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
                {chessScene && (
                    <div className={classes.pageHeroScene}>
                        <div className={classes.pageHeroScenePiece}>
                            <SharedChessScene scene={chessScene} />
                        </div>
                    </div>
                )}
                {details && (
                    <div className={classes.pageHeroDetails}>{details}</div>
                )}
            </div>
        </section>
    )
}
