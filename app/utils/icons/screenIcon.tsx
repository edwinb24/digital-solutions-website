import type React from 'react'

// Renders a computer screen as a decorative inline SVG icon
export default function ScreenIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            aria-hidden='true'
            fill='none'
            focusable='false'
            height='1em'
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth='1.6'
            viewBox='0 0 24 24'
            width='1em'
            {...props}
        >
            <rect height='14' rx='2' width='18' x='3' y='4' />
            <path d='M3 9h18' />
            <path d='M9 21h6' />
        </svg>
    )
}
