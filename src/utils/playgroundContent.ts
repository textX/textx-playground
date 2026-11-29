import LZString from 'lz-string';
import { DEFAULT_EXAMPLE_SLUG, TextxExample, findExample, isBundledExample } from './textxExamples';

// What the editors show when the playground opens, and remembering the user's work.
//
// Order on open:
//   1. ?grammar=…&model=…   a share link
//   2. ?example=<slug>      a named example, e.g. ?example=state-machine
//   3. saved work           the last content, kept in localStorage while you type
//   4. the default example  Robot
//
// A share link or ?example= does not overwrite saved work just by being opened:
// saving starts with the first change in the editors. At that point the query string
// is dropped from the URL, so reloading keeps the edited content instead of the link.

export type PlaygroundContent = { grammar: string; model: string };

export type InitialContent =
    | (PlaygroundContent & { source: 'share' | 'saved' | 'example' })
    /** An example that has to be fetched first; the editors start empty. */
    | { source: 'remote-example'; example: TextxExample; fallback: PlaygroundContent };

const STORAGE_KEY = 'textx-playground:content';

export function loadSaved(): PlaygroundContent | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const { grammar, model } = JSON.parse(raw);
        if (typeof grammar !== 'string' || typeof model !== 'string') return null;
        // Two empty editors are nothing worth restoring: show the default example instead.
        return grammar.trim() || model.trim() ? { grammar, model } : null;
    } catch {
        return null;
    }
}

export function saveContent(content: PlaygroundContent) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...content, savedAt: new Date().toISOString() }));
    } catch {
        // storage full or blocked: the playground keeps working, it just won't remember
    }
}

function defaultContent(): PlaygroundContent {
    const example = findExample(DEFAULT_EXAMPLE_SLUG)!;
    return { grammar: example.grammar, model: example.model };
}

export function getInitialContent(search = window.location.search): InitialContent {
    const params = new URLSearchParams(search);

    const grammarParam = params.get('grammar');
    const modelParam = params.get('model');
    if (grammarParam !== null || modelParam !== null) {
        return {
            source: 'share',
            grammar: grammarParam ? LZString.decompressFromEncodedURIComponent(grammarParam) ?? '' : '',
            model: modelParam ? LZString.decompressFromEncodedURIComponent(modelParam) ?? '' : '',
        };
    }

    const fallback = loadSaved() ?? defaultContent();

    const example = findExample(params.get('example'));
    if (example) {
        return isBundledExample(example)
            ? { source: 'example', grammar: example.grammar, model: example.model }
            : { source: 'remote-example', example, fallback };
    }

    const saved = loadSaved();
    return saved ? { source: 'saved', ...saved } : { source: 'example', ...defaultContent() };
}

/** Drops ?grammar, ?model and ?example from the address bar without reloading. */
export function clearContentParams() {
    const url = new URL(window.location.href);
    const before = url.search;
    ['grammar', 'model', 'example'].forEach((name) => url.searchParams.delete(name));
    if (url.search !== before) window.history.replaceState(null, '', url);
}
