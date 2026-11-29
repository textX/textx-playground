import { useCallback, useEffect, useState } from "react";
import { getInitialContent } from '../utils/playgroundContent';
import { usePlaygroundContent } from './usePlaygroundContent';
import Spinner from "../components/common/Spinner";
import Editor from "../components/editor/Editor";
import EditorStatusBar from "../components/editor/EditorStatusBar";
import VisualizeContent from '../components/editor/VisualizeContent';
import { EditorStatusType } from "../types/editorTypes";
import { useEditorsContext } from "../context/editorContext";
import { GRAMMAR_FILE_URI, initEditorServices, setSyntaxHighlighting, setupTextXLanguageClient } from "../utils/editorUtils";
import { useTextxWorkerContext } from '../context/textxWorkerContext';
import { instance } from "@viz-js/viz";
import Modal from '../components/common/Modal';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Dialog } from '@headlessui/react';

// min-w-0 / min-h-0 let the flex items shrink below Monaco's current size, so the editors follow the window.
const editorContainerClassNames = "flex flex-col flex-1 min-w-0 min-h-0";
const editorTitleClassNames = "flex flex-shrink-0 justify-between items-center h-10 px-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm font-medium text-gray-600 dark:text-gray-300";

const visualizationCanvasElementId = 'visualization-canvas';

