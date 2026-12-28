import formClasses from '@/globalFormStyles.module.css'
import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {BOOK_CODE_REVIEW_LINK, CHESS_PIECE} from '@/utils/constants'
import Link from 'next/link'
import ContactForm from './contact_form/ContactForm'
import classes from './ContactContent.module.css'

// Renders the contact page with the next steps and the contact form
export default function ContactContent() {
    return (
        <main>
            <SharedPageHero
                chessPiece={CHESS_PIECE.queen}
                eyebrow='Contact'
                lead='Tell us about your project, your code or your idea. We read every message and reply with a suggested next move.'
                title='Start a conversation.'
            />
            <section className={sharedClasses.pageSection}>
                <div
                    className={`${sharedClasses.pageWideWrapper} ${formClasses.formPageLayout}`}
                >
                    <div>
                        <h2 className={formClasses.formPageTitle}>
                            What happens next
                        </h2>
                        <ol className={classes.contactSteps}>
                            <li>
                                <span
                                    aria-hidden='true'
                                    className={classes.contactStepNumber}
                                >
                                    1
                                </span>
                                We read your message.
                            </li>
                            <li>
                                <span
                                    aria-hidden='true'
                                    className={classes.contactStepNumber}
                                >
                                    2
                                </span>
                                We reply by email, often with a few questions
                                about your project.
                            </li>
                            <li>
                                <span
                                    aria-hidden='true'
                                    className={classes.contactStepNumber}
                                >
                                    3
                                </span>
                                When it is a fit, we suggest a first move: a
                                review, a plan or a small first build.
                            </li>
                        </ol>
                        <div className={formClasses.formPageCard}>
                            <h3 className={formClasses.formPageCardTitle}>
                                Have code that needs a check?
                            </h3>
                            <p className={formClasses.formPageCardText}>
                                Our code review gives you a written report, with
                                every problem ranked by risk.
                            </p>
                            <Link
                                className={sharedClasses.textLink}
                                href={BOOK_CODE_REVIEW_LINK.link}
                            >
                                {BOOK_CODE_REVIEW_LINK.title}{' '}
                                <span aria-hidden='true'>{'→'}</span>
                            </Link>
                        </div>
                    </div>
                    <ContactForm />
                </div>
            </section>
        </main>
    )
}
