import { PhotoIcon } from "@heroicons/react/24/outline";
import { useEditorsContext } from "../../context/editorContext";
import { useTextxWorkerContext } from "../../context/textxWorkerContext";
import { EditorStatusType } from "../../types/editorTypes";
import cn from "../../utils/cn";

type Props = {
    type: 'grammar' | 'model'
}

export default function VisualizeContent({ type }: Props) {
    const { grammarEditor, modelEditor, grammarStatus, modelStatus } = useEditorsContext();

    const { textxWorkerRef } = useTextxWorkerContext();

    const enabled = type === 'grammar' ? grammarStatus?.type === EditorStatusType.SUCCESS : modelStatus?.type === EditorStatusType.SUCCESS;

    return (
        <button
            type="button"
            title={enabled ? `Visualize the ${type}` : `Fix the ${type} to visualize it`}
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors',
                'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400',
                enabled ? 'hover:text-gray-900 dark:hover:text-white hover:border-gray-400' : 'cursor-not-allowed opacity-50'
            )}
            disabled={!enabled}
            onClick={async () => {
                if (!grammarEditor || !modelEditor) {
                    return;
                }
                const grammar = grammarEditor.getValue();
                if (type === 'grammar') {
                    textxWorkerRef.current?.postMessage({
                        type: "visualize-grammar",
                        grammar
                    });
                } else {
                    const model = modelEditor.getValue();
                    textxWorkerRef.current?.postMessage({
                        type: "visualize-model",
                        model,
                        grammar
                    });

                }
            }}
        >
            <PhotoIcon className='h-4 w-4' />
            Visualize
        </button>
    )
}
