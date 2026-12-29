import {render, screen} from '@testing-library/react'
import SharedClosingBand from './SharedClosingBand'

describe('SharedClosingBand', () => {
    it('links to the contact page and the code review page', () => {
        render(<SharedClosingBand />)

        expect(
            screen.getByRole('heading', {level: 2, name: 'Your move.'}),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('link', {name: 'Start a conversation'}),
        ).toHaveAttribute('href', '/contact')
        expect(
            screen.getByRole('link', {name: 'Book a code review'}),
        ).toHaveAttribute('href', '/code-review')
    })
})
