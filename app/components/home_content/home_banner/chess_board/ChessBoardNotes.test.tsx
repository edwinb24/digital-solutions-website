import {render, screen} from '@testing-library/react'
import {createRef} from 'react'
import ChessBoardNotes from './ChessBoardNotes'

const ROOK_TEXTS = ['Rook.tsx', '// TODO: limit requests', '✓ requests limited']

describe('ChessBoardNotes', () => {
    it('gives each piece its own task, before and after the work', () => {
        render(<ChessBoardNotes notesReference={createRef()} />)

        const noteTexts = screen
            .getAllByRole('listitem')
            .map(note =>
                Array.from(
                    note.querySelectorAll('p'),
                    ({textContent}) => textContent,
                ),
            )

        expect(noteTexts).toEqual([
            ['King.tsx', '// TODO: hide API keys', '✓ API keys hidden'],
            ROOK_TEXTS,
            ROOK_TEXTS,
            ['King.tsx', '// TODO: check the login', '✓ login checked'],
            ['Pawn.tsx', '// TODO: write the tests', '✓ 214 tests pass'],
        ])
    })
})
