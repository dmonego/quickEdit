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
    switch (action.type) {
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
        actionStack: [],
        imageStack: [props.imageSrc],
        undoStack: [],
    };
    const [state, dispatch] = useReducer(editorReducer, initialState);
    
  return (
    <div className="qed-container">
        {/* Image Being Edited */}
        <img className="qed-image qed-layer" src={props.imageSrc} alt="Image editor" />

        {/* Editor Controls */}
        <div className="qed-controls qed-layer">
            <button>Rotate</button>
            <button>Flip</button>
        </div>
    </div>
  );
};

export default Editor;