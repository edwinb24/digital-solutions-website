import type {TypeApproachStep, TypeServiceEntry} from '@/app/SharedTypes'
import {
    compareOptionalNumbers,
    getChessPieceFromChoice,
    getFirstChoiceValue,
} from '@/app/utils/cmsHandler'
import {APPROACH_STEP_STATUS, SERVICE_STATUS} from '@/app/utils/constants'
import ApproachSection from './approach_section/ApproachSection'
import type {GetHomePageContentQuery} from './graphql/useGetHomePageContentQuery.generated'
import HomeBanner from './home_banner/HomeBanner'
import classes from './HomeContent.module.css'
import ServicesSection from './services_section/ServicesSection'

// Renders the home page sections inside the main landmark
export default function HomeContent({
    homePageData,
}: {
    homePageData: GetHomePageContentQuery
}) {
    const homePageFields = homePageData.page?.homePageFields

    const homeBanner = {
        eyebrow: homePageFields?.eyebrow || '',
        headline: homePageFields?.headline || '',
        paragraph: homePageFields?.paragraph || '',
    }

    const publishedServiceNodes = (homePageData.services?.nodes || []).filter(
        serviceNode =>
            ((getFirstChoiceValue(
                serviceNode.serviceFields?.serviceStatus,
            ) as SERVICE_STATUS) || SERVICE_STATUS.hidden) ===
            SERVICE_STATUS.published,
    )

    const sortedServiceNodes = [...publishedServiceNodes].sort(
        (firstServiceNode, secondServiceNode) =>
            compareOptionalNumbers(
                firstServiceNode.serviceFields?.serviceOrder,
                secondServiceNode.serviceFields?.serviceOrder,
            ),
    )

    const serviceEntries: Array<TypeServiceEntry> = sortedServiceNodes.map(
        serviceNode => ({
            id: serviceNode.id,
            title: serviceNode.title || '',
            numberLabel: serviceNode.serviceFields?.numberLabel || '',
            description: serviceNode.serviceFields?.description || '',
            chessPiece: getChessPieceFromChoice(
                serviceNode.serviceFields?.chessPiece,
            ),
        }),
    )

    const publishedApproachStepNodes = (
        homePageData.approachSteps?.nodes || []
    ).filter(
        approachStepNode =>
            ((getFirstChoiceValue(
                approachStepNode.approachStepFields?.approachStepStatus,
            ) as APPROACH_STEP_STATUS) || APPROACH_STEP_STATUS.hidden) ===
            APPROACH_STEP_STATUS.published,
    )

    const sortedApproachStepNodes = [...publishedApproachStepNodes].sort(
        (firstApproachStepNode, secondApproachStepNode) =>
            compareOptionalNumbers(
                firstApproachStepNode.approachStepFields?.stepNumber,
                secondApproachStepNode.approachStepFields?.stepNumber,
            ),
    )

    const approachSteps: Array<TypeApproachStep> = sortedApproachStepNodes.map(
        approachStepNode => ({
            id: approachStepNode.id,
            stepNumber: String(
                approachStepNode.approachStepFields?.stepNumber ?? '',
            ),
            title: approachStepNode.title || '',
            description: approachStepNode.approachStepFields?.description || '',
        }),
    )

    return (
        <main className={classes.homeContent}>
            <HomeBanner homeBanner={homeBanner} />
            <ServicesSection
                serviceEntries={serviceEntries}
                servicesSectionTitle={
                    homePageFields?.servicesSectionTitle || ''
                }
            />
            <ApproachSection
                approachSectionTitle={
                    homePageFields?.approachSectionTitle || ''
                }
                approachSteps={approachSteps}
            />
        </main>
    )
}
