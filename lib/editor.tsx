import { useReducer } from 'react';

type EditorProps = {
    imageSrc: string;
}

type EditorState = {
    actionStack: string[];
    imageStack: string[];
    undoStack: string[];
};

type EditorAction = {
    type: string;
    payload?: any;
};

const editorReducer = (state: EditorState, action: EditorAction): EditorState => {
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Failed to get canvas context');
    }
    ctx.drawImage(action.payload, 0, 0);
    const screenshot = canvas.toDataURL('image/png');
    switch (action.type) {
        case 'UNDO':
            if (state.actionStack.length === 0) {
                return state;
            }
            const lastAction = state.actionStack[0];
            const lastImage = state.imageStack[0];
            return {
                ...state,
                actionStack: state.actionStack.slice(1),
                imageStack: state.imageStack.slice(1),
                undoStack: [lastImage, ...state.undoStack],
            };
        case 'ROTATE':
            return {
                ...state,
                actionStack: ['ROTATE', ...state.actionStack],
                imageStack: [action.payload, ...state.imageStack],
            };
        case 'FLIP':
            return {
                ...state,
                actionStack: ['FLIP', ...state.actionStack],
                imageStack: [action.payload, ...state.imageStack],
            };
        default:
            return state;
    }
};

const Editor = (props: EditorProps) => {
    const initialState = {
        imageDims: { width: 0, height: 0 },
        actionStack: [],
        imageStack: [props.imageSrc],
        undoStack: [],
    };
    const [state, dispatch] = useReducer(editorReducer, initialState);

    return (
        <>
            <div className="qed-container">
                {/* Image Being Edited */}
                <img className="qed-image qed-layer" src={props.imageSrc} alt="Image editor" />

                {/* Editor Controls */}
                <div className="qed-controls qed-layer">
                    <button onClick={() => dispatch({ type: 'ROTATE', payload: props.imageSrc })}>Rotate</button>
                    <button onClick={() => dispatch({ type: 'FLIP', payload: props.imageSrc })}>Flip</button>
                    <button onClick={() => dispatch({ type: 'UNDO', payload: props.imageSrc })}>Undo</button>
                </div>
            </div>
        </>
    );
};

export default Editor;