function Playground() {
    const [editorServicesInitialized, setEditorServicesInitialized] = useState(false);
    const [textXInitialized, setTextXInitialized] = useState(false);
    const { setModelEditor, setGrammarEditor, modelEditor, grammarEditor, grammarStatus, setGrammarStatus, modelStatus, setModelStatus } = useEditorsContext();
    const [visulizationGraph, setVisualizationGraph] = useState<SVGSVGElement>();
    const [visualizationTitle, setVisualizationTitle] = useState('');

    const { textxWorkerRef } = useTextxWorkerContext();

    // Share link, ?example=, saved work or the default example (see utils/playgroundContent.ts).
    const [initialContent] = useState(getInitialContent);
    usePlaygroundContent(initialContent, grammarEditor, modelEditor);
    const grammarCode = initialContent.source === 'remote-example' ? '' : initialContent.grammar;
    const modelCode = initialContent.source === 'remote-example' ? '' : initialContent.model;

    useEffect(() => {
        initEditors();
    }, []);

    const initEditors = useCallback(async () => {
        await initEditorServices();
        setEditorServicesInitialized(true);
        initTextXWorker();
    }, []);


    const initTextXWorker = useCallback(async () => {
        const { worker, startedCallback } = await setupTextXLanguageClient();
        textxWorkerRef.current = worker;
        textxWorkerRef.current.addEventListener("message", (event) => {
            if (event.data?.type === 'textx-worker-started') {
                startedCallback();
                setTextXInitialized(true);
                setGrammarStatus(undefined);
                textxWorkerRef.current?.postMessage({
                    type: "parse-grammar",
                    languageId: 'textx',
                });
            }
            if (event.data?.type === 'grammar-parsed') {
                setSyntaxHighlighting(event.data.languageId, JSON.parse(event.data.grammarInfo));
            }
            if (event.data?.method === "textDocument/publishDiagnostics") {
                updateEditorStatuses(event.data.params);
            }
            if (event.data?.type === 'grammar-visualized') {
                setVisualizationTitle('Grammar');
                instance().then(viz => {
                    const vizGraph = viz.renderSVGElement(event.data?.data);
                    setVisualizationGraph(vizGraph);
                });
            }
            if (event.data?.type === 'model-visualized') {
                setVisualizationTitle('Model');
                instance().then(viz => {
                    const vizGraph = viz.renderSVGElement(event.data?.data);
                    setVisualizationGraph(vizGraph);
                });
            }
        });
    }, []);

    useEffect(() => {
        if (visulizationGraph) {
            setTimeout(() => {
                document.getElementById(visualizationCanvasElementId)?.appendChild(visulizationGraph);
            }, 10);
        }
    }, [visulizationGraph]);

    const updateEditorStatuses = useCallback((diagnosticsParams: any) => {
        const { uri, diagnostics } = diagnosticsParams;
        const diagnostic = diagnostics?.[0];
        if (uri === GRAMMAR_FILE_URI) {
            if (diagnostic) {
                const isError = diagnostic.severity === 1;
                const { message } = diagnostic;
                setGrammarStatus({
                    type: isError ? EditorStatusType.ERROR : EditorStatusType.INFO,
                    message: message
                });
            } else {
                setGrammarStatus(undefined);
            }
        } else {
            if (diagnostic) {
                const isError = diagnostic.severity === 1;
                const { message, range } = diagnostic;
                setModelStatus({
                    type: isError ? EditorStatusType.ERROR : EditorStatusType.INFO,
                    position: [range.start.line, range.start.character],
                    message: message
                });
            } else {
                setModelStatus(undefined);
            }
        }
    }, []);

    useEffect(() => {
        if (!textXInitialized) return;

        if (!grammarStatus && grammarEditor?.getValue() !== "") {
            setGrammarStatus({
                type: EditorStatusType.SUCCESS,
                message: "Grammar is valid"
            });
            textxWorkerRef.current?.postMessage({
                type: "parse-grammar",
                languageId: 'demo',
                grammar: grammarEditor?.getValue()
            });
        }

        if (!modelStatus && modelEditor?.getValue() !== "" && grammarStatus?.type === EditorStatusType.SUCCESS) {
            setModelStatus({
                type: EditorStatusType.SUCCESS,
                message: "Model is valid"
            })
        }
    }, [grammarStatus, modelStatus, modelEditor, grammarEditor, textXInitialized]);


    return (
        // Side by side from md up, stacked on narrow screens.
        <div className="flex flex-col md:flex-row flex-1 min-h-0 min-w-0">
            <div className={editorContainerClassNames}>
                <div className={editorTitleClassNames}>
                    <span>Language Grammar</span>
                    <VisualizeContent type="grammar" />
                </div>
                <div className="flex flex-col flex-1 min-h-0">
                    {editorServicesInitialized ? (
                        <>
                            <Editor
                                languageId={'textx'}
                                languageExtension={'tx'}
                                fileName={'grammar'}
                                defaultCode={grammarCode}
                                onInitialized={(editor) => setGrammarEditor(editor)}
                                className={'flex-1 min-h-0'}
                            />
                            <EditorStatusBar status={grammarStatus} />
                        </>
                    ) : (
                        <div className="flex flex-1 items-center justify-center">
                            <Spinner />
                        </div>
                    )}
                </div>
            </div>
            <div className={`${editorContainerClassNames} border-t md:border-t-0 md:border-l border-gray-200 dark:border-gray-800`}>
                <div className={editorTitleClassNames}>
                    <span>Model (Program)</span>
                    <VisualizeContent type="model" />
                </div>
                <div className="flex flex-col flex-1 min-h-0">
                    {editorServicesInitialized ? (
                        <>
                            <Editor
                                languageId={'demo'}
                                languageExtension={'demo'}
                                fileName={'model'}
                                defaultCode={modelCode}
                                onInitialized={(editor) => setModelEditor(editor)}
                                className={'flex-1 min-h-0'}
                            />
                            <EditorStatusBar status={modelStatus} />
                        </>
                    ) : (
                        <div className="flex flex-1 items-center justify-center">
                            <Spinner />
                        </div>
                    )}
                </div>
            </div>
            <Modal
                open={!!visulizationGraph}
                onClose={() => setVisualizationGraph(undefined)}
            >
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-800">
                    <Dialog.Title as="h3" className="text-base font-semibold text-gray-900 dark:text-white">
                        {visualizationTitle} visualization
                    </Dialog.Title>
                    <button
                        type="button"
                        onClick={() => setVisualizationGraph(undefined)}
                        className="rounded-md p-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                        aria-label="Close"
                    >
                        <XMarkIcon className="w-5 h-5 stroke-2" />
                    </button>
                </div>
                {/* Graphviz draws black on white, so the graph keeps a white canvas in dark mode too. */}
                <div className="p-5">
                    <div id={visualizationCanvasElementId} className='flex justify-center overflow-auto max-h-[75vh] rounded-md bg-white p-3' />
                </div>
            </Modal>
        </div>
    )
}

export default Playground;