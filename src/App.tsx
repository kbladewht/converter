import { match } from "ts-pattern";
import NavBar from "./components/NavBar";
import { useHashPage } from "./hooks/useHashPage";
import KeyboardTestPage from "./pages/KeyboardTestPage";
import ReceiverPage from "./pages/ReceiverPage";
import ShortcutsPage from "./pages/ShortcutsPage";
import WebUartPage from "./pages/WebUartPage";

export default function App() {
    const page = useHashPage();

    return (
        <>
            <NavBar current={page} />
            {match(page)
                .with("webuart", () => <WebUartPage />)
                .with("receiver", () => <ReceiverPage />)
                .with("shortcuts", () => <ShortcutsPage />)
                .with("kbtest", () => <KeyboardTestPage />)
                .exhaustive()}
        </>
    );
}
