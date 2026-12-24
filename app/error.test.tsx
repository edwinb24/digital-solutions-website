import ErrorPage from '@/app/error'
import {PAGE_ERROR_MESSAGE, PAGE_ERROR_TITLE} from '@/app/utils/constants'
import {render, screen} from '@testing-library/react'

describe('ErrorPage', () => {
    it('shows the error page and logs the error when a page fails', () => {
        const consoleErrorSpy = jest
            .spyOn(console, 'error')
            .mockImplementation(() => undefined)
        const cmsError = new Error('The CMS query returned no data.')

        render(<ErrorPage error={cmsError} />)

        expect(
            screen.getByRole('heading', {level: 1, name: PAGE_ERROR_TITLE}),
        ).toBeInTheDocument()
        expect(screen.getByRole('main')).toHaveTextContent(PAGE_ERROR_MESSAGE)
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
        expect(consoleErrorSpy).toHaveBeenCalledWith(cmsError)
        consoleErrorSpy.mockRestore()
    })
})
