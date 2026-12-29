import {render, screen} from '@testing-library/react'
import type {GetServicesPageContentQuery} from './graphql/useGetServicesPageContentQuery.generated'
import ServicesContent from './ServicesContent'

type ServiceNode = NonNullable<
    GetServicesPageContentQuery['services']
>['nodes'][number]

const pageFixture: GetServicesPageContentQuery['page'] = {
    __typename: 'Page',
    id: 'services-page',
    title: 'Services',
    pageFields: {
        __typename: 'PageFields',
        heroEyebrow: 'What we do',
        heroTitle: 'Three pieces, one strategy.',
        heroLead: 'We study the board first.',
    },
}

// Builds one service as the CMS query returns it
const buildServiceNode = (
    slug: string,
    title: string,
    serviceStatus: string,
): ServiceNode => ({
    __typename: 'Service',
    id: slug,
    slug,
    title,
    serviceFields: {
        __typename: 'ServiceFields',
        numberLabel: `Label of ${title}`,
        description: `Description of ${title}`,
        details: `<p>Details of ${title}</p>`,
        chessPiece: ['rook'],
        serviceStatus,
    },
})

// Builds the services page query result around the given services
const buildServicesPageData = (
    serviceNodes: Array<ServiceNode>,
    page = pageFixture,
): GetServicesPageContentQuery => ({
    page,
    services: {__typename: 'RootQueryToServiceConnection', nodes: serviceNodes},
})

describe('ServicesContent', () => {
    it('shows the hero text from the page fields', () => {
        render(<ServicesContent servicesPageData={buildServicesPageData([])} />)

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Three pieces, one strategy.',
            }),
        ).toBeInTheDocument()
        expect(screen.getByText('What we do')).toBeInTheDocument()
        expect(
            screen.getByText('We study the board first.'),
        ).toBeInTheDocument()
    })

    it('shows the page title when the page fields are missing', () => {
        const page = {...pageFixture, pageFields: null}

        render(
            <ServicesContent
                servicesPageData={buildServicesPageData([], page)}
            />,
        )

        expect(
            screen.getByRole('heading', {level: 1, name: 'Services'}),
        ).toBeInTheDocument()
    })

    it('links to each published service in the order of the CMS', () => {
        const servicesPageData = buildServicesPageData([
            buildServiceNode('zebra', 'Zebra service', 'published'),
            buildServiceNode('draft', 'Draft service', 'draft'),
            buildServiceNode('apple', 'Apple service', 'published'),
            buildServiceNode('hidden', 'Hidden service', 'hidden'),
        ])

        const {container} = render(
            <ServicesContent servicesPageData={servicesPageData} />,
        )

        const serviceTitles = screen
            .getAllByRole('article')
            .map(service => service.querySelector('h2')?.textContent)
        expect(serviceTitles).toEqual(['Zebra service', 'Apple service'])
        for (const title of serviceTitles) {
            const jumpLink = screen.getByRole('link', {name: title || ''})
            expect(
                container.querySelector(jumpLink.getAttribute('href') || ''),
            ).toHaveTextContent(`Details of ${title}`)
        }
        expect(
            screen.queryByRole('link', {name: 'Draft service'}),
        ).not.toBeInTheDocument()
    })

    it('shows a message when no service is published', () => {
        render(
            <ServicesContent
                servicesPageData={buildServicesPageData([
                    buildServiceNode('draft', 'Draft service', 'draft'),
                ])}
            />,
        )

        expect(
            screen.getByText('Our services are coming soon.'),
        ).toBeInTheDocument()
        expect(screen.queryByRole('article')).not.toBeInTheDocument()
    })

    it('shows a message when the CMS returns no services', () => {
        render(
            <ServicesContent servicesPageData={{page: null, services: null}} />,
        )

        expect(
            screen.getByText('Our services are coming soon.'),
        ).toBeInTheDocument()
    })

    it('shows a published service without its optional fields', () => {
        const servicesPageData = buildServicesPageData([
            {
                __typename: 'Service',
                id: 'bare-service',
                slug: null,
                title: null,
                serviceFields: {
                    __typename: 'ServiceFields',
                    numberLabel: null,
                    description: null,
                    details: null,
                    chessPiece: null,
                    serviceStatus: 'published',
                },
            },
        ])

        render(<ServicesContent servicesPageData={servicesPageData} />)

        expect(screen.getByRole('article')).toHaveTextContent(/^$/)
        expect(
            screen.getByRole('article').querySelector('svg'),
        ).not.toBeInTheDocument()
    })
})
