import GlobalError from '@/app/global-error'
import {GLOBAL_ERROR_TITLE, PAGE_ERROR_MESSAGE} from '@/app/utils/constants'
import {render, screen} from '@testing-library/react'

describe('GlobalError', () => {
    it('shows the error page and logs the error when the layout fails', () => {
        const consoleErrorSpy = jest
            .spyOn(console, 'error')
            .mockImplementation(() => undefined)
        const layoutError = new Error('The root layout failed.')

        render(<GlobalError error={layoutError} />, {container: document})

        expect(
            screen.getByRole('heading', {level: 1, name: GLOBAL_ERROR_TITLE}),
        ).toBeInTheDocument()
        expect(screen.getByText(PAGE_ERROR_MESSAGE)).toBeInTheDocument()
        expect(document.title).toBe(GLOBAL_ERROR_TITLE)
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
        expect(consoleErrorSpy).toHaveBeenCalledWith(layoutError)
        consoleErrorSpy.mockRestore()
    })
})
