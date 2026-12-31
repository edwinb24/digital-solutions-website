import type {TypeChessBoardNote} from '@/SharedTypes'
import type {RefObject} from 'react'
import classes from './SharedChessSceneNotes.module.css'

// Renders the code notes that stand beside some pieces of a chess scene
export default function SharedChessSceneNotes({
    notes,
    notesReference,
}: {
    notes: Array<TypeChessBoardNote>
    notesReference: RefObject<HTMLUListElement | null>
}) {
    const noteEntries = notes.map(note => (
        <li
            className={`${classes.chessSceneNote} ${
                note.isRightOfPiece ? classes.chessSceneNoteRight : ''
            }`}
            key={`${note.place.join()}_${note.isRightOfPiece}`}
        >
            <div className={classes.chessSceneNoteText}>
                <p className={classes.chessSceneNoteFile}>{note.fileName}</p>
                <p className={classes.chessSceneNoteDraft}>
                    <span className={classes.chessSceneNoteDraftMark}>
                        {'// TODO: '}
                    </span>
                    {note.draftText}
                </p>
                <p className={classes.chessSceneNoteFinished}>
                    <span className={classes.chessSceneNoteFinishedMark}>
                        {'✓ '}
                    </span>
                    {note.finishedText}
                </p>
            </div>
            <span className={classes.chessSceneNoteLine}></span>
        </li>
    ))

    return (
        <ul className={classes.chessSceneNotes} ref={notesReference}>
            {noteEntries}
        </ul>
    )
}
