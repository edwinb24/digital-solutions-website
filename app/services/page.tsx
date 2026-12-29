import {queryCms} from '@/components/lib/ApolloClient'
import {getServicesPageContent} from '@/components/services_content/graphql/useGetServicesPageContentQuery'
import ServicesContent from '@/components/services_content/ServicesContent'
import {SERVICES_PAGE_ID} from '@/utils/constants'
import {notFound} from 'next/navigation'

// Loads the services page and its services and renders the page body
export default async function ServicesPage() {
    const data = await queryCms(getServicesPageContent, {id: SERVICES_PAGE_ID})
    if (!data.page?.title) notFound()

    return <ServicesContent servicesPageData={data} />
}
