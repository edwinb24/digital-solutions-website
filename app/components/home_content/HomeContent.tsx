import {
    type CHESS_PIECE,
    HOME_PAGE_APPROACH_STEP_STATUS,
    HOME_PAGE_SERVICE_STATUS,
} from '@/utils/constants'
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
            serviceNode.serviceFields?.serviceStatus ===
            HOME_PAGE_SERVICE_STATUS.published,
    )

    const serviceEntries = publishedServiceNodes.map(serviceNode => ({
        id: serviceNode.id,
        slug: serviceNode.slug || '',
        title: serviceNode.title || '',
        numberLabel: serviceNode.serviceFields?.numberLabel || '',
        description: serviceNode.serviceFields?.description || '',
        chessPiece:
            (serviceNode.serviceFields?.chessPiece?.[0] as CHESS_PIECE) || null,
    }))

    const publishedApproachStepNodes = (
        homePageData.approachSteps?.nodes || []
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

    const approachSteps = publishedApproachStepNodes.map(approachStepNode => ({
        id: approachStepNode.id,
        stepNumber: String(
            approachStepNode.approachStepFields?.stepNumber ?? '',
        ),
        title: approachStepNode.title || '',
        description: approachStepNode.approachStepFields?.description || '',
    }))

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
