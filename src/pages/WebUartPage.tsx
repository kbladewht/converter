import { useCallback, useEffect, useRef, useState } from "react";
import { useSerial } from "../hooks/useSerial";
import { appendLogLine } from "../utils/log";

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
const modeCommands = [
    { cmd: "direct", label: "按键直通" },
    { cmd: "mapping", label: "映射模式" },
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
    const [deviceId, setDeviceId] = useState("");
    const [activated, setActivated] = useState(false);
    const [mode, setMode] = useState<"direct" | "mapping" | null>(null);
    const logRef = useRef<HTMLTextAreaElement>(null);

    const appendLog = useCallback((text: string) => {
        const ts = new Date().toLocaleTimeString("zh-CN", { hour12: false });
        setLog((previous) => appendLogLine(previous, `[${ts}] ${text}`));
    }, []);

    const onLine = useCallback((line: string) => {
        const clean = stripAnsi(line);
        if (!clean) return;
        const idMatch = clean.match(/device_id=([^\s]+)/);
        if (idMatch) setDeviceId(idMatch[1]);
        const activationMatch = clean.match(/activation=([^\s]+)/);
        if (activationMatch) setActivated(activationMatch[1] === "active");
        const modeMatch = clean.match(/mode=([^\s]+)/);
        if (modeMatch && (modeMatch[1] === "direct" || modeMatch[1] === "mapping")) {
            setMode(modeMatch[1]);
        }
        setLog((previous) => appendLogLine(previous, clean));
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

    const activate = () => {
        const signature = input.trim();
        if (!signature) return;
        void runCommand(`ACTIVATE ${signature}`);
        setInput("");
    };

    const readDeviceId = () => {
        if (!connected) {
            alert("请先连接串口");
            return;
        }
        void runCommand("ID");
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
                        <span className="card-title">设备 ID</span>
                    </div>
                    <div className="device-id" title="激活设备 ID">
                        {deviceId || "--"}
                    </div>
                    <button className="cmd cmd-system btn-block" onClick={readDeviceId}>
                        获取设备 ID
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
                        <span className="card-title">键盘模式</span>
                    </div>
                    <div className="cmd-grid">
                        {modeCommands.map(({ cmd, label }) => (
                            <button
                                key={cmd}
                                className={`cmd cmd-system ${mode === cmd ? "cmd-active" : ""}`}
                                onClick={() => void runCommand(cmd)}
                            >
                                {label}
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
                {activated ? (
                    <div className="activation-banner">Activated</div>
                ) : (
                    <div className="sendbar">
                        <input
                            id="input"
                            type="text"
                            placeholder="输入激活签名后回车激活…"
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") activate();
                            }}
                        />
                        <button id="activate" className="btn btn-primary" onClick={activate}>
                            激活
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}
