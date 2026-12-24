import { useCallback, useEffect, useRef, useState } from "react";
import { Bluetooth, Cable, Check, ChevronDown, RadioTower, RotateCcw, Usb, X } from "lucide-react";
import GuideButton from "../components/GuideButton";
import { useSerial } from "../hooks/useSerial";
import { appendLogLine } from "../utils/log";

const systemCommands = [
    { cmd: "help", label: "HELP", description: "查看可用命令" },
    { cmd: "reset", label: "RESET", description: "重新启动设备" },
    { cmd: "dfu", label: "DFU", description: "进入固件更新模式" },
];
const latencyLogCommands = [
    { cmd: "latency_log on", label: "开启鼠标延迟日志" },
    { cmd: "latency_log off", label: "关闭鼠标延迟日志" },
];
const channelCommands = [
    { cmd: "channel 0", label: "USB", icon: Usb },
    { cmd: "channel 1", label: "蓝牙1", icon: Bluetooth },
    { cmd: "channel 2", label: "蓝牙2", icon: Bluetooth },
    { cmd: "channel 3", label: "蓝牙3", icon: Bluetooth },
    { cmd: "channel 4", label: "2.4G", icon: RadioTower },
    { cmd: "channel 5", label: "Unify2.4G", icon: RadioTower },
    { cmd: "channel ota", label: "OTA", icon: RotateCcw },
    { cmd: "unpair", label: "删除配对", icon: X },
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
    const [deviceIdRequested, setDeviceIdRequested] = useState(false);
    const [activated, setActivated] = useState(false);
    const [mode, setMode] = useState<"direct" | "mapping" | null>(null);
    const [activeChannel, setActiveChannel] = useState("");
    const [mouseInterval, setMouseInterval] = useState("");
    const [channelExpanded, setChannelExpanded] = useState(false);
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
        const channelMatch = clean.match(/\bchannel(?:\s*[:=]\s*|\s+)(0|1|2|3|4|5|ota)\b/i);
        if (channelMatch) setActiveChannel(channelMatch[1].toLowerCase());
        const wirelessMatch = clean.match(/\bwireless\s*[:=]\s*([^\s]+)/i);
        if (!channelMatch && wirelessMatch) {
            const value = wirelessMatch[1].toUpperCase().replace(/[^A-Z0-9._]/g, "");
            const ble = value.match(/^BLE([1-3])$/);
            if (ble) {
                setActiveChannel(ble[1]);
            } else if (value === "USB") {
                setActiveChannel("0");
            } else if (value === "OTA") {
                setActiveChannel("ota");
            } else if (value === "2.4G" || value === "24G" || value === "RADIO") {
                setActiveChannel("4");
            } else if (
                value === "UNIFY_RADIO" ||
                value === "UNIFYRADIO" ||
                value === "UNIFY" ||
                value === "UNIFY24G"
            ) {
                setActiveChannel("5");
            }
        }
        const mouseIntervalMatch = clean.match(/\bmouse_interval(?:_ms)?(?:\s*[:=]\s*|\s+)(\d+)(?:\s*ms)?\b/i);
        if (mouseIntervalMatch) {
            const interval = Number(mouseIntervalMatch[1]);
            if (interval >= 0 && interval <= 10) setMouseInterval(String(interval));
        }
        setLog((previous) => appendLogLine(previous, clean));
    }, []);

    const { connected, open, close, send } = useSerial(onLine);

    
    useEffect(() => {
        if (!connected) {
            setActiveChannel("");
            setMouseInterval("");
        }
    }, [connected]);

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
            if (cmd.startsWith("channel ")) {
                setActiveChannel(cmd.slice("channel ".length));
            }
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
        setDeviceIdRequested(true);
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
        <div className="webuart-page">
            <header className="webuart-header">
                <div className="webuart-heading">
                    <span className="webuart-heading-icon" aria-hidden="true">
                        <Cable size={22} strokeWidth={2} />
                    </span>
                    <div>
                        <h1>有线转无线</h1>
                        <p>串口连接、设备管理与通道切换</p>
                    </div>
                </div>
                <div className="webuart-header-meta" aria-label="工具信息">
                    <span>本地工具</span>
                    <span>Web Serial</span>
                    <GuideButton />
                </div>
            </header>

            <div className="layout webuart">
                <aside className="sidebar">
                    <section className="card serial-card">
                        <div className="card-head serial-card-head">
                            <span className="card-title">串口连接</span>
                            <span className={`serial-status ${connected ? "serial-status-connected" : "serial-status-disconnected"}`}>
                                <span className="serial-status-dot" aria-hidden="true" />
                                <span>{connected ? "已连接" : "未连接"}</span>
                            </span>
                            <button
                                id="connect"
                                className={`btn btn-primary serial-connect-button ${connected ? "" : "serial-connect-ready"}`}
                                title={connected ? "断开串口" : "点击连接串口"}
                                aria-label={connected ? "断开串口" : "点击连接串口"}
                                onClick={() => (connected ? void close() : void open())}
                            >
                                {connected ? (
                                    <X size={17} strokeWidth={2.4} aria-hidden="true" />
                                ) : (
                                    <Cable size={18} strokeWidth={2.2} aria-hidden="true" />
                                )}
                            </button>
                        </div>
                    </section>

                    <section className="card device-id-card">
                        <div className="card-head">
                            <span className="card-title">设备 ID</span>
                            <button className="device-id-action" onClick={readDeviceId}>获取设备 ID</button>
                        </div>
                        {deviceIdRequested && (
                            <div className="device-id" title="激活设备 ID">{deviceId || "--"}</div>
                        )}
                    </section>

                    <section className="card system-command-card">
                        <div className="card-head"><span className="card-title">系统命令</span></div>
                        <div className="system-command-list">
                            {systemCommands.map(({ cmd, label, description }) => (
                                <button
                                    key={cmd}
                                    className="system-command"
                                    title={description}
                                    aria-label={`${label}：${description}`}
                                    onClick={() => void runCommand(cmd)}
                                >
                                    <span className="system-command-label">{label}</span>
                                </button>
                            ))}
                        </div>
                        <div className="latency-log-setting">
                            <span className="latency-log-title">日志设置</span>
                            <div className="latency-log-grid">
                                {latencyLogCommands.map(({ cmd, label }) => (
                                    <button
                                        key={cmd}
                                        className="cmd cmd-system latency-log-button"
                                        onClick={() => void runCommand(cmd)}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <label className="mouse-interval-setting">
                                <span className="latency-log-title">鼠标发送间隔</span>
                                <select
                                    className="mouse-interval-select"
                                    value={mouseInterval}
                                    onChange={(event) => {
                                        const interval = event.target.value;
                                        setMouseInterval(interval);
                                        if (interval !== "") void runCommand(`mouse_interval ${interval}`);
                                    }}
                                >
                                    <option value="" disabled>选择间隔</option>
                                    {Array.from({ length: 11 }, (_, interval) => (
                                        <option key={interval} value={interval}>{interval} ms</option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </section>

                    <section className="card">
                        <div className="card-head"><span className="card-title">键盘模式</span></div>
                        <div className="cmd-grid mode-command-grid">
                            {modeCommands.map(({ cmd, label }) => {
                                const selected = mode === cmd;
                                return (
                                    <button
                                        key={cmd}
                                        className={`cmd cmd-system ${selected ? "mode-selected" : ""}`}
                                        aria-pressed={selected}
                                        onClick={() => void runCommand(cmd)}
                                    >
                                        <span>{label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <section className="card channel-card">
                        <div className="card-head channel-card-head">
                            <button
                                className="channel-card-toggle"
                                type="button"
                                aria-expanded={channelExpanded}
                                aria-controls="channel-command-list"
                                onClick={() => setChannelExpanded((expanded) => !expanded)}
                            >
                                <span className="card-title">通道切换</span>
                                <ChevronDown
                                    className={channelExpanded ? "channel-toggle-icon channel-toggle-icon-open" : "channel-toggle-icon"}
                                    size={16}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                        {channelExpanded && (
                            <div id="channel-command-list" className="cmd-grid cmd-grid-channels">
                                {channelCommands.map(({ cmd, label, icon: ChannelIcon }) => {
                                    const channelValue = cmd.startsWith("channel ") ? cmd.slice("channel ".length) : cmd;
                                    const selected = activeChannel === channelValue;
                                    return (
                                        <button
                                            key={cmd}
                                            className={`cmd cmd-channel ${selected ? "channel-selected" : ""}`}
                                            aria-pressed={selected}
                                            onClick={() => void runCommand(cmd)}
                                        >
                                            <ChannelIcon className="channel-icon" size={16} strokeWidth={2.2} aria-hidden="true" />
                                            <span>{label}</span>
                                            {selected && <Check className="channel-check" size={15} strokeWidth={2.6} aria-hidden="true" />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </aside>

                <main className="terminal-pane">
                    <div className="terminal-bar">
                        <span className="terminal-title">终端输出</span>
                        <div className="terminal-actions">
                            <button className="btn btn-ghost btn-sm" onClick={() => setLog("")}>清空</button>
                            <button className="btn btn-ghost btn-sm" onClick={exportLog}>导出</button>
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
                            <button id="activate" className="btn btn-primary" onClick={activate}>激活</button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
