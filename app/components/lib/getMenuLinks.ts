import type {TypeMenuLink} from '@/SharedTypes'
import {getHrefFromLink} from '@/utils/linkHandler'
import {queryCms} from './ApolloClient'
import {getMenuPages} from './graphql/useGetMenuPagesQuery'

// Loads the CMS pages of the main menu as links, sorted by their menu order
export const fetchMenuLinks = async (): Promise<Array<TypeMenuLink>> => {
    const data = await queryCms(getMenuPages)

    return (data.pages?.nodes || [])
        .filter(page => page.link && page.pageFields?.addToMainMenu)
        .sort(
            (firstPage, secondPage) =>
                (firstPage.pageFields?.menuOrder || 0) -
                (secondPage.pageFields?.menuOrder || 0),
        )
        .map(page => ({
            id: page.id,
            link: getHrefFromLink(page.link),
            title: page.pageFields?.heroEyebrow || page.title || '',
        }))
}
