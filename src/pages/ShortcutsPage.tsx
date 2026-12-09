const shortcuts = [
    { desc: "切换到 USB", combo: "FN + U" },
    { desc: "切换到 BLE1", combo: "FN + Q" },
    { desc: "切换到 BLE2", combo: "FN + W" },
    { desc: "切换到 BLE3", combo: "FN + E" },
    { desc: "切换到 2.4G", combo: "FN + R" },
    { desc: "切换到 OTA", combo: "FN + O" },
    { desc: "刷机", combo: "FN + ESC" },
    { desc: "删除配对", combo: "FN + DEL" },
];

export default function ShortcutsPage() {
    return (
        <main className="shortcuts-page">
            <h1>⌨️ 快捷键对照表</h1>
            <div className="subtitle">FN + 组合键快速切换通道</div>

            <div className="shortcut-table">
                {shortcuts.map(({ desc, combo }) => {
                    const [modifier, key] = combo.split(" + ");
                    return (
                        <div className="table-row" key={combo}>
                            <span className="desc">{desc}</span>
                            <span className="key-combo">
                                <span className="key-fn">{modifier}</span> + {key}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="footer-note">提示：FN = MO(1) 默认=右Shift或者右ALT</div>
        </main>
    );
}
