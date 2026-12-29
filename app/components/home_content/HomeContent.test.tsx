import {BOOK_CODE_REVIEW_LINK} from '@/utils/constants'
import {render, screen, within} from '@testing-library/react'
import type {GetHomePageContentQuery} from './graphql/useGetHomePageContentQuery.generated'
import HomeContent from './HomeContent'

type ServiceNode = NonNullable<
    GetHomePageContentQuery['services']
>['nodes'][number]

type ApproachStepNode = NonNullable<
    GetHomePageContentQuery['approachSteps']
>['nodes'][number]

// Builds one service as the CMS query returns it
const buildServiceNode = (
    title: string,
    serviceStatus: string,
): ServiceNode => ({
    __typename: 'Service',
    id: title,
    slug: title.toLowerCase().replace(' ', '-'),
    title,
    serviceFields: {
        __typename: 'ServiceFields',
        numberLabel: `Label of ${title}`,
        description: `Description of ${title}`,
        chessPiece: ['rook'],
        serviceStatus,
    },
})

// Builds one approach step as the CMS query returns it
const buildApproachStepNode = (
    title: string,
    stepNumber: number,
    approachStepStatus: string,
): ApproachStepNode => ({
    __typename: 'ApproachStep',
    id: title,
    title,
    approachStepFields: {
        __typename: 'ApproachStepFields',
        stepNumber,
        description: `Description of ${title}`,
        approachStepStatus,
    },
})

// Builds the home page query result around the given services and steps
const buildHomePageData = (
    serviceNodes: Array<ServiceNode>,
    approachStepNodes: Array<ApproachStepNode>,
): GetHomePageContentQuery => ({
    page: {
        __typename: 'Page',
        id: 'home-page',
        homePageFields: {
            __typename: 'HomePageFields',
            eyebrow: 'Test eyebrow',
            headline: 'Test headline',
            paragraph: 'Test paragraph',
            servicesSectionTitle: 'Test services title',
            approachSectionTitle: 'Test approach title',
        },
    },
    services: {__typename: 'RootQueryToServiceConnection', nodes: serviceNodes},
    approachSteps: {
        __typename: 'RootQueryToApproachStepConnection',
        nodes: approachStepNodes,
    },
})

// Reads the item titles of one list in the order they show
const readListTitles = (list: HTMLElement): Array<string | null> =>
    within(list)
        .getAllByRole('heading', {level: 3})
        .map(heading => heading.textContent)

