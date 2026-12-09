import { useCallback, useEffect, useRef, useState } from "react";
import { useSerial } from "../hooks/useSerial";
import { appendLogLine } from "../utils/log";

const quickCommands = [
    { cmd: "nordic", label: "NORDIC 测试" },
    { cmd: "bootloader_jump", label: "进入刷机模式" },
    { cmd: "logqf open", label: "打开日志" },
    { cmd: "logqf close", label: "关闭日志" },
];

function stripAnsi(text: string) {
    return text
        .replace(/\x1B(?:[@-_]|\[[0-?]*[ -/]*[@-~])/g, "")
        .replace(/1DJ/g, "")
        .replace(/[\r]/g, "");
}

export default function ReceiverPage() {
    const [log, setLog] = useState("");
    const [input, setInput] = useState("");
    const [channel, setChannel] = useState("1");
    const [battery, setBattery] = useState<number | null>(null);
    const logRef = useRef<HTMLTextAreaElement>(null);

    const appendLog = useCallback((text: string) => {
        const ts = new Date().toLocaleTimeString("zh-CN", { hour12: false });
        setLog((previous) => appendLogLine(previous, `[${ts}] ${text}`));
    }, []);

    const onLine = useCallback(
        (line: string) => {
            const match = line.match(/battery-mark:(\d+)battery-mark/);
            if (match) {
                const percent = Math.max(0, Math.min(100, parseInt(match[1], 10)));
                setBattery(percent);
                appendLog(`[BATTERY] Current Power: ${percent}%`);
            }

            const clean = stripAnsi(line);
            if (!clean) return;
            setLog((previous) => appendLogLine(previous, clean));
        },
        [appendLog],
    );

    const { connected, open, close, send } = useSerial(onLine);

    useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [log]);

    const runCommand = async (cmd: string) => {
        if (!connected) {
            alert("请先连接串口");
            return;
        }
        try {
            await send(cmd);
            appendLog(`→ ${cmd}`);
        } catch (error) {
            console.log("send failed", error);
        }
    };

    const submitInput = () => {
        const cmd = input.trim();
        if (!cmd) return;
        void runCommand(cmd);
        setInput("");
    };

    const exportLog = () => {
        const blob = new Blob([log], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `uart-log-${new Date().toISOString().slice(0, 19).replace(/[:-]/g, "")}.txt`;
        anchor.click();
        URL.revokeObjectURL(url);
    };

    const batteryClass =
        battery === null ? "" : battery >= 60 ? "high" : battery >= 20 ? "medium" : "low";
    const batteryStatus =
        battery === null
            ? "等待查询…"
            : battery >= 60
              ? "电量充足 ✅"
              : battery >= 20
                ? "电量中等 ⚠️"
                : "电量不足 ❌ 请充电";

    return (
        <div className="layout">
            <aside className="sidebar">
                <section className="card">
                    <div className="card-head">
                        <span className="card-title">串口连接</span>
                        <span className={`status ${connected ? "status-on" : "status-off"}`}>
                            {connected ? "已连接" : "未连接"}
                        </span>
                    </div>
                    <button
                        id="connect"
                        className="btn btn-primary btn-block"
                        onClick={() => (connected ? void close() : void open(true))}
                    >
                        {connected ? "断开串口" : "连接串口"}
                    </button>
                </section>

                <section className="card">
                    <div className="card-head">
                        <span className="card-title">接收器地址</span>
                    </div>
                    <div className="radio-group">
                        {[
                            { value: "1", label: "地址 A" },
                            { value: "2", label: "地址 B" },
                        ].map(({ value, label }) => (
                            <label className="radio-pill" key={value}>
                                <input
                                    type="radio"
                                    name="channel"
                                    value={value}
                                    checked={channel === value}
                                    onChange={() => {
                                        setChannel(value);
                                        void runCommand(`channel ${value}`);
                                    }}
                                />
                                <span>{label}</span>
                            </label>
                        ))}
                    </div>
                </section>

                <section className="card battery-card">
                    <div className="card-head">
                        <span className="card-title">🔋 电池电量</span>
                        <span className="battery-percent">
                            {battery === null ? "--%" : `${battery}%`}
                        </span>
                    </div>
                    <div className="battery-body">
                        <div className="battery-icon">
                            <div
                                className={`battery-level ${batteryClass}`}
                                style={{ width: `${battery ?? 0}%` }}
                            />
                        </div>
                        <div className="battery-info">
                            <span className="battery-status">{batteryStatus}</span>
                        </div>
                    </div>
                    <button
                        className="cmd cmd-channel btn-block"
                        onClick={() => void runCommand("adc_measure")}
                    >
                        🔄 刷新电量
                    </button>
                </section>

                <section className="card">
                    <div className="card-head">
                        <span className="card-title">快捷命令</span>
                    </div>
                    <div className="cmd-grid">
                        {quickCommands.map(({ cmd, label }) => (
                            <button
                                key={cmd}
                                className="cmd cmd-system"
                                onClick={() => void runCommand(cmd)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </section>
            </aside>

            <main className="terminal-pane">
                <div className="terminal-bar">
                    <span className="terminal-title">终端输出</span>
                    <div className="terminal-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => setLog("")}>
                            清空
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={exportLog}>
                            导出
                        </button>
                    </div>
                </div>
                <textarea
                    id="log"
                    ref={logRef}
                    rows={20}
                    placeholder="等待串口数据…"
                    value={log}
                    readOnly
                />
                <div className="sendbar">
                    <input
                        id="input"
                        type="text"
                        placeholder="输入命令后回车发送…"
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") submitInput();
                        }}
                    />
                    <button id="send" className="btn btn-primary" onClick={submitInput}>
                        发送
                    </button>
                </div>
            </main>
        </div>
    );
}
