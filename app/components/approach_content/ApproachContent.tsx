import SharedClosingBand from '@/shared_components/closing_band/SharedClosingBand'
import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {CHESS_PIECE, HOME_PAGE_APPROACH_STEP_STATUS} from '@/utils/constants'
import {parseCmsHtml} from '@/utils/htmlHandler'
import classes from './ApproachContent.module.css'
import ApproachStepDetailsEntry from './approach_step_details_entry/ApproachStepDetailsEntry'
import type {GetApproachPageContentQuery} from './graphql/useGetApproachPageContentQuery.generated'

// Renders the approach page with its introduction and the numbered steps
export default function ApproachContent({
    approachPageData,
}: {
    approachPageData: GetApproachPageContentQuery
}) {
    const pageFields = approachPageData.page?.pageFields

    const publishedApproachStepNodes = (
        approachPageData.approachSteps?.nodes || []
    )
        .filter(
            approachStepNode =>
                approachStepNode.approachStepFields?.approachStepStatus ===
                HOME_PAGE_APPROACH_STEP_STATUS.published,
        )
        .sort(
            (firstStepNode, secondStepNode) =>
                (firstStepNode.approachStepFields?.stepNumber || 0) -
                (secondStepNode.approachStepFields?.stepNumber || 0),
        )

    const approachStepEntries = publishedApproachStepNodes.map(
        approachStepNode => (
            <ApproachStepDetailsEntry
                key={approachStepNode.id}
                boxList={approachStepNode.approachStepFields?.boxList || ''}
                boxTitle={approachStepNode.approachStepFields?.boxTitle || ''}
                description={
                    approachStepNode.approachStepFields?.description || ''
                }
                details={approachStepNode.approachStepFields?.details || ''}
                stepNumber={String(
                    approachStepNode.approachStepFields?.stepNumber ?? '',
                )}
                title={approachStepNode.title || ''}
            />
        ),
    )

    const approachStepList = approachStepEntries.length ? (
        <ol className={classes.approachSteps}>{approachStepEntries}</ol>
    ) : (
        <p>Our approach is coming soon.</p>
    )

    return (
        <main>
            <SharedPageHero
                chessPiece={CHESS_PIECE.pawn}
                eyebrow={pageFields?.heroEyebrow || ''}
                lead={pageFields?.heroLead}
                title={
                    pageFields?.heroTitle || approachPageData.page?.title || ''
                }
            />
            <section
                className={`${sharedClasses.pageSection} ${classes.approachSection}`}
            >
                <div className={sharedClasses.pageWideWrapper}>
                    <div className={classes.approachIntroduction}>
                        {parseCmsHtml(approachPageData.page?.content)}
                    </div>
                    {approachStepList}
                </div>
            </section>
            <SharedClosingBand />
        </main>
    )
}
