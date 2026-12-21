import {
    EMPTY_APPROACH_STEPS_MESSAGE,
    EMPTY_SERVICES_MESSAGE,
} from '@/app/utils/constants'
import {render, screen} from '@testing-library/react'
import type {GetHomePageContentQuery} from './graphql/useGetHomePageContentQuery.generated'
import HomeContent from './HomeContent'
import {
    buildApproachStepNode,
    buildHomePageData,
    buildServiceNode,
    HOME_PAGE_CONTENT_FIXTURE,
    toStringStatusShape,
} from './test_fixtures/homePageContentFixture'

// Reads the heading texts inside one list element
const readListTitles = (list: HTMLElement): Array<string | null> =>
    Array.from(list.querySelectorAll('h3')).map(heading => heading.textContent)

// Reads the visible titles of the services and the approach steps
const readAllListTitles = (): {
    serviceTitles: Array<string | null>
    stepTitles: Array<string | null>
} => {
    const [servicesList, approachList] = screen.getAllByRole('list')

    return {
        serviceTitles: readListTitles(servicesList),
        stepTitles: readListTitles(approachList),
    }
}

describe('HomeContent', () => {
    it('renders one main landmark with a single h1', () => {
        render(<HomeContent homePageData={HOME_PAGE_CONTENT_FIXTURE} />)

        expect(screen.getAllByRole('main')).toHaveLength(1)
        expect(screen.getAllByRole('heading', {level: 1})).toHaveLength(1)
        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Think three moves ahead of your code.',
            }),
        ).toBeInTheDocument()
    })

    it('renders the banner, services and approach sections in order', () => {
        render(<HomeContent homePageData={HOME_PAGE_CONTENT_FIXTURE} />)

        const sectionHeadings = screen
            .getAllByRole('heading')
            .filter(heading => ['H1', 'H2'].includes(heading.tagName))

        expect(sectionHeadings.map(heading => heading.textContent)).toEqual([
            'Think three moves ahead of your code.',
            'Services',
            'Our approach: study the board first.',
        ])
    })

    it('renders the three services and four steps of the live content', () => {
        render(<HomeContent homePageData={HOME_PAGE_CONTENT_FIXTURE} />)

        expect(readAllListTitles()).toEqual({
            serviceTitles: ['AI Integration', 'Code Doctors', 'AI Solutions'],
            stepTitles: ['1. Assess', '2. Plan', '3. Build', '4. Hand over'],
        })
    })

    it('shows only published items when statuses are lists', () => {
        const homePageData = buildHomePageData(
            [
                buildServiceNode({id: 'one', title: 'Shown service'}),
                buildServiceNode({
                    id: 'two',
                    title: 'Draft service',
                    serviceStatus: ['draft'],
                }),
                buildServiceNode({
                    id: 'three',
                    title: 'Hidden service',
                    serviceStatus: ['hidden'],
                }),
                buildServiceNode({
                    id: 'four',
                    title: 'Empty status service',
                    serviceStatus: [],
                }),
                buildServiceNode({
                    id: 'five',
                    title: 'Null status service',
                    serviceStatus: null,
                }),
            ],
            [
                buildApproachStepNode({
                    id: 'one',
                    title: 'Shown step',
                    stepNumber: 1,
                }),
                buildApproachStepNode({
                    id: 'two',
                    title: 'Draft step',
                    stepNumber: 2,
                    approachStepStatus: ['draft'],
                }),
                buildApproachStepNode({
                    id: 'three',
                    title: 'Hidden step',
                    stepNumber: 3,
                    approachStepStatus: ['hidden'],
                }),
                buildApproachStepNode({
                    id: 'four',
                    title: 'Null status step',
                    stepNumber: 4,
                    approachStepStatus: null,
                }),
            ],
        )

        render(<HomeContent homePageData={homePageData} />)

        expect(readAllListTitles()).toEqual({
            serviceTitles: ['Shown service'],
            stepTitles: ['1. Shown step'],
        })
    })

    it('shows only published items when statuses are plain strings', () => {
        const homePageData = toStringStatusShape(
            buildHomePageData(
                [
                    buildServiceNode({id: 'one', title: 'Shown service'}),
                    buildServiceNode({
                        id: 'two',
                        title: 'Draft service',
                        serviceStatus: ['draft'],
                    }),
                    buildServiceNode({
                        id: 'three',
                        title: 'Hidden service',
                        serviceStatus: ['hidden'],
                    }),
                ],
                [
                    buildApproachStepNode({
                        id: 'one',
                        title: 'Shown step',
                        stepNumber: 1,
                    }),
                    buildApproachStepNode({
                        id: 'two',
                        title: 'Draft step',
                        stepNumber: 2,
                        approachStepStatus: ['draft'],
                    }),
                    buildApproachStepNode({
                        id: 'three',
                        title: 'Hidden step',
                        stepNumber: 3,
                        approachStepStatus: ['hidden'],
                    }),
                ],
            ),
        )

        render(<HomeContent homePageData={homePageData} />)

        expect(readAllListTitles()).toEqual({
            serviceTitles: ['Shown service'],
            stepTitles: ['1. Shown step'],
        })
    })

    it('renders the live content when statuses are plain strings', () => {
        render(
            <HomeContent
                homePageData={toStringStatusShape(HOME_PAGE_CONTENT_FIXTURE)}
            />,
        )

        expect(readAllListTitles()).toEqual({
            serviceTitles: ['AI Integration', 'Code Doctors', 'AI Solutions'],
            stepTitles: ['1. Assess', '2. Plan', '3. Build', '4. Hand over'],
        })
    })

    it('keeps the services in the order the CMS returns them', () => {
        const homePageData = buildHomePageData(
            [
                buildServiceNode({id: 'third', title: 'Sent first'}),
                buildServiceNode({id: 'first', title: 'Sent second'}),
                buildServiceNode({id: 'second', title: 'Sent third'}),
            ],
            [],
        )

        render(<HomeContent homePageData={homePageData} />)

        const serviceTitles = readListTitles(screen.getByRole('list'))

        expect(serviceTitles).toEqual([
            'Sent first',
            'Sent second',
            'Sent third',
        ])
    })

    it('sorts the approach steps by their step number', () => {
        const homePageData = buildHomePageData(
            [],
            [
                buildApproachStepNode({
                    id: 'third',
                    title: 'Third',
                    stepNumber: 3,
                }),
                buildApproachStepNode({
                    id: 'first',
                    title: 'First',
                    stepNumber: 1,
                }),
                buildApproachStepNode({
                    id: 'second',
                    title: 'Second',
                    stepNumber: 2,
                }),
            ],
        )

        render(<HomeContent homePageData={homePageData} />)

        const stepTitles = readListTitles(screen.getByRole('list'))

        expect(stepTitles).toEqual(['1. First', '2. Second', '3. Third'])
    })

    it('renders an icon only for services with a valid chess piece', () => {
        const homePageData = buildHomePageData(
            [
                buildServiceNode({
                    id: 'valid',
                    title: 'Valid piece',
                    chessPiece: ['queen'],
                }),
                buildServiceNode({
                    id: 'unknown',
                    title: 'Unknown piece',
                    chessPiece: ['dragon'],
                }),
                buildServiceNode({
                    id: 'missing',
                    title: 'Missing piece',
                    chessPiece: null,
                }),
            ],
            [],
        )

        render(<HomeContent homePageData={homePageData} />)

        const [validItem, unknownItem, missingItem] =
            screen.getAllByRole('listitem')

        expect(validItem.querySelector('svg')).toBeInTheDocument()
        expect(unknownItem.querySelector('svg')).not.toBeInTheDocument()
        expect(missingItem.querySelector('svg')).not.toBeInTheDocument()
    })

    it('shows empty messages and keeps headings when lists are empty', () => {
        render(<HomeContent homePageData={buildHomePageData([], [])} />)

        expect(screen.queryByRole('list')).not.toBeInTheDocument()
        expect(screen.getByText(EMPTY_SERVICES_MESSAGE)).toBeInTheDocument()
        expect(
            screen.getByText(EMPTY_APPROACH_STEPS_MESSAGE),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('heading', {level: 2, name: 'Services'}),
        ).toBeInTheDocument()
    })

    it('shows the empty messages when the connections are null', () => {
        const homePageData: GetHomePageContentQuery = {
            page: null,
            services: null,
            approachSteps: null,
        }

        render(<HomeContent homePageData={homePageData} />)

        expect(screen.getByText(EMPTY_SERVICES_MESSAGE)).toBeInTheDocument()
        expect(
            screen.getByText(EMPTY_APPROACH_STEPS_MESSAGE),
        ).toBeInTheDocument()
        expect(screen.getByRole('heading', {level: 1})).toBeEmptyDOMElement()
    })

    it('hides a service whose fields are null', () => {
        const homePageData: GetHomePageContentQuery = {
            page: null,
            services: {
                __typename: 'RootQueryToServiceConnection',
                nodes: [
                    {
                        __typename: 'Service',
                        id: 'bare',
                        title: null,
                        serviceFields: null,
                    },
                ],
            },
            approachSteps: {
                __typename: 'RootQueryToApproachStepConnection',
                nodes: [
                    {
                        __typename: 'ApproachStep',
                        id: 'bare',
                        title: null,
                        approachStepFields: null,
                    },
                ],
            },
        }

        render(<HomeContent homePageData={homePageData} />)

        expect(screen.getByText(EMPTY_SERVICES_MESSAGE)).toBeInTheDocument()
        expect(
            screen.getByText(EMPTY_APPROACH_STEPS_MESSAGE),
        ).toBeInTheDocument()
    })
})
