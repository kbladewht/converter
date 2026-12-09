import { useEffect, useState } from "react";
import type { PageId } from "../components/NavBar";

const pages: PageId[] = ["webuart", "receiver", "shortcuts", "p42", "kbtest"];

export function pageFromHash(hash: string): PageId {
    const value = hash.replace(/^#\/?/, "").replace(/\.html$/, "");
    return pages.includes(value as PageId) ? (value as PageId) : "webuart";
}

export function useHashPage(): PageId {
    const [page, setPage] = useState<PageId>(() => pageFromHash(window.location.hash));

    useEffect(() => {
        const onHashChange = () => setPage(pageFromHash(window.location.hash));
        window.addEventListener("hashchange", onHashChange);
        if (!window.location.hash) window.location.hash = "#/webuart";
        return () => window.removeEventListener("hashchange", onHashChange);
    }, []);

    return page;
}
