import sharedClasses from '@/sharedStyles.module.css'
import {RETURN_TO_HOME_LINK, SEE_SERVICES_LINK} from '@/utils/constants'
import KingIcon from '@/utils/icons/kingIcon'
import Link from 'next/link'
import classes from './not-found.module.css'

// Shows the 404 page for an address that does not exist
export default function NotFoundPage() {
    return (
        <main className={`${sharedClasses.heroBoard} ${classes.notFound}`}>
            <div
                className={`${sharedClasses.pageWideWrapper} ${classes.notFoundContent}`}
            >
                <KingIcon className={classes.notFoundIcon} />
                <p className={classes.notFoundCode}>Error 404</p>
                <h1 className={classes.notFoundTitle}>This square is empty.</h1>
                <p className={classes.notFoundText}>
                    The page you are looking for has moved, or it never existed.
                </p>
                <div className={classes.notFoundLinks}>
                    <Link
                        className={sharedClasses.primaryButton}
                        href={RETURN_TO_HOME_LINK.link}
                    >
                        Return to Home
                    </Link>
                    <Link
                        className={sharedClasses.secondaryButton}
                        href={SEE_SERVICES_LINK.link}
                    >
                        {SEE_SERVICES_LINK.title}
                    </Link>
                </div>
            </div>
        </main>
    )
}
