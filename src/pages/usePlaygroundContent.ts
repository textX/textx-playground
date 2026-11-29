import { editor } from 'monaco-editor/esm/vs/editor/editor.api.js';
import { useEffect, useRef } from 'react';
import { InitialContent, clearContentParams, saveContent } from '../utils/playgroundContent';
import { getTextxExampleCode } from '../utils/textxExamples';

const SAVE_DELAY_MS = 500;

/**
 * Once both editors exist: loads an example that has to be fetched, then saves the
 * content (debounced) on every change. The first change also clears the share/example
 * query string, so a reload shows the edited content rather than the original link.
 */
export function usePlaygroundContent(
    initial: InitialContent,
    grammarEditor?: editor.IStandaloneCodeEditor,
    modelEditor?: editor.IStandaloneCodeEditor,
) {
    // True while the playground itself fills the editors, so that does not count as an edit.
    const loading = useRef(initial.source === 'remote-example');

    useEffect(() => {
        if (!grammarEditor || !modelEditor) return;

        let timer: ReturnType<typeof setTimeout> | undefined;
        const save = () => saveContent({ grammar: grammarEditor.getValue(), model: modelEditor.getValue() });
        const onChange = () => {
            if (loading.current) return;
            clearContentParams();
            clearTimeout(timer);
            timer = setTimeout(save, SAVE_DELAY_MS);
        };
        const subscriptions = [grammarEditor, modelEditor].map((e) => e.onDidChangeModelContent(onChange));

        // Do not lose the last keystrokes when the tab is closed within the save delay.
        const flush = () => {
            if (timer !== undefined) {
                clearTimeout(timer);
                timer = undefined;
                save();
            }
        };
        window.addEventListener('pagehide', flush);

        if (initial.source === 'remote-example') {
            const fill = ({ grammar, model }: { grammar: string; model: string }) => {
                loading.current = true;
                grammarEditor.setValue(grammar);
                modelEditor.setValue(model);
                loading.current = false;
            };
            getTextxExampleCode(initial.example)
                .then(fill)
                .catch((error) => {
                    console.warn(`Could not load example "${initial.example.slug}", showing saved work or the default example`, error);
                    fill(initial.fallback);
                });
        }

        return () => {
            flush();
            window.removeEventListener('pagehide', flush);
            subscriptions.forEach((s) => s.dispose());
        };
    }, [grammarEditor, modelEditor, initial]);
}
