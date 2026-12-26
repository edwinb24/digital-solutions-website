'use client'
import sharedClasses from '@/sharedStyles.module.css'
import {MENU_PAGE_LINKS, START_CONVERSATION_LINK} from '@/utils/constants'
import KnightIcon from '@/utils/icons/knightIcon'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useState} from 'react'
import HamburgerMenu from './hamburger_menu/HamburgerMenu'
import classes from './Header.module.css'

// Renders the site header with the logo, the menu and the call to action
export default function Header() {
    const currentPath = usePathname()
    const [hamburgerOpen, setHamburgerOpen] = useState(false)

    const openNavigationClass = hamburgerOpen
        ? classes.headerNavigationOpen
        : ''

    const menuEntries = MENU_PAGE_LINKS.map(pageLink => {
        const isCurrentPage = `${currentPath}/`.startsWith(`${pageLink.link}/`)

        return (
            <li key={pageLink.id}>
                <Link
                    aria-current={isCurrentPage ? 'page' : undefined}
                    className={`${classes.headerMenuLink} ${isCurrentPage ? classes.headerMenuLinkActive : ''}`}
                    href={pageLink.link}
                >
                    {pageLink.title}
                </Link>
            </li>
        )
    })

    return (
        <header className={classes.header}>
            <div
                className={`${sharedClasses.pageWideWrapper} ${classes.headerContent}`}
            >
                <Link className={classes.headerLogo} href='/'>
                    <KnightIcon className={classes.headerLogoIcon} />
                    <span>E4 Digital</span>
                </Link>
                <HamburgerMenu
                    hamburgerOpen={hamburgerOpen}
                    onToggle={() => setHamburgerOpen(open => !open)}
                />
                <div
                    className={`${classes.headerNavigation} ${openNavigationClass}`}
                    role='presentation'
                    onClick={() => setHamburgerOpen(false)}
                >
                    <nav aria-label='Main'>
                        <ul className={classes.headerMenu}>{menuEntries}</ul>
                    </nav>
                    <Link
                        className={classes.headerCallToAction}
                        href={START_CONVERSATION_LINK.link}
                    >
                        {START_CONVERSATION_LINK.title}{' '}
                        <span aria-hidden='true'>{'→'}</span>
                    </Link>
                </div>
            </div>
        </header>
    )
}
