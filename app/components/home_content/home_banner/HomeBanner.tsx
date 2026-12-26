import sharedClasses from '@/sharedStyles.module.css'
import type {TypeHomeBanner} from '@/SharedTypes'
import {BOOK_CODE_REVIEW_LINK} from '@/utils/constants'
import Link from 'next/link'
import ChessBoard from './chess_board/ChessBoard'
import classes from './HomeBanner.module.css'

// Renders the chessboard banner with the headline and the main call to action
export default function HomeBanner({homeBanner}: {homeBanner: TypeHomeBanner}) {
    return (
        <section className={classes.homeBanner}>
            <ChessBoard />
            <div className={classes.homeBannerBackdrop}></div>
            <div className={classes.homeBannerContent}>
                <p className={classes.homeBannerEyebrow}>
                    {homeBanner.eyebrow}
                </p>
                <h1 className={classes.homeBannerHeadline}>
                    {homeBanner.headline}
                </h1>
                <p className={classes.homeBannerParagraph}>
                    {homeBanner.paragraph}
                </p>
                <Link
                    className={sharedClasses.primaryButton}
                    href={BOOK_CODE_REVIEW_LINK.link}
                >
                    {BOOK_CODE_REVIEW_LINK.title}
                </Link>
            </div>
        </section>
    )
}
