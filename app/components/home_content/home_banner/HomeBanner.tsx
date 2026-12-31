import SharedChessScene from '@/shared_components/chess_scene/SharedChessScene'
import sharedClasses from '@/sharedStyles.module.css'
import type {TypeHomeBanner} from '@/SharedTypes'
import {BOOK_CODE_REVIEW_LINK, CHESS_BOARD_SCENE} from '@/utils/constants'
import Link from 'next/link'
import classes from './HomeBanner.module.css'

// Renders the chessboard banner with the headline and the main call to action
export default function HomeBanner({homeBanner}: {homeBanner: TypeHomeBanner}) {
    return (
        <section className={classes.homeBanner}>
            <SharedChessScene scene={CHESS_BOARD_SCENE} />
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
