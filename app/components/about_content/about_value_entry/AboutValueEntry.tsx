import type {TypeCmsListEntry} from '@/SharedTypes'
import {ABOUT_VALUE_LABELS} from '@/utils/constants'
import classes from './AboutValueEntry.module.css'

// Renders one value as a stop on the line, with a code label when it has one
export default function AboutValueEntry({details, title}: TypeCmsListEntry) {
    const valueLabel = ABOUT_VALUE_LABELS.get(title)

    const valueName = valueLabel?.fileName || title

    return (
        <li className={classes.aboutValueEntry}>
            <span className={classes.aboutValueEntryDot}></span>
            {valueName && (
                <p className={classes.aboutValueEntryName}>{valueName}</p>
            )}
            {valueLabel && (
                <p className={classes.aboutValueEntryStatus}>
                    <span
                        aria-hidden='true'
                        className={classes.aboutValueEntryMark}
                    >
                        {'✓ '}
                    </span>
                    {valueLabel.status}
                </p>
            )}
            <div className={classes.aboutValueEntryDetails}>{details}</div>
        </li>
    )
}
