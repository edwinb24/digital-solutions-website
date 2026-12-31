import {
    BISHOP_SCENE,
    CHESS_BOARD_SCENE,
    KNIGHT_SCENE,
    ROOK_SCENE,
} from '@/utils/constants'
import {render, screen} from '@testing-library/react'
import {createRef} from 'react'
import SharedChessSceneNotes from './SharedChessSceneNotes'

const ROOK_TEXTS = ['Rook.tsx', '// TODO: limit requests', '✓ requests limited']

describe('SharedChessSceneNotes', () => {
    it('gives each piece its own task, before and after the work', () => {
        render(
            <SharedChessSceneNotes
                notes={CHESS_BOARD_SCENE.notes}
                notesReference={createRef()}
            />,
        )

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

    it.each([
        ['services', ROOK_SCENE, ['Integrate', 'Fix', 'Grow']],
        ['approach', KNIGHT_SCENE, ['Assess', 'Plan', 'Build', 'HandOver']],
        ['insight', BISHOP_SCENE, ['Secure', 'Efficient', 'BuiltToLast']],
    ])('names the topics of the %s page', (_, scene, topics) => {
        render(
            <SharedChessSceneNotes
                notes={scene.notes}
                notesReference={createRef()}
            />,
        )

        const fileNames = screen
            .getAllByText(/\.tsx$/)
            .map(({textContent}) => textContent)

        expect(fileNames).toEqual(topics.map(topic => `${topic}.tsx`))
    })
})
