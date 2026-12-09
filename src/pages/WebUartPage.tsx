import { useCallback, useEffect, useRef, useState } from "react";
import { useSerial } from "../hooks/useSerial";

const systemCommands = ["help", "reset", "dfu"];
const channelCommands = [
    { cmd: "channel 0", label: "USB" },
    { cmd: "channel 1", label: "蓝牙1" },
    { cmd: "channel 2", label: "蓝牙2" },
    { cmd: "channel 3", label: "蓝牙3" },
    { cmd: "channel 4", label: "2.4G" },
    { cmd: "channel ota", label: "OTA" },
    { cmd: "unpair", label: "删除配对" },
];

function stripAnsi(text: string) {
    return text
        .replace(/\x1B(?:[@-_]|\[[0-?]*[ -/]*[@-~])/g, "")
        .replace(/1DJ/g, "")
        .replace(/[\r]/g, "");
}

export default function WebUartPage() {
    const [log, setLog] = useState("");
    const [input, setInput] = useState("");
    const logRef = useRef<HTMLTextAreaElement>(null);

    const appendLog = useCallback((text: string) => {
        const ts = new Date().toLocaleTimeString("zh-CN", { hour12: false });
        setLog((previous) => `${previous}[${ts}] ${text}\n`);
    }, []);

    const onLine = useCallback((line: string) => {
        const clean = stripAnsi(line);
        if (!clean) return;
        setLog((previous) => (previous.length > 2000 ? "" : previous) + clean + "\n");
    }, []);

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

    return (
        <div className="layout webuart">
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
                        <span className="card-title">系统命令</span>
                    </div>
                    <div className="cmd-grid">
                        {systemCommands.map((cmd) => (
                            <button
                                key={cmd}
                                className="cmd cmd-system"
                                onClick={() => void runCommand(cmd)}
                            >
                                {cmd.toUpperCase()}
                            </button>
                        ))}
                    </div>
                </section>

                <section className="card">
                    <div className="card-head">
                        <span className="card-title">通道切换</span>
                    </div>
                    <div className="cmd-grid cmd-grid-channels">
                        {channelCommands.map(({ cmd, label }) => (
                            <button
                                key={cmd}
                                className="cmd cmd-channel"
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
