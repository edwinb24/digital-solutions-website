import type React from 'react'

// Renders a speed gauge as a decorative inline SVG icon
export default function GaugeIcon(props: React.SVGProps<SVGSVGElement>) {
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
            <path d='M4 15a8 8 0 1 1 16 0' />
            <path d='M12 15l4-5' />
        </svg>
    )
}
