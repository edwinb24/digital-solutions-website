import type {TypeApproachStep} from '@/app/SharedTypes'
import {EMPTY_APPROACH_STEPS_MESSAGE} from '@/app/utils/constants'
import {render, screen} from '@testing-library/react'
import ApproachSection from './ApproachSection'

describe('ApproachSection', () => {
    it('renders the heading and the steps in the given order', () => {
        const approachStepsFixture: Array<TypeApproachStep> = [
            {
                id: 'assess',
                stepNumber: '1',
                title: 'Assess',
                description: 'We read your code.',
            },
            {
                id: 'plan',
                stepNumber: '2',
                title: 'Plan',
                description: 'A prioritized plan.',
            },
        ]

        render(
            <ApproachSection
                approachSectionTitle='Our approach: study the board first.'
                approachSteps={approachStepsFixture}
            />,
        )

        const stepTitles = screen.getAllByRole('heading', {level: 3})

        expect(
            screen.getByRole('heading', {
                level: 2,
                name: 'Our approach: study the board first.',
            }),
        ).toBeInTheDocument()
        expect(screen.getByRole('list').tagName).toBe('OL')
        expect(stepTitles.map(title => title.textContent)).toEqual([
            '1. Assess',
            '2. Plan',
        ])
        expect(
            screen.queryByText(EMPTY_APPROACH_STEPS_MESSAGE),
        ).not.toBeInTheDocument()
    })

    it('renders the empty message and heading when there are no steps', () => {
        render(
            <ApproachSection
                approachSectionTitle='Our approach: study the board first.'
                approachSteps={[]}
            />,
        )

        expect(
            screen.getByText(EMPTY_APPROACH_STEPS_MESSAGE),
        ).toBeInTheDocument()
        expect(screen.queryByRole('list')).not.toBeInTheDocument()
        expect(
            screen.getByRole('heading', {
                level: 2,
                name: 'Our approach: study the board first.',
            }),
        ).toBeInTheDocument()
    })
})
