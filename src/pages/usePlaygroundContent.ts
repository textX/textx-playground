import { editor } from 'monaco-editor/esm/vs/editor/editor.api.js';
import { useEffect, useRef } from 'react';
import { InitialContent, SavedContent, clearContentParams, loadSaved, saveContent } from '../utils/playgroundContent';
import { isModified, markPristine, markUserWork } from '../utils/pristineContent';
import { getTextxExampleCode } from '../utils/textxExamples';

const SAVE_DELAY_MS = 500;

/**
 * Once both editors exist: records what counts as untouched content, loads an example
 * that has to be fetched, then saves the content (debounced) on every change. The first
 * change also clears the share/example query string, so a reload shows the edited content
 * rather than the original link.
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

        // Restored work that had been edited stays "the user's work"; anything else the
        // playground loaded is untouched until it changes.
        const markLoaded = (content?: SavedContent) => {
            if (content?.modified) markUserWork();
            else markPristine(grammarEditor, modelEditor);
        };
        if (initial.source === 'saved') markLoaded(initial);
        else if (initial.source !== 'remote-example') markLoaded();

        // Arriving through a share link or ?example= while edited work from an earlier visit is
        // saved: that work is not in the editors, so browsing untouched examples must not replace
        // it. The first real save of this visit (an edit) takes over, as before.
        let protectSavedWork = initial.source !== 'saved' && !!loadSaved()?.modified;

        let timer: ReturnType<typeof setTimeout> | undefined;
        const save = () => {
            const modified = isModified(grammarEditor, modelEditor);
            if (protectSavedWork && !modified) return;
            protectSavedWork = false;
            saveContent({ grammar: grammarEditor.getValue(), model: modelEditor.getValue(), modified });
        };
        const onChange = () => {
            if (loading.current) return;
            clearContentParams();
            clearTimeout(timer);
            timer = setTimeout(() => {
                // Reset first, so pagehide only flushes when a save is really pending (otherwise
                // closing an old tab would overwrite newer work saved from another tab).
                timer = undefined;
                save();
            }, SAVE_DELAY_MS);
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
            const fill = (content: { grammar: string; model: string }, saved?: SavedContent) => {
                loading.current = true;
                grammarEditor.setValue(content.grammar);
                modelEditor.setValue(content.model);
                loading.current = false;
                markLoaded(saved);
            };
            getTextxExampleCode(initial.example)
                .then((content) => fill(content))
                .catch((error) => {
                    console.warn(`Could not load example "${initial.example.slug}", showing saved work or the default example`, error);
                    protectSavedWork = false; // the saved work is what the editors show now
                    fill(initial.fallback, initial.fallback);
                });
        }

        return () => {
            flush();
            window.removeEventListener('pagehide', flush);
            subscriptions.forEach((s) => s.dispose());
        };
    }, [grammarEditor, modelEditor, initial]);
}
