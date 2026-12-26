import type React from 'react'

// Renders a shield with a check mark as a decorative inline SVG icon
export default function ShieldIcon(props: React.SVGProps<SVGSVGElement>) {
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
            <path d='M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z' />
            <path d='M9 12l2 2 4-4' />
        </svg>
    )
}
