import type {TypeApproachStep} from '@/app/SharedTypes'
import sharedClasses from '@/app/sharedStyles.module.css'
import {EMPTY_APPROACH_STEPS_MESSAGE} from '@/app/utils/constants'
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
        <p>{EMPTY_APPROACH_STEPS_MESSAGE}</p>
    )

    return (
        <section className={classes.approachSection}>
            <div className={sharedClasses.pageWideWrapper}>
                <h2 className={classes.approachSectionTitle}>
                    {approachSectionTitle}
                </h2>
                {approachStepList}
            </div>
        </section>
    )
}
