import { CheckIcon, ShareIcon } from "@heroicons/react/24/outline";
import LZString from 'lz-string';
import { useEffect, useState } from "react";
import { useEditorsContext } from "../../context/editorContext";
import { copyText } from "../../utils/textUtils";
import { outlinedButtonClassNames } from "../../utils/styles";

const MAX_URL_LENGTH = 2048;

type ShareState = 'idle' | 'copied' | 'too-long' | 'failed';

const labels: Record<ShareState, string> = {
  'idle': 'Share',
  'copied': 'Link copied',
  'too-long': 'Too long to share',
  'failed': 'Copy failed',
};

export default function ShareEditorsContent() {
  const [state, setState] = useState<ShareState>('idle');
  const { grammarEditor, modelEditor } = useEditorsContext();

  // The label goes back to "Share" a moment after any result.
  useEffect(() => {
    if (state === 'idle') return;
    const timeout = setTimeout(() => setState('idle'), 2500);
    return () => clearTimeout(timeout);
  }, [state]);

  const share = async () => {
    if (!grammarEditor || !modelEditor) {
      return;
    }
    const grammarContentCompressed = LZString.compressToEncodedURIComponent(grammarEditor.getValue());
    const modelContentCompressed = LZString.compressToEncodedURIComponent(modelEditor.getValue());
    const { origin, pathname } = window.location;
    const link = `${origin}${pathname}?grammar=${grammarContentCompressed}&model=${modelContentCompressed}`;
    if (link.length > MAX_URL_LENGTH) {
      setState('too-long');
      return;
    }
    setState(await copyText(link) ? 'copied' : 'failed');
  };

  return (
    <button
      type="button"
      onClick={share}
      title="Copy a link with the grammar and the model"
      aria-label={labels[state]}
      aria-live="polite"
      className={outlinedButtonClassNames}
    >
      {state === 'copied'
        ? <CheckIcon className="h-4 w-4 text-green-600 dark:text-green-500" />
        : <ShareIcon className="h-4 w-4" />}
      {/* Icon only on phones, except when there is a result to read. */}
      <span className={state === 'idle' ? 'hidden sm:inline' : undefined}>{labels[state]}</span>
    </button>
  )
}
