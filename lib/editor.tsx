import { useReducer } from 'react';

type EditorProps = {
    imageSrc: string;
}

type EditorState = {
    imageDims: { width: number; height: number };
    actionStack: string[];
    imageStack: string[];
    undoStack: string[];
    initialized: boolean;
};

type EditorAction = {
    type: string;
    payload?: any;
};

const loadImage = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(`Failed to load image: ${src}`));
        image.src = src;
    });

const editorReducer = (state: EditorState, action: EditorAction): EditorState => {
    
    switch (action.type) {
        case 'UNDO':
            if (state.actionStack.length === 0) {
                return state;
            }
            const lastImage = state.imageStack[0];
            return {
                ...state,
                actionStack: state.actionStack.slice(1),
                imageStack: state.imageStack.slice(1),
                undoStack: [lastImage, ...state.undoStack],
            };
        case 'ROTATE': {
            const image = action.payload as HTMLImageElement;
            const canvas = document.createElement('canvas');
            canvas.width = image.naturalHeight;
            canvas.height = image.naturalWidth;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                throw new Error('Failed to get canvas context');
            }

            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate((90 * Math.PI) / 180);
            ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
            const screenshot = canvas.toDataURL('image/png');

            return {
                ...state,
                imageDims: { width: canvas.width, height: canvas.height },
                actionStack: ['ROTATE', ...state.actionStack],
                imageStack: [screenshot, ...state.imageStack],
            };
        }
        case 'FLIP': {
            const image = action.payload as HTMLImageElement;
            const canvas = document.createElement('canvas');
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                throw new Error('Failed to get canvas context');
            }

            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(image, 0, 0);
            const screenshot = canvas.toDataURL('image/png');

            return {
                ...state,
                actionStack: ['FLIP', ...state.actionStack],
                imageStack: [screenshot, ...state.imageStack],
            };
        }
        case 'INIT':
            return {
                ...state,
                initialized: true,
                imageDims: action.payload,
            };
        default:
            return state;
    }
};

const Editor = (props: EditorProps) => {
    const initialState = {
        initialized: false,
        imageDims: { width: 0, height: 0 },
        actionStack: [],
        imageStack: [props.imageSrc],
        undoStack: [],
    };
    const [state, dispatch] = useReducer(editorReducer, initialState);

    const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const { naturalWidth, naturalHeight } = e.currentTarget;
        dispatch({ type: 'INIT', payload: { width: naturalWidth, height: naturalHeight } });
    };

    const handleRotate = async () => {
        try {
            const image = await loadImage(state.imageStack[0]);
            dispatch({ type: 'ROTATE', payload: image });
        } catch (error) {
            console.error(error);
        }
    };

    const handleFlip = async () => {
        try {
            const image = await loadImage(state.imageStack[0]);
            dispatch({ type: 'FLIP', payload: image });
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            <div className="qed-container">
                {/* Image Being Edited */}
                <img
                    className="qed-image qed-layer"
                    src={state.imageStack[0]}
                    alt="Image editor"
                    onLoad={handleImageLoad}
                />

                {/* Editor Controls */}
                <div className="qed-controls qed-layer">
                    <button onClick={handleRotate}>Rotate</button>
                    <button onClick={handleFlip}>Flip</button>
                    <button onClick={() => dispatch({ type: 'UNDO', payload: props.imageSrc })}>Undo</button>
                </div>
            </div>
        </>
    );
};

export default Editor;