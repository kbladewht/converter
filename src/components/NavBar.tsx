import { useEffect, useState } from "react";

export type PageId = "webuart" | "receiver" | "kbtest";

const items: { id: PageId; label: string }[] = [
    { id: "webuart", label: "🔌 有线转无线" },
    { id: "receiver", label: "接收器驱动" },
    { id: "kbtest", label: "按键测试" },
];

const THEME_KEY = "converter-theme";

export default function NavBar({ current }: { current: PageId }) {
    const [light, setLight] = useState(() => localStorage.getItem(THEME_KEY) === "light");

    useEffect(() => {
        document.body.classList.toggle("light-theme", light);
        localStorage.setItem(THEME_KEY, light ? "light" : "dark");
    }, [light]);

    return (
        <header className="topbar">
            <div className="topbar-inner">
                <div className="brand">
                    <span className="brand-dot" />
                    <span className="brand-name">HID Wireless</span>
                    <span className="brand-sub">Converter</span>
                </div>
                <nav className="topnav">
                    {items.map((item) => (
                        <a
                            key={item.id}
                            href={`#/${item.id}`}
                            className={current === item.id ? "active" : undefined}
                        >
                            {item.label}
                        </a>
                    ))}
                    <a
                        href={`${import.meta.env.BASE_URL}guide/index.html`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        帮助文档
                    </a>
                </nav>
                <div className="topbar-actions">
                    <a
                        className="topbar-github"
                        href="https://github.com/kbladewht/converter"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="GitHub 开源地址"
                    >
                        GitHub
                    </a>
                    <button
                        id="themeToggle"
                        className="icon-btn"
                        title="切换主题"
                        onClick={() => setLight((value) => !value)}
                    >
                        {light ? "☀️" : "🌙"}
                    </button>
                </div>
            </div>
        </header>
    );
}
