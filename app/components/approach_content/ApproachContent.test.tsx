import {render, screen, within} from '@testing-library/react'
import ApproachContent from './ApproachContent'
import type {GetApproachPageContentQuery} from './graphql/useGetApproachPageContentQuery.generated'

type ApproachStepNode = NonNullable<
    GetApproachPageContentQuery['approachSteps']
>['nodes'][number]

const pageFixture: GetApproachPageContentQuery['page'] = {
    __typename: 'Page',
    id: 'approach-page',
    title: 'Approach',
    content: '<h2>Four moves, in order.</h2><p>Every project follows them.</p>',
    pageFields: {
        __typename: 'PageFields',
        heroEyebrow: 'How we work',
        heroTitle: 'Study the board first.',
        heroLead: 'We learn your code and your business.',
    },
}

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
        details: `<p>Details of ${title}</p>`,
        boxTitle: `Box of ${title}`,
        boxList: `<ul><li>First point of ${title}</li></ul>`,
        approachStepStatus,
    },
})

// Builds the approach page query result around the given steps
const buildApproachPageData = (
    approachStepNodes: Array<ApproachStepNode>,
    page = pageFixture,
): GetApproachPageContentQuery => ({
    page,
    approachSteps: {
        __typename: 'RootQueryToApproachStepConnection',
        nodes: approachStepNodes,
    },
})

describe('ApproachContent', () => {
    it('shows the hero text and the introduction from the CMS page', () => {
        render(<ApproachContent approachPageData={buildApproachPageData([])} />)

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Study the board first.',
            }),
        ).toBeInTheDocument()
        expect(screen.getByText('How we work')).toBeInTheDocument()
        expect(
            screen.getByText('We learn your code and your business.'),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('heading', {
                level: 2,
                name: 'Four moves, in order.',
            }),
        ).toBeInTheDocument()
        expect(
            screen.getByText('Every project follows them.'),
        ).toBeInTheDocument()
    })

    it('shows the page title when the page fields are missing', () => {
        const page = {...pageFixture, content: null, pageFields: null}

        render(
            <ApproachContent
                approachPageData={buildApproachPageData([], page)}
            />,
        )

        expect(
            screen.getByRole('heading', {level: 1, name: 'Approach'}),
        ).toBeInTheDocument()
    })

    it('shows the published steps with their text by step number', () => {
        const approachPageData = buildApproachPageData([
            buildApproachStepNode('Last step', 10, 'published'),
            buildApproachStepNode('Draft step', 3, 'draft'),
            buildApproachStepNode('First step', 1, 'published'),
            buildApproachStepNode('Hidden step', 4, 'hidden'),
            buildApproachStepNode('Second step', 2, 'published'),
        ])

        render(<ApproachContent approachPageData={approachPageData} />)

        const stepTitles = screen.getAllByRole('heading', {level: 3})
        expect(stepTitles.map(title => title.textContent)).toEqual([
            'Step 1: First step',
            'Step 2: Second step',
            'Step 10: Last step',
        ])
        const firstStep = within(stepTitles[0].closest('li') as HTMLElement)
        expect(firstStep.getByText('1')).toBeInTheDocument()
        expect(
            firstStep.getByText('Description of First step'),
        ).toBeInTheDocument()
        expect(firstStep.getByText('Details of First step')).toBeInTheDocument()
        expect(firstStep.getByText('Box of First step')).toBeInTheDocument()
        expect(firstStep.getByRole('listitem')).toHaveTextContent(
            'First point of First step',
        )
    })

    it('shows a message when no step is published', () => {
        render(
            <ApproachContent
                approachPageData={buildApproachPageData([
                    buildApproachStepNode('Draft step', 1, 'draft'),
                ])}
            />,
        )

        expect(
            screen.getByText('Our approach is coming soon.'),
        ).toBeInTheDocument()
        expect(screen.queryByRole('list')).not.toBeInTheDocument()
    })

    it('shows a message when the CMS returns no steps', () => {
        render(
            <ApproachContent
                approachPageData={{page: null, approachSteps: null}}
            />,
        )

        expect(
            screen.getByText('Our approach is coming soon.'),
        ).toBeInTheDocument()
    })

    it('shows a published step without its optional fields', () => {
        const approachPageData = buildApproachPageData([
            {
                __typename: 'ApproachStep',
                id: 'bare-step',
                title: null,
                approachStepFields: {
                    __typename: 'ApproachStepFields',
                    stepNumber: null,
                    description: null,
                    details: null,
                    boxTitle: null,
                    boxList: null,
                    approachStepStatus: 'published',
                },
            },
        ])

        render(<ApproachContent approachPageData={approachPageData} />)

        expect(screen.getByRole('listitem')).toHaveTextContent(/^$/)
    })
})
