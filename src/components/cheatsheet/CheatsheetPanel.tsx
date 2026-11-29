import { ArrowTopRightOnSquareIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { KeyboardEvent, useMemo, useState } from 'react';
import cn from '../../utils/cn';
import { siteHomeUrl } from '../../utils/siteUrl';
import {
    CheatsheetSection,
    annotatedRule,
    annotatedRuleMatches,
    annotations,
    cheatsheetSections,
} from '../../utils/cheatsheet';

export const CHEATSHEET_PANEL_ID = 'grammar-cheatsheet';

const highlightClassNames = 'bg-sky-100 text-sky-900 dark:bg-sky-900/60 dark:text-sky-100';
const badgeClassNames = 'inline-flex shrink-0 items-center justify-center w-4 h-4 rounded-full bg-gray-200 dark:bg-gray-700 text-[10px] font-sans font-semibold text-gray-600 dark:text-gray-300';

type Props = {
    onClose: () => void;
};

/** Keeps the rows (or chips) that mention the query; a match on the title keeps the whole section. */
function filterSections(sections: CheatsheetSection[], query: string): CheatsheetSection[] {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections.flatMap((section) => {
        if (section.title.toLowerCase().includes(q)) return [section];
        const rows = section.rows?.filter((row) => `${row.syntax} ${row.meaning}`.toLowerCase().includes(q));
        const chips = section.chips?.filter((chip) => chip.toLowerCase().includes(q));
        return rows?.length || chips?.length ? [{ ...section, rows, chips }] : [];
    });
}

// A side panel next to the editors from md up; it covers the editors on narrow screens.
export default function CheatsheetPanel({ onClose }: Props) {
    const [active, setActive] = useState<number | null>(null);
    const [query, setQuery] = useState('');
    const sections = useMemo(() => filterSections(cheatsheetSections, query), [query]);
    const docsUrl = `${siteHomeUrl()}docs/grammar/`;

    // Only keys pressed inside the panel, so Escape in the editors still closes their widgets.
    // In a filled search box the first Escape only clears it.
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        if (event.target instanceof HTMLInputElement && event.target.value) return;
        onClose();
    };

    const hoverProps = (n: number) => ({
        onMouseEnter: () => setActive(n),
        onMouseLeave: () => setActive(null),
    });

    return (
        <aside
            id={CHEATSHEET_PANEL_ID}
            aria-label="Grammar cheatsheet"
            onKeyDown={onKeyDown}
            className="fixed inset-x-0 bottom-0 top-[65px] z-20 md:static md:z-auto md:w-[400px] shrink-0 flex flex-col bg-white dark:bg-gray-900 md:border-l border-gray-200 dark:border-gray-800"
        >
            <div className="flex shrink-0 items-center justify-between h-10 px-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm font-medium text-gray-600 dark:text-gray-300">
                <span>Grammar cheatsheet</span>
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md p-1 -mr-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                    aria-label="Close cheatsheet"
                >
                    <XMarkIcon className="w-5 h-5 stroke-2" />
                </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 text-sm">
                <div className="whitespace-pre rounded-md border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 px-3 py-2 font-mono text-[13px] leading-7 text-gray-900 dark:text-gray-100 overflow-x-auto">
                    {annotatedRule.map((line, i) => (
                        <div key={i}>
                            {line.map((part, j) => typeof part === 'string' ? (
                                <span key={j}>{part}</span>
                            ) : (
                                <span key={j} {...hoverProps(part.n)}>
                                    <span className={cn('rounded px-0.5 transition-colors', active === part.n && highlightClassNames)}>{part.text}</span>
                                    <sup className={cn(badgeClassNames, 'ml-0.5 align-super')}>{part.n}</sup>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Matches <code className="font-mono text-gray-900 dark:text-gray-100">{annotatedRuleMatches}</code>
                </p>
                <ol className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-2">
                    {annotations.map(({ n, note }) => (
                        <li
                            key={n}
                            {...hoverProps(n)}
                            className={cn('flex items-center gap-2 rounded px-1.5 py-0.5 text-xs text-gray-600 dark:text-gray-300 transition-colors', active === n && highlightClassNames)}
                        >
                            <span className={badgeClassNames}>{n}</span>
                            <span>{note}</span>
                        </li>
                    ))}
                </ol>

                <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search syntax, like += or regex"
                    aria-label="Search the cheatsheet"
                    className="mt-4 w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:border-gray-400"
                />

                {sections.map((section) => (
                    <section key={section.title} className="mt-4">
                        <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white">{section.title}</h3>
                            <a
                                href={`${docsUrl}#${section.anchor}`}
                                target="_blank"
                                rel="noopener"
                                className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                            >
                                Docs
                                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                            </a>
                        </div>
                        {section.rows?.map((row) => (
                            <div key={row.syntax} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-3 py-1.5 border-t border-gray-100 dark:border-gray-800 text-xs">
                                <code className="font-mono text-gray-900 dark:text-gray-100 break-words">{row.syntax}</code>
                                <span className="text-gray-600 dark:text-gray-300">{row.meaning}</span>
                            </div>
                        ))}
                        {section.chips && (
                            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-gray-100 dark:border-gray-800">
                                {section.chips.map((chip) => (
                                    <code key={chip} className="rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 font-mono text-xs text-gray-900 dark:text-gray-100">{chip}</code>
                                ))}
                            </div>
                        )}
                    </section>
                ))}
                {sections.length === 0 && (
                    <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                        Nothing matches “{query.trim()}”. Try the <a href={docsUrl} target="_blank" rel="noopener" className="underline">grammar docs</a>.
                    </p>
                )}
            </div>
        </aside>
    );
}
