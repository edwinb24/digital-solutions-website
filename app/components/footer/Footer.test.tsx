import {COMPANY_NAME} from '@/utils/constants'
import {render, screen} from '@testing-library/react'
import Footer from './Footer'

describe('Footer', () => {
    it('shows the company name and the menu links when rendered', () => {
        render(
            <Footer
                menuLinks={[
                    {id: 'services', link: '/services', title: 'Services'},
                    {id: 'about', link: '/about', title: 'About'},
                ]}
            />,
        )

        const footerLinks = screen.getAllByRole('link')

        expect(screen.getByText(COMPANY_NAME)).toBeInTheDocument()
        expect(footerLinks.map(link => link.getAttribute('href'))).toEqual([
            '/services',
            '/about',
        ])
    })
})
