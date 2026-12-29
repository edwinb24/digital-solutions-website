'use client'
import sharedClasses from '@/sharedStyles.module.css'
import type {TypeMenuLink} from '@/SharedTypes'
import {START_CONVERSATION_LINK} from '@/utils/constants'
import KnightIcon from '@/utils/icons/knightIcon'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useState} from 'react'
import HamburgerMenu from './hamburger_menu/HamburgerMenu'
import classes from './Header.module.css'

// Renders the site header with the logo, the menu and the call to action
export default function Header({menuLinks}: {menuLinks: Array<TypeMenuLink>}) {
    const currentPath = usePathname()
    const [hamburgerOpen, setHamburgerOpen] = useState(false)

    const openNavigationClass = hamburgerOpen
        ? classes.headerNavigationOpen
        : ''

    const menuEntries = menuLinks.map(menuLink => {
        const isCurrentPage = `${currentPath}/`.startsWith(`${menuLink.link}/`)

        return (
            <li key={menuLink.id}>
                <Link
                    aria-current={isCurrentPage ? 'page' : undefined}
                    className={`${classes.headerMenuLink} ${isCurrentPage ? classes.headerMenuLinkActive : ''}`}
                    href={menuLink.link}
                >
                    {menuLink.title}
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
