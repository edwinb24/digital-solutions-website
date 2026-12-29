import ApproachContent from '@/components/approach_content/ApproachContent'
import {getApproachPageContent} from '@/components/approach_content/graphql/useGetApproachPageContentQuery'
import {queryCms} from '@/components/lib/ApolloClient'
import {APPROACH_PAGE_ID} from '@/utils/constants'
import {notFound} from 'next/navigation'

// Loads the approach page and its steps and renders the page body
export default async function ApproachPage() {
    const data = await queryCms(getApproachPageContent, {id: APPROACH_PAGE_ID})
    if (!data.page?.title) notFound()

    return <ApproachContent approachPageData={data} />
}
