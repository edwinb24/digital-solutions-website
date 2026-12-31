import SharedClosingBand from '@/shared_components/closing_band/SharedClosingBand'
import SharedPageHero from '@/shared_components/page_hero/SharedPageHero'
import sharedClasses from '@/sharedStyles.module.css'
import {
    type CHESS_PIECE,
    HOME_PAGE_SERVICE_STATUS,
    ROOK_SCENE,
} from '@/utils/constants'
import Link from 'next/link'
import type {GetServicesPageContentQuery} from './graphql/useGetServicesPageContentQuery.generated'
import ServiceDetailsEntry from './service_details_entry/ServiceDetailsEntry'
import classes from './ServicesContent.module.css'

// Renders the services page with a jump link and a block for each service
export default function ServicesContent({
    servicesPageData,
}: {
    servicesPageData: GetServicesPageContentQuery
}) {
    const pageFields = servicesPageData.page?.pageFields

    const publishedServiceNodes = (
        servicesPageData.services?.nodes || []
    ).filter(
        serviceNode =>
            serviceNode.serviceFields?.serviceStatus ===
            HOME_PAGE_SERVICE_STATUS.published,
    )

    const jumpLinks = publishedServiceNodes.map(serviceNode => (
        <Link
            key={serviceNode.id}
            className={classes.servicesJumpLink}
            href={`#${serviceNode.slug || ''}`}
        >
            {serviceNode.title}
        </Link>
    ))

    const serviceEntries = publishedServiceNodes.map(serviceNode => (
        <ServiceDetailsEntry
            key={serviceNode.id}
            chessPiece={
                (serviceNode.serviceFields?.chessPiece?.[0] as CHESS_PIECE) ||
                null
            }
            description={serviceNode.serviceFields?.description || ''}
            details={serviceNode.serviceFields?.details || ''}
            numberLabel={serviceNode.serviceFields?.numberLabel || ''}
            slug={serviceNode.slug || ''}
            title={serviceNode.title || ''}
        />
    ))

    return (
        <main>
            <SharedPageHero
                chessScene={ROOK_SCENE}
                eyebrow={pageFields?.heroEyebrow || ''}
                lead={pageFields?.heroLead}
                title={
                    pageFields?.heroTitle || servicesPageData.page?.title || ''
                }
            >
                {jumpLinks.length > 0 && jumpLinks}
            </SharedPageHero>
            <section className={sharedClasses.pageSection}>
                <div
                    className={`${sharedClasses.pageWideWrapper} ${classes.servicesList}`}
                >
                    {serviceEntries.length > 0 ? (
                        serviceEntries
                    ) : (
                        <p>Our services are coming soon.</p>
                    )}
                </div>
            </section>
            <SharedClosingBand />
        </main>
    )
}
