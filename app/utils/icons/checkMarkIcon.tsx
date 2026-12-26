import type React from 'react'

// Renders a check mark as a decorative inline SVG icon
export default function CheckMarkIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            aria-hidden='true'
            fill='none'
            focusable='false'
            height='1em'
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth='2'
            viewBox='0 0 24 24'
            width='1em'
            {...props}
        >
            <path d='M5 12.5l4.5 4.5L19 7' />
        </svg>
    )
}
