import GlobalError from '@/global-error'
import {render, screen} from '@testing-library/react'

describe('GlobalError', () => {
    it('shows the error page when the layout fails', () => {
        render(<GlobalError />, {container: document})

        expect(screen.getByRole('heading', {level: 1})).toHaveTextContent(
            'Sorry, E4 Digital Solutions could not load.',
        )
        expect(
            screen.getByText('Please come back in a few minutes.'),
        ).toBeInTheDocument()
    })
})