describe('HomeContent', () => {
    it('renders one main landmark with the CMS headline as the h1', () => {
        render(<HomeContent homePageData={buildHomePageData([], [])} />)

        const headings = screen.getAllByRole('heading', {level: 1})

        expect(screen.getAllByRole('main')).toHaveLength(1)
        expect(headings).toHaveLength(1)
        expect(headings[0]).toHaveTextContent('Test headline')
        expect(screen.getByText('Test eyebrow')).toBeInTheDocument()
        expect(screen.getByText('Test paragraph')).toBeInTheDocument()
        expect(
            screen.getByRole('link', {name: BOOK_CODE_REVIEW_LINK.title}),
        ).toHaveAttribute('href', BOOK_CODE_REVIEW_LINK.link)
    })

    it('renders the banner, services and approach sections in order', () => {
        render(<HomeContent homePageData={buildHomePageData([], [])} />)

        const sectionHeadings = screen
            .getAllByRole('heading')
            .filter(heading => ['H1', 'H2'].includes(heading.tagName))

        expect(sectionHeadings.map(heading => heading.textContent)).toEqual([
            'Test headline',
            'Test services title',
            'Test approach title',
        ])
    })

    it('shows the published services in the order the CMS returns', () => {
        const homePageData = buildHomePageData(
            [
                buildServiceNode('Zebra service', 'published'),
                buildServiceNode('Draft service', 'draft'),
                buildServiceNode('Apple service', 'published'),
                buildServiceNode('Hidden service', 'hidden'),
                buildServiceNode('Mango service', 'published'),
            ],
            [],
        )

        render(<HomeContent homePageData={homePageData} />)

        expect(readListTitles(screen.getByRole('list'))).toEqual([
            'Zebra service',
            'Apple service',
            'Mango service',
        ])
    })

    it('links each service and the approach section to their pages', () => {
        const homePageData = buildHomePageData(
            [
                buildServiceNode('Zebra service', 'published'),
                buildServiceNode('Apple service', 'published'),
            ],
            [],
        )

        render(<HomeContent homePageData={homePageData} />)

        expect(
            screen.getByRole('link', {name: /Zebra service/}),
        ).toHaveAttribute('href', '/services#zebra-service')
        expect(
            screen.getByRole('link', {name: /Apple service/}),
        ).toHaveAttribute('href', '/services#apple-service')
        expect(
            screen.getByRole('link', {name: 'See our approach'}),
        ).toHaveAttribute('href', '/approach')
    })

    it('shows the published approach steps sorted by step number', () => {
        const homePageData = buildHomePageData(
            [],
            [
                buildApproachStepNode('Last step', 10, 'published'),
                buildApproachStepNode('Draft step', 3, 'draft'),
                buildApproachStepNode('First step', 1, 'published'),
                buildApproachStepNode('Hidden step', 4, 'hidden'),
                buildApproachStepNode('Second step', 2, 'published'),
            ],
        )

        render(<HomeContent homePageData={homePageData} />)

        expect(readListTitles(screen.getByRole('list'))).toEqual([
            '1. First step',
            '2. Second step',
            '10. Last step',
        ])
        expect(
            screen.getByText('Description of First step'),
        ).toBeInTheDocument()
    })

    it('shows the empty messages when no item is published', () => {
        const homePageData = buildHomePageData(
            [buildServiceNode('Draft service', 'draft')],
            [buildApproachStepNode('Hidden step', 1, 'hidden')],
        )

        render(<HomeContent homePageData={homePageData} />)

        expect(
            screen.getByText('Our services are coming soon.'),
        ).toBeInTheDocument()
        expect(
            screen.getByText('Our approach is coming soon.'),
        ).toBeInTheDocument()
        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('shows the empty messages when the CMS returns no lists', () => {
        const homePageData: GetHomePageContentQuery = {
            page: null,
            services: null,
            approachSteps: null,
        }

        render(<HomeContent homePageData={homePageData} />)

        expect(
            screen.getByText('Our services are coming soon.'),
        ).toBeInTheDocument()
        expect(
            screen.getByText('Our approach is coming soon.'),
        ).toBeInTheDocument()
    })

    it('shows a published item without its missing optional fields', () => {
        const homePageData = buildHomePageData(
            [
                {
                    __typename: 'Service',
                    id: 'service-without-details',
                    slug: null,
                    title: 'Service without details',
                    serviceFields: {
                        __typename: 'ServiceFields',
                        numberLabel: null,
                        description: null,
                        chessPiece: null,
                        serviceStatus: 'published',
                    },
                },
            ],
            [
                {
                    __typename: 'ApproachStep',
                    id: 'step-without-details',
                    title: 'Step without details',
                    approachStepFields: {
                        __typename: 'ApproachStepFields',
                        stepNumber: 1,
                        description: null,
                        approachStepStatus: 'published',
                    },
                },
            ],
        )

        render(<HomeContent homePageData={homePageData} />)

        const [serviceItem, approachStepItem] = screen.getAllByRole('listitem')

        expect(serviceItem).toHaveTextContent(/^Service without details$/)
        expect(serviceItem.querySelector('svg')).not.toBeInTheDocument()
        expect(approachStepItem).toHaveTextContent(/^1\. Step without details$/)
    })

    it('hides items whose CMS fields are missing', () => {
        const homePageData = buildHomePageData(
            [
                {
                    __typename: 'Service',
                    id: 'service-without-fields',
                    slug: null,
                    title: 'Service without fields',
                    serviceFields: null,
                },
            ],
            [
                {
                    __typename: 'ApproachStep',
                    id: 'step-without-fields',
                    title: 'Step without fields',
                    approachStepFields: null,
                },
            ],
        )

        render(<HomeContent homePageData={homePageData} />)

        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })
})
