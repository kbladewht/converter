import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { marked } from "marked";
import guideMarkdown from "../../custumer_guide.md?raw";

export default function GuideButton() {
    const [open, setOpen] = useState(false);

    const html = useMemo(() => {
        const source = guideMarkdown.replace(
            /public\/guide\//g,
            `${import.meta.env.BASE_URL}guide/`,
        );
        return marked.parse(source, { async: false }) as string;
    }, []);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open]);

    return (
        <>
            <button
                type="button"
                className="guide-trigger"
                onClick={() => setOpen(true)}
            >
                帮助文档
            </button>

            {open && (
                <div
                    className="guide-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-label="客户使用指南"
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="guide-dialog"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="guide-dialog-head">
                            <span>帮助文档</span>
                            <button
                                type="button"
                                className="guide-close"
                                aria-label="关闭帮助文档"
                                onClick={() => setOpen(false)}
                            >
                                <X size={18} strokeWidth={2.2} aria-hidden="true" />
                            </button>
                        </div>
                        <div
                            className="guide-dialog-body"
                            dangerouslySetInnerHTML={{ __html: html }}
                        />
                    </div>
                </div>
            )}
        </>
    );
}
