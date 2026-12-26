import {COMPANY_NAME, MENU_PAGE_LINKS} from '@/utils/constants'
import {render, screen} from '@testing-library/react'
import Footer from './Footer'

describe('Footer', () => {
    it('shows the company name and the menu links when rendered', () => {
        render(<Footer />)

        const footerLinks = screen.getAllByRole('link')

        expect(screen.getByText(COMPANY_NAME)).toBeInTheDocument()
        expect(footerLinks.map(link => link.getAttribute('href'))).toEqual(
            MENU_PAGE_LINKS.map(pageLink => pageLink.link),
        )
    })
})
