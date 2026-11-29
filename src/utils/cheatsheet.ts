// Content of the grammar cheatsheet (components/cheatsheet/CheatsheetPanel.tsx).
// Kept as plain data so the same entries can later back editor hovers too.
// Anchors point at sections of https://textx.org/docs/grammar/.

/** A piece of the annotated rule: plain text, or a part with a number and a note. */
export type AnnotatedPart = string | { text: string; n: number };

export type Annotation = { n: number; note: string };

export type CheatsheetRow = { syntax: string; meaning: string };

export type CheatsheetSection = {
    title: string;
    /** Heading id on the grammar docs page. */
    anchor: string;
    rows?: CheatsheetRow[];
    /** Short names shown as chips instead of rows. */
    chips?: string[];
};

/** One rule that shows most of the syntax, line by line. */
export const annotatedRule: AnnotatedPart[][] = [
    [{ text: 'Entity:', n: 1 }],
    ['  ', { text: "'entity'", n: 2 }, ' ', { text: 'name', n: 3 }, { text: '=', n: 4 }, { text: 'ID', n: 5 }, " '{'"],
    ['    attrs', { text: '+=', n: 6 }, { text: 'Attribute', n: 7 }, { text: "[',']", n: 8 }],
    ["  '}'"],
    [{ text: ';', n: 9 }],
];

export const annotatedRuleMatches = 'entity Person { name, age }';

export const annotations: Annotation[] = [
    { n: 1, note: 'Rule name, becomes a class' },
    { n: 2, note: 'Literal text (keyword)' },
    { n: 3, note: 'Attribute on the object' },
    { n: 4, note: 'Assign a single value' },
    { n: 5, note: 'Built-in type' },
    { n: 6, note: 'Collect one or more into a list' },
    { n: 7, note: 'Uses another rule' },
    { n: 8, note: 'Separator between items' },
    { n: 9, note: 'End of the rule' },
];

export const cheatsheetSections: CheatsheetSection[] = [
    {
        title: 'Rule kinds',
        anchor: 'rule-types',
        rows: [
            { syntax: "A: 'a' x=INT;", meaning: 'Common rule: has assignments, creates an object' },
            { syntax: 'A: B | C;', meaning: 'Abstract rule: one of several rules' },
            { syntax: 'A: /\\w+/;', meaning: 'Match rule: returns a plain value' },
        ],
    },
    {
        title: 'Matches',
        anchor: 'matches',
        rows: [
            { syntax: "'text'", meaning: 'Exact text' },
            { syntax: '/\\d+/', meaning: 'Regular expression' },
        ],
    },
    {
        title: 'Assignments',
        anchor: 'assignments',
        rows: [
            { syntax: 'x=INT', meaning: 'Single value' },
            { syntax: 'x+=INT', meaning: 'List with one or more items' },
            { syntax: 'x*=INT', meaning: 'List with zero or more items' },
            { syntax: "x?='kw'", meaning: 'True if it matches, otherwise false' },
        ],
    },
    {
        title: 'Expressions',
        anchor: 'rule-expressions',
        rows: [
            { syntax: 'a b', meaning: 'Sequence: all of them, in order' },
            { syntax: 'a | b', meaning: 'Ordered choice: the first that matches' },
            { syntax: '(…)?', meaning: 'Optional' },
            { syntax: '(…)*', meaning: 'Zero or more times' },
            { syntax: '(…)+', meaning: 'One or more times' },
            { syntax: '(a b)#', meaning: 'Unordered group: all of them, in any order' },
        ],
    },
    {
        title: 'Repetition modifiers',
        anchor: 'repetition-modifiers',
        rows: [
            { syntax: "x*=INT[',']", meaning: 'Separator between items' },
            { syntax: 'x+=ID[eolterm]', meaning: 'Stop the repetition at the end of the line' },
        ],
    },
    {
        title: 'References',
        anchor: 'references',
        rows: [
            { syntax: 'x=Rule', meaning: 'Contains a new object (a child)' },
            { syntax: 'x=[Rule]', meaning: 'Links to an existing object by its name' },
            { syntax: 'x=[Rule:FQN]', meaning: 'Same, but the name is matched with the FQN rule' },
        ],
    },
    {
        title: 'Lookahead',
        anchor: 'syntactic-predicates',
        rows: [
            { syntax: "!'end' ID", meaning: "Fails if 'end' is next, consumes nothing" },
            { syntax: "&'(' Call", meaning: "Continues only if '(' is next" },
        ],
    },
    {
        title: 'Comments',
        anchor: 'grammar-comments',
        rows: [
            { syntax: '// …   /* … */', meaning: 'Comments in the grammar' },
            { syntax: 'Comment: /\\/\\/.*$/;', meaning: 'A rule named Comment adds comments to your language' },
        ],
    },
    {
        title: 'Built-in types',
        anchor: 'textx-base-types',
        chips: ['ID', 'INT', 'FLOAT', 'STRICTFLOAT', 'NUMBER', 'BOOL', 'STRING', 'BASETYPE'],
    },
];
