import { useState } from "react";
import Header from "./components/header/Header";
import Playground from "./pages/Playground";
import CheatsheetPanel from "./components/cheatsheet/CheatsheetPanel";
import { EditorsProvider } from "./context/editorContext";
import { TextxWorkerProvider } from "./context/textxWorkerContext";

const CHEATSHEET_OPEN_KEY = 'textx-playground-cheatsheet-open';

// Whether the cheatsheet was open last time; storage can be unavailable (private mode, blocked site data).
function readCheatsheetOpen(): boolean {
  try {
    return localStorage.getItem(CHEATSHEET_OPEN_KEY) === 'true';
  } catch {
    return false;
  }
}

function App() {
  const [cheatsheetOpen, setCheatsheetOpen] = useState(readCheatsheetOpen);

  const changeCheatsheetOpen = (open: boolean) => {
    setCheatsheetOpen(open);
    try {
      localStorage.setItem(CHEATSHEET_OPEN_KEY, String(open));
    } catch {
      // Not remembered, which is fine.
    }
  };

  return (
    <div className="flex flex-col h-full text-[#262626] dark:text-[#ebebeb] bg-white dark:bg-gray-900">
      <EditorsProvider>
        <TextxWorkerProvider>
          <Header cheatsheetOpen={cheatsheetOpen} onToggleCheatsheet={() => changeCheatsheetOpen(!cheatsheetOpen)} />
          <div className="flex flex-row flex-1 min-h-0">
            <Playground />
            {cheatsheetOpen && <CheatsheetPanel onClose={() => changeCheatsheetOpen(false)} />}
          </div>
        </TextxWorkerProvider>
      </EditorsProvider>
    </div>
  )
}

export default App;
