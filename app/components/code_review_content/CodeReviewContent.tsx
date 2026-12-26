import formClasses from '@/globalFormStyles.module.css'
import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {
    ABOUT_CODE_DOCTORS_LINK,
    CHESS_PIECE,
    REQUEST_CODE_REVIEW_LINK,
    START_CONVERSATION_LINK,
} from '@/utils/constants'
import CheckMarkIcon from '@/utils/icons/checkMarkIcon'
import CodeBracketsIcon from '@/utils/icons/codeBracketsIcon'
import GaugeIcon from '@/utils/icons/gaugeIcon'
import ScreenIcon from '@/utils/icons/screenIcon'
import ShieldIcon from '@/utils/icons/shieldIcon'
import Link from 'next/link'
import CodeReviewForm from './code_review_form/CodeReviewForm'
import classes from './CodeReviewContent.module.css'

// Renders the code review page: what we check, the report and the form
export default function CodeReviewContent() {
    return (
        <main>
            <SharedPageHero
                chessPiece={CHESS_PIECE.knight}
                eyebrow='Code review'
                lead='We read your code, list the problems by risk, and send you a written report with a scope and a quote for the fixes.'
                title='Know what is wrong with your code before it costs you.'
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
            <section className={sharedClasses.pageSection}>
                <div className={sharedClasses.pageWideWrapper}>
                    <h2 className={sharedClasses.sectionTitle}>
                        What we look at
                    </h2>
                    <p className={classes.reviewIntroduction}>
                        Four areas, read by a person, with tools to back up what
                        we find.
                    </p>
                    <ul className={classes.reviewAreas}>
                        <li className={classes.reviewArea}>
                            <ShieldIcon className={classes.reviewAreaIcon} />
                            <h3 className={classes.reviewAreaTitle}>
                                Security
                            </h3>
                            <p className={classes.reviewAreaText}>
                                Exposed keys, weak logins, unsafe input
                                handling and outdated packages.
                            </p>
                        </li>
                        <li className={classes.reviewArea}>
                            <GaugeIcon className={classes.reviewAreaIcon} />
                            <h3 className={classes.reviewAreaTitle}>
                                Performance
                            </h3>
                            <p className={classes.reviewAreaText}>
                                Slow pages, heavy database queries and code
                                that will not keep up as you grow.
                            </p>
                        </li>
                        <li className={classes.reviewArea}>
                            <CodeBracketsIcon
                                className={classes.reviewAreaIcon}
                            />
                            <h3 className={classes.reviewAreaTitle}>
                                Code structure
                            </h3>
                            <p className={classes.reviewAreaText}>
                                Tangled logic, duplication and missing tests
                                that make every change risky.
                            </p>
                        </li>
                        <li className={classes.reviewArea}>
                            <ScreenIcon className={classes.reviewAreaIcon} />
                            <h3 className={classes.reviewAreaTitle}>
                                Interface
                            </h3>
                            <p className={classes.reviewAreaText}>
                                Broken layouts, confusing flows and
                                accessibility problems that turn people away.
                            </p>
                        </li>
                    </ul>
                </div>
            </section>
            <section
                className={`${sharedClasses.pageSection} ${classes.reviewDetails}`}
            >
                <div
                    className={`${sharedClasses.pageWideWrapper} ${classes.reviewDetailsColumns}`}
                >
                    <div>
                        <h2 className={formClasses.formPageTitle}>
                            What you receive
                        </h2>
                        <ul className={classes.reviewReport}>
                            <li>
                                <CheckMarkIcon
                                    className={classes.reviewReportIcon}
                                />
                                A written report in plain language, with the
                                technical detail your developers need.
                            </li>
                            <li>
                                <CheckMarkIcon
                                    className={classes.reviewReportIcon}
                                />
                                Every problem ranked by risk, so you know what
                                to fix first.
                            </li>
                            <li>
                                <CheckMarkIcon
                                    className={classes.reviewReportIcon}
                                />
                                A scope for the fixes and a quote, so you can
                                decide with the full picture.
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h2 className={formClasses.formPageTitle}>
                            How it works
                        </h2>
                        <ol className={classes.reviewSteps}>
                            <li>
                                <span
                                    aria-hidden='true'
                                    className={classes.reviewStepNumber}
                                >
                                    1
                                </span>
                                Send the request below and tell us where your
                                code lives.
                            </li>
                            <li>
                                <span
                                    aria-hidden='true'
                                    className={classes.reviewStepNumber}
                                >
                                    2
                                </span>
                                We agree on access. Read-only access to your
                                repository is enough.
                            </li>
                            <li>
                                <span
                                    aria-hidden='true'
                                    className={classes.reviewStepNumber}
                                >
                                    3
                                </span>
                                We read the code and send you the report.
                            </li>
                        </ol>
                    </div>
                </div>
            </section>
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
