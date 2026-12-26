import ErrorPage from '@/error'
import {render, screen} from '@testing-library/react'

describe('ErrorPage', () => {
    it('shows the error page and logs the error when a page fails', () => {
        const consoleErrorSpy = jest
            .spyOn(console, 'error')
            .mockImplementation()
        const cmsError = new Error('The CMS query returned no data.')

        render(<ErrorPage error={cmsError} />)

        expect(screen.getByRole('main')).toHaveTextContent(
            'This page could not load.Please come back in a few minutes.',
        )
        expect(consoleErrorSpy).toHaveBeenCalledWith(cmsError)
        consoleErrorSpy.mockRestore()
    })
})
