import drawingGrammar from './textx-examples/drawing/drawing.tx?raw';
import drawingModel from './textx-examples/drawing/example.dr?raw';
import turtleGrammar from './textx-examples/turtle/turtle.tx?raw';
import turtleModel from './textx-examples/turtle/example.turtle?raw';
import expressionGrammar from './textx-examples/expression/expression.tx?raw';
import expressionModel from './textx-examples/expression/example.exp?raw';
import entityModel from './textx-examples/entity/example.entity?raw';
// Bundled (not fetched from GitHub) because it is the default example shown on first visit.
import robotGrammar from './textx-examples/robot/robot.tx?raw';
import robotModel from './textx-examples/robot/program.rbt?raw';

export type TextxExample = {
    name: string;
    /** URL name used by ?example=<slug>, e.g. "state-machine". */
    slug: string;
    grammar: string;
    model: string;
}

const TEXTX_GITHUB_EXAMPLES_URL = 'https://raw.githubusercontent.com/textX/textX/master/examples';

const toExampleUrl = (path: string) => `${TEXTX_GITHUB_EXAMPLES_URL}${path}`;

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const textxExamples: TextxExample[] = ([
    {
        name: 'Hello World',
        grammar: toExampleUrl('/hello_world/hello.tx'),
        model: toExampleUrl('/hello_world/example.hello')
    },
    {
        name: 'Entity',
        grammar: toExampleUrl('/Entity/entity.tx'),
        model: entityModel
    },
    {
        name: 'State Machine',
        grammar: toExampleUrl('/StateMachine/state_machine.tx'),
        model: toExampleUrl('/StateMachine/gate.sm')
    },
    {
        name: 'Drawing',
        grammar: drawingGrammar,
        model: drawingModel
    },
    {
        name: 'Turtle',
        grammar: turtleGrammar,
        model: turtleModel
    },
    {
        name: 'Robot',
        grammar: robotGrammar,
        model: robotModel
    },
    {
        name: 'Workflow',
        grammar: toExampleUrl('/workflow/workflow.tx'),
        model: toExampleUrl('/workflow/example.wf')
    },
    {
        name: 'Expression',
        grammar: expressionGrammar,
        model: expressionModel
    },
    {
        name: 'JSON',
        grammar: toExampleUrl('/json/json.tx'),
        model: toExampleUrl('/json/example1.json')
    },
    {
        name: 'pyFlies',
        grammar: toExampleUrl('/pyFlies/pyflies.tx'),
        model: toExampleUrl('/pyFlies/experiment.pf')
    },
    {
        name: 'IBM Rhapsody',
        grammar: toExampleUrl('/IBM_Rhapsody/rhapsody.tx'),
        model: toExampleUrl('/IBM_Rhapsody/LightSwitch.rpy')
    },
] as Omit<TextxExample, 'slug'>[]).map((example) => ({ ...example, slug: slugify(example.name) }));

/** Shown when the playground opens without a share link, ?example= or saved work. */
export const DEFAULT_EXAMPLE_SLUG = 'robot';

export const findExample = (slug: string | null) =>
    slug ? textxExamples.find((example) => example.slug === slug.toLowerCase()) : undefined;

/** Bundled examples have their code inline; the others are fetched from the textX repository. */
export const isBundledExample = (example: TextxExample) =>
    !example.grammar.startsWith('https://') && !example.model.startsWith('https://');

const fetchText = async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Could not load ${url} (HTTP ${res.status})`);
    return res.text();
};

export const getTextxExampleCode = async (example: TextxExample) => {
    const grammar = example.grammar.startsWith('https://') ? await fetchText(example.grammar) : example.grammar;
    const model = example.model.startsWith('https://') ? await fetchText(example.model) : example.model;
    return {
        grammar,
        model
    };
}

export default textxExamples;