import sharedClasses from '@/sharedStyles.module.css'
import type {TypeApproachStep} from '@/SharedTypes'
import {SEE_APPROACH_LINK} from '@/utils/constants'
import Link from 'next/link'
import ApproachStepEntry from './approach_step_entry/ApproachStepEntry'
import classes from './ApproachSection.module.css'

// Renders the steps of how E4 works on a light section
export default function ApproachSection({
    approachSectionTitle,
    approachSteps,
}: {
    approachSectionTitle: string
    approachSteps: Array<TypeApproachStep>
}) {
    const approachStepEntries = approachSteps.map(approachStep => (
        <ApproachStepEntry key={approachStep.id} {...approachStep} />
    ))

    const approachStepList = approachStepEntries.length ? (
        <ol className={classes.approachSectionSteps}>{approachStepEntries}</ol>
    ) : (
        <p>Our approach is coming soon.</p>
    )

    return (
        <section className={classes.approachSection}>
            <div className={sharedClasses.pageWideWrapper}>
                <h2 className={classes.approachSectionTitle}>
                    {approachSectionTitle}
                </h2>
                {approachStepList}
                <Link
                    className={classes.approachSectionLink}
                    href={SEE_APPROACH_LINK.link}
                >
                    {SEE_APPROACH_LINK.title}{' '}
                    <span aria-hidden='true'>{'→'}</span>
                </Link>
            </div>
        </section>
    )
}
