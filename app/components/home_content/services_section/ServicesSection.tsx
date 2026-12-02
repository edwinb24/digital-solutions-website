import type {TypeServiceEntry} from '@/app/SharedTypes'
import sharedClasses from '@/app/sharedStyles.module.css'
import {EMPTY_SERVICES_MESSAGE} from '@/app/utils/constants'
import ServiceEntry from './service_entry/ServiceEntry'
import classes from './ServicesSection.module.css'

// Renders the services as joined cards under a hidden section title
export default function ServicesSection({
    servicesSectionTitle,
    serviceEntries,
}: {
    servicesSectionTitle: string
    serviceEntries: Array<TypeServiceEntry>
}) {
    const serviceEntryItems = serviceEntries.map(service => (
        <ServiceEntry key={service.id} {...service} />
    ))

    const serviceList = serviceEntryItems.length ? (
        <ul className={classes.servicesSectionList}>{serviceEntryItems}</ul>
    ) : (
        <p>{EMPTY_SERVICES_MESSAGE}</p>
    )

    return (
        <section
            className={`${sharedClasses.pageWideWrapper} ${classes.servicesSection}`}
        >
            <h2 className={classes.servicesSectionTitle}>
                {servicesSectionTitle}
            </h2>
            {serviceList}
        </section>
    )
}
