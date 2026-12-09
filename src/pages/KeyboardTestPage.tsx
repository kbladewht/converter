import { useEffect, useRef } from "react";
import { initKeyboardTest } from "./kbtest/controller";
import { keyboardTestMarkup } from "./kbtest/markup";

export default function KeyboardTestPage() {
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!rootRef.current) return;
        return initKeyboardTest(rootRef.current);
    }, []);

    return (
        <div
            ref={rootRef}
            className="kbtest-page"
            dangerouslySetInnerHTML={{ __html: keyboardTestMarkup }}
        />
    );
}
