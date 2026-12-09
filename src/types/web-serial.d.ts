interface SerialPort {
    readonly readable: ReadableStream<Uint8Array> | null;
    readonly writable: WritableStream<Uint8Array> | null;
    open(options: { baudRate: number }): Promise<void>;
    close(): Promise<void>;
}

interface Serial {
    getPorts(): Promise<SerialPort[]>;
    requestPort(options?: { filters?: unknown[] }): Promise<SerialPort>;
    addEventListener(
        type: "disconnect",
        listener: (event: Event & { target: SerialPort }) => void,
    ): void;
    removeEventListener(
        type: "disconnect",
        listener: (event: Event & { target: SerialPort }) => void,
    ): void;
}

interface Navigator {
    readonly serial: Serial;
}
