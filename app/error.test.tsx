import ErrorPage from '@/app/error'
import {PAGE_ERROR_MESSAGE, TRY_AGAIN_LABEL} from '@/app/utils/constants'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

describe('ErrorPage', () => {
    it('shows the fallback, logs the error and retries on click', async () => {
        const consoleErrorSpy = jest
            .spyOn(console, 'error')
            .mockImplementation(() => undefined)
        const cmsError = new Error('The CMS query returned no data.')
        const handleRetry = jest.fn()

        render(<ErrorPage error={cmsError} retry={handleRetry} />)

        expect(screen.getByRole('main')).toHaveTextContent(PAGE_ERROR_MESSAGE)
        expect(consoleErrorSpy).toHaveBeenCalledWith(cmsError)

        await userEvent.click(
            screen.getByRole('button', {name: TRY_AGAIN_LABEL}),
        )

        expect(handleRetry).toHaveBeenCalledTimes(1)
        consoleErrorSpy.mockRestore()
    })
})
