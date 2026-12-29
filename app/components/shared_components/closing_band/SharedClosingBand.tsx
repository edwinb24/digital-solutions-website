import sharedClasses from '@/sharedStyles.module.css'
import {BOOK_CODE_REVIEW_LINK, START_CONVERSATION_LINK} from '@/utils/constants'
import Link from 'next/link'
import classes from './SharedClosingBand.module.css'

// Renders the band that closes a page with links to both contact routes
export default function SharedClosingBand() {
    return (
        <section className={classes.closingBand}>
            <div
                className={`${sharedClasses.pageWideWrapper} ${classes.closingBandContent}`}
            >
                <div>
                    <h2 className={classes.closingBandTitle}>Your move.</h2>
                    <p className={classes.closingBandText}>
                        Tell us where your project stands. We will reply with a
                        suggested next step.
                    </p>
                </div>
                <div className={classes.closingBandLinks}>
                    <Link
                        className={sharedClasses.primaryButton}
                        href={START_CONVERSATION_LINK.link}
                    >
                        {START_CONVERSATION_LINK.title}
                    </Link>
                    <Link
                        className={sharedClasses.secondaryButton}
                        href={BOOK_CODE_REVIEW_LINK.link}
                    >
                        {BOOK_CODE_REVIEW_LINK.title}
                    </Link>
                </div>
            </div>
        </section>
    )
}
