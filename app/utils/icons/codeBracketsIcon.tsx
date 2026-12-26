import type React from 'react'

// Renders code brackets as a decorative inline SVG icon
export default function CodeBracketsIcon(props: React.SVGProps<SVGSVGElement>) {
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
            <path d='M8 6l-5 6 5 6' />
            <path d='M16 6l5 6-5 6' />
            <path d='M14 4l-4 16' />
        </svg>
    )
}
