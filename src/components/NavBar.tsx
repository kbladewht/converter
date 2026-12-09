import { useEffect, useState } from "react";

export type PageId = "webuart" | "receiver" | "shortcuts" | "p42" | "kbtest";

const items: { id: PageId; label: string }[] = [
    { id: "shortcuts", label: "⌨️ 键盘快捷键" },
    { id: "webuart", label: "🔌 有线转无线" },
    { id: "p42", label: "P42 帮助" },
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
                </nav>
                <div className="topbar-actions">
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
