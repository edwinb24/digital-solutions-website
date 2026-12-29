import type {TypeInsightEntry} from '@/SharedTypes'
import {parseCmsHtml} from '@/utils/htmlHandler'
import Link from 'next/link'
import classes from './InsightEntry.module.css'

// Renders one article of the insight list with its date and links
export default function InsightEntry({
    title,
    excerpt,
    date,
    link,
}: TypeInsightEntry) {
    return (
        <li className={classes.insightEntry}>
            <p className={classes.insightEntryDate}>{date}</p>
            <div>
                <h3 className={classes.insightEntryTitle}>
                    <Link className={classes.insightEntryLink} href={link}>
                        {title}
                    </Link>
                </h3>
                <div className={classes.insightEntryExcerpt}>
                    {parseCmsHtml(excerpt)}
                </div>
            </div>
            <Link
                aria-hidden='true'
                className={`${classes.insightEntryLink} ${classes.insightEntryReadLink}`}
                href={link}
                tabIndex={-1}
            >
                {'Read →'}
            </Link>
        </li>
    )
}
