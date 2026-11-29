import { editor } from 'monaco-editor/esm/vs/editor/editor.api.js';
import { PlaygroundContent } from './playgroundContent';

// "Pristine" is the content exactly as the playground last loaded it: an example, a share
// link or two empty editors. Anything else in the editors is the user's own work, which is
// the only case where switching examples has to ask for confirmation.
//
// We compare content rather than tracking keystrokes, so editing something and undoing it
// back does not count as a change. The snapshot is read from the editors right after loading,
// so Monaco's line-ending normalisation cannot make an untouched example look modified.

type Editor = editor.IStandaloneCodeEditor | undefined;

/** null = there is no untouched version: the editors hold the user's own work. */
let pristine: PlaygroundContent | null = null;

export function markPristine(grammarEditor: Editor, modelEditor: Editor) {
    pristine = { grammar: grammarEditor?.getValue() ?? '', model: modelEditor?.getValue() ?? '' };
}

export function markUserWork() {
    pristine = null;
}

export function isModified(grammarEditor: Editor, modelEditor: Editor) {
    return pristine === null
        || pristine.grammar !== (grammarEditor?.getValue() ?? '')
        || pristine.model !== (modelEditor?.getValue() ?? '');
}
