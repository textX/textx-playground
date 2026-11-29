import { useState } from "react";
import ConfirmationDialog from "../common/ConfirmationDialog";
import Dropdown from "../common/Dropdown";
import textxExamples, { TextxExample, getTextxExampleCode } from "../../utils/textxExamples";
import { useEditorsContext } from "../../context/editorContext";
import Spinner from "../common/Spinner";

/** An example to load, or BLANK to empty both editors. */
const BLANK = 'blank' as const;
type Choice = TextxExample | typeof BLANK;

export default function ExampleSelection() {
    const [choice, setChoice] = useState<Choice>();
    const [isLoading, setIsLoading] = useState(false);

    const { grammarEditor, modelEditor } = useEditorsContext()

    // Replacing the content is an ordinary edit: it is saved and clears ?example= from the URL.
    const confirm = async () => {
        if (!choice) return;
        if (choice === BLANK) {
            grammarEditor?.setValue('');
            modelEditor?.setValue('');
            return;
        }
        setIsLoading(true);
        try {
            const example = await getTextxExampleCode(choice);
            grammarEditor?.setValue(example.grammar);
            modelEditor?.setValue(example.model);
        } catch (error) {
            console.error(error);
            window.alert(`Could not load the ${choice.name} example. Check your connection and try again.`);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div>
            <Dropdown
                target={(
                    <div className="flex flex-row space-x-3 items-center">
                        {isLoading && <Spinner size="sm" />}
                        <span>Examples</span>
                    </div>
                )}
                items={[
                    { label: 'Start from scratch', action: () => setChoice(BLANK) },
                    ...textxExamples.map((example) => ({
                        label: example.name,
                        action: () => setChoice(example),
                    })),
                ]}
            />
            <ConfirmationDialog
                open={!!choice}
                title={choice === BLANK ? 'Start from scratch' : choice ? `Load ${choice.name} Example` : ''}
                message={choice === BLANK
                    ? "Both editors will be emptied and your current grammar and model will be lost. Continue?"
                    : "You will lose all the changes you made. Are you sure you want to load the example?"}
                onCancel={() => setChoice(undefined)}
                onConfirm={confirm}
            />
        </div>
    );
}
