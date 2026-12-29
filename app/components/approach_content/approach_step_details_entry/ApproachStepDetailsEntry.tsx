import type {TypeApproachStepDetailsEntry} from '@/SharedTypes'
import {parseCmsHtml} from '@/utils/htmlHandler'
import classes from './ApproachStepDetailsEntry.module.css'

// Renders one numbered step with its details and the box next to them
export default function ApproachStepDetailsEntry({
    stepNumber,
    title,
    description,
    details,
    boxTitle,
    boxList,
}: TypeApproachStepDetailsEntry) {
    return (
        <li className={classes.approachStepDetailsEntry}>
            <div
                aria-hidden='true'
                className={classes.approachStepDetailsEntryNumber}
            >
                {stepNumber}
            </div>
            <div>
                <h3 className={classes.approachStepDetailsEntryTitle}>
                    {!!stepNumber && (
                        <span
                            className={
                                classes.approachStepDetailsEntryTitleStep
                            }
                        >
                            {`Step ${stepNumber}: `}
                        </span>
                    )}
                    {title}
                </h3>
                <p className={classes.approachStepDetailsEntryDescription}>
                    {description}
                </p>
                <div className={classes.approachStepDetailsEntryText}>
                    {parseCmsHtml(details)}
                </div>
            </div>
            <div className={classes.approachStepDetailsEntryBox}>
                <p className={classes.approachStepDetailsEntryBoxTitle}>
                    {boxTitle}
                </p>
                {parseCmsHtml(boxList)}
            </div>
        </li>
    )
}
