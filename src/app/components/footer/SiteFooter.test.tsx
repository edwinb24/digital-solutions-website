import {COMPANY_NAME, MENU_PAGE_LINKS} from '@/utils/constants'
import {render, screen, within} from '@testing-library/react'
import SiteFooter from './SiteFooter'

describe('SiteFooter', () => {
    it('renders the logo text and the menu links when rendered', () => {
        render(<SiteFooter />)

        const footer = screen.getByRole('contentinfo')
        const footerNavigation = within(footer).getByRole('navigation', {
            name: 'Footer',
        })
        const footerLinks = within(footerNavigation).getAllByRole('link')

        expect(within(footer).getByText(COMPANY_NAME)).toBeInTheDocument()
        expect(footerLinks.map(footerLink => footerLink.textContent)).toEqual([
            'Services',
            'Approach',
            'Insight',
            'About',
        ])
        footerLinks.forEach((footerLink, index) => {
            expect(footerLink).toHaveAttribute(
                'href',
                MENU_PAGE_LINKS[index].link,
            )
        })
    })
})
