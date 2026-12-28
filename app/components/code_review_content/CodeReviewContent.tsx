import formClasses from '@/globalFormStyles.module.css'
import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {
    ABOUT_CODE_DOCTORS_LINK,
    CHESS_PIECE,
    REQUEST_CODE_REVIEW_LINK,
    START_CONVERSATION_LINK,
} from '@/utils/constants'
import {parseCmsHtml} from '@/utils/htmlHandler'
import Link from 'next/link'
import CodeReviewForm from './code_review_form/CodeReviewForm'
import classes from './CodeReviewContent.module.css'

// Renders the code review page with its CMS text above the request form
export default function CodeReviewContent({
    title,
    content,
}: {
    title: string
    content: string
}) {
    return (
        <main>
            <SharedPageHero
                chessPiece={CHESS_PIECE.knight}
                eyebrow='Code review'
                lead='We read your code, list the problems by risk, and send you a written report with a scope and a quote for the fixes.'
                title={title}
            >
                <Link
                    className={sharedClasses.primaryButton}
                    href={REQUEST_CODE_REVIEW_LINK.link}
                >
                    {REQUEST_CODE_REVIEW_LINK.title}
                </Link>
                <Link
                    className={sharedClasses.secondaryButton}
                    href={ABOUT_CODE_DOCTORS_LINK.link}
                >
                    {ABOUT_CODE_DOCTORS_LINK.title}
                </Link>
            </SharedPageHero>
            <div className={classes.reviewContent}>{parseCmsHtml(content)}</div>
            <section className={sharedClasses.pageSection}>
                <div
                    className={`${sharedClasses.pageWideWrapper} ${formClasses.formPageLayout}`}
                >
                    <div>
                        <h2 className={formClasses.formPageTitle}>
                            Request your review
                        </h2>
                        <p className={classes.reviewIntroduction}>
                            Tell us a little about the project. We reply by
                            email to agree on access and the next steps.
                        </p>
                        <div className={formClasses.formPageCard}>
                            <h3 className={formClasses.formPageCardTitle}>
                                Only a question?
                            </h3>
                            <p className={formClasses.formPageCardText}>
                                Use the general contact form instead.
                            </p>
                            <Link
                                className={sharedClasses.textLink}
                                href={START_CONVERSATION_LINK.link}
                            >
                                {START_CONVERSATION_LINK.title}{' '}
                                <span aria-hidden='true'>{'→'}</span>
                            </Link>
                        </div>
                    </div>
                    <CodeReviewForm />
                </div>
            </section>
        </main>
    )
}
