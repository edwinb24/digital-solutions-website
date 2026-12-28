import {render, screen} from '@testing-library/react'
import NotFoundPage from './not-found'

describe('NotFoundPage', () => {
    it('explains the error and links to the home and services pages', () => {
        render(<NotFoundPage />)

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'This square is empty.',
            }),
        ).toBeInTheDocument()
        expect(screen.getByText('Error 404')).toBeInTheDocument()
        expect(
            screen.getByRole('link', {name: 'Return to Home'}),
        ).toHaveAttribute('href', '/')
        expect(
            screen.getByRole('link', {name: 'See our services'}),
        ).toHaveAttribute('href', '/services')
    })
})
