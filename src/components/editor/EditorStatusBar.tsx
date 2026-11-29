import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { EditorStatus, EditorStatusType } from "../../types/editorTypes";
import Spinner from "../common/Spinner";

const statusBarClassNames = "flex flex-shrink-0 px-4 py-1.5 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-xs font-medium text-gray-600 dark:text-gray-300";

type Props = {
    status?: EditorStatus;
}

const EditorStatusBar = ({ status }: Props) => {
    return (
        <div className={statusBarClassNames}>
            <div className="flex flex-row flex-1 items-center space-x-2 h-5">
                {status?.type && getStatusIcon(status.type)}
                {status?.position && <span className="flex-shrink-0">({status.position[0] + 1}, {status.position[1] + 1})</span>}
                <span className="flex-1 min-w-0 truncate" title={status?.message}>{status?.message}</span>
            </div>
        </div>
    )
}

const getStatusIcon = (statusType: EditorStatusType) => {
    switch(statusType) {
        case EditorStatusType.LOADING:
            return <Spinner size="sm" />;
        case EditorStatusType.ERROR:
            return <XCircleIcon className="w-4 h-4 text-red-500" />;
        case EditorStatusType.SUCCESS:
            return <CheckCircleIcon className="w-4 h-4 text-green-600 dark:text-green-500" />;
        default:
            return null;
    }
}

export default EditorStatusBar;