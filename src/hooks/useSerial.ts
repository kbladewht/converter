import { useEffect, useRef, useState } from "react";

type LineHandler = (line: string) => void;

const BAUD_RATE = 115200;

export function useSerial(onLine?: LineHandler) {
    const [connected, setConnected] = useState(false);
    const [connecting, setConnecting] = useState(false);

    const portRef = useRef<SerialPort | null>(null);
    const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
    const writerRef = useRef<WritableStreamDefaultWriter<Uint8Array> | null>(null);
    const bufferRef = useRef("");
    const onLineRef = useRef(onLine);
    const timerRef = useRef<number | null>(null);
    const connectingRef = useRef(false);
    const disposedRef = useRef(false);
    const autoReconnectRef = useRef(true);

    onLineRef.current = onLine;

    const clearTimer = () => {
        if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    const release = async () => {
        try {
            if (readerRef.current) {
                await readerRef.current.cancel();
                readerRef.current.releaseLock();
            }
        } catch (error) {
            console.log("reader release failed", error);
        }
        try {
            writerRef.current?.releaseLock();
        } catch (error) {
            console.log("writer release failed", error);
        }
        try {
            if (portRef.current) await portRef.current.close();
        } catch (error) {
            console.log("port close failed", error);
        }
        readerRef.current = null;
        writerRef.current = null;
        portRef.current = null;
    };

    const scheduleReconnect = () => {
        if (disposedRef.current || !autoReconnectRef.current || timerRef.current !== null) return;
        if (!("serial" in navigator)) return;
        timerRef.current = window.setInterval(() => {
            if (portRef.current || connectingRef.current) {
                clearTimer();
                return;
            }
            void open(false, false);
        }, 1000);
    };

    const readLoop = async () => {
        const reader = readerRef.current;
        if (!reader) return;

        const decoder = new TextDecoder();
        try {
            while (!disposedRef.current && readerRef.current === reader) {
                const { value, done } = await reader.read();
                if (done) break;
                if (!value) continue;

                bufferRef.current += decoder.decode(value, { stream: true });
                let index = bufferRef.current.indexOf("\n");
                while (index >= 0) {
                    const line = bufferRef.current.slice(0, index);
                    bufferRef.current = bufferRef.current.slice(index + 1);
                    onLineRef.current?.(line);
                    index = bufferRef.current.indexOf("\n");
                }
            }
        } catch (error) {
            console.log("UART disconnected", error);
        }

        if (!disposedRef.current && portRef.current) {
            await release();
            setConnected(false);
            scheduleReconnect();
        }
    };

    const open = async (forceSelect = false, allowPrompt = true) => {
        if (connectingRef.current || disposedRef.current || !("serial" in navigator)) return;

        connectingRef.current = true;
        setConnecting(true);
        clearTimer();
        autoReconnectRef.current = true;

        try {
            const ports = forceSelect ? [] : await navigator.serial.getPorts();
            if (ports.length === 0 && !forceSelect && !allowPrompt && !portRef.current) return;
            const port = portRef.current ?? (ports.length > 0 && !forceSelect
                ? ports[0]
                : await navigator.serial.requestPort());

            await port.open({ baudRate: BAUD_RATE });
            portRef.current = port;
            writerRef.current = port.writable?.getWriter() ?? null;
            readerRef.current = port.readable?.getReader() ?? null;
            bufferRef.current = "";
            setConnected(true);
            void readLoop();
        } catch (error) {
            console.log("open uart fail", error);
            await release();
            setConnected(false);
            scheduleReconnect();
        } finally {
            connectingRef.current = false;
            setConnecting(false);
        }
    };

    const close = async () => {
        autoReconnectRef.current = false;
        clearTimer();
        await release();
        setConnected(false);
    };

    const send = async (cmd: string) => {
        if (!writerRef.current) throw new Error("串口未连接");
        await writerRef.current.write(new TextEncoder().encode(`${cmd}\n`));
    };

    useEffect(() => {
        disposedRef.current = false;
        if (!("serial" in navigator)) return;

        const onDisconnect = (event: Event & { target: SerialPort }) => {
            if (event.target !== portRef.current) return;
            void release().then(() => {
                setConnected(false);
                scheduleReconnect();
            });
        };
        navigator.serial.addEventListener("disconnect", onDisconnect);

        void open(false, false);

        return () => {
            disposedRef.current = true;
            navigator.serial.removeEventListener("disconnect", onDisconnect);
            clearTimer();
            void release();
        };
    }, []);

    return { connected, connecting, open, close, send };
}
