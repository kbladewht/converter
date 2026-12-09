type SoundName = "classic" | "mechanical" | "thock" | "clicky" | "soft" | "retro" | "off";

interface SoundPreset {
    clickFreq: number;
    endFreq: number;
    clickGain: number;
    bodyFreq: number;
    bodyEnd: number;
    bodyGain: number;
    duration: number;
    noise: number;
}

const soundPresets: Record<Exclude<SoundName, "off">, SoundPreset> = {
    classic: {
        clickFreq: 1450, endFreq: 500, clickGain: 0.14,
        bodyFreq: 190, bodyEnd: 80, bodyGain: 0.055, duration: 0.035, noise: 0.035,
    },
    mechanical: {
        clickFreq: 1750, endFreq: 600, clickGain: 0.19,
        bodyFreq: 160, bodyEnd: 65, bodyGain: 0.09, duration: 0.045, noise: 0.045,
    },
    thock: {
        clickFreq: 850, endFreq: 250, clickGain: 0.07,
        bodyFreq: 105, bodyEnd: 48, bodyGain: 0.2, duration: 0.075, noise: 0.025,
    },
    clicky: {
        clickFreq: 2600, endFreq: 900, clickGain: 0.28,
        bodyFreq: 220, bodyEnd: 90, bodyGain: 0.055, duration: 0.032, noise: 0.09,
    },
    soft: {
        clickFreq: 650, endFreq: 200, clickGain: 0.035,
        bodyFreq: 150, bodyEnd: 70, bodyGain: 0.07, duration: 0.055, noise: 0.015,
    },
    retro: {
        clickFreq: 1900, endFreq: 300, clickGain: 0.16,
        bodyFreq: 300, bodyEnd: 100, bodyGain: 0.06, duration: 0.04, noise: 0.06,
    },
};

function getKeyType(code: string): "space" | "enter" | "large" | "normal" {
    if (code === "Space") return "space";
    if (code === "Enter" || code === "NumpadEnter") return "enter";
    if (code === "Backspace" || code === "ShiftLeft" || code === "ShiftRight") return "large";
    return "normal";
}

function getKeyName(event: KeyboardEvent): string {
    if (event.code === "Space") return "Space";
    if (event.key.length === 1) return event.key.toUpperCase();
    return event.key;
}

export function initKeyboardTest(root: HTMLElement): () => void {
    const keys = new Map<string, HTMLElement>();
    root.querySelectorAll<HTMLElement>(".key[data-code]").forEach((key) => {
        const code = key.dataset.code;
        if (code) keys.set(code, key);
    });

    const pressedKeys = new Set<string>();
    const testedKeys = new Set<string>();
    let pressCount = 0;
    let audioContext: AudioContext | null = null;
    let soundType: SoundName = "classic";

    const find = (id: string) => root.querySelector<HTMLElement>(`#${id}`);
    const setText = (id: string, value: string) => {
        const node = find(id);
        if (node) node.textContent = value;
    };

    const initAudio = () => {
        if (!audioContext) {
            const AudioCtor =
                window.AudioContext ??
                (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (!AudioCtor) return;
            audioContext = new AudioCtor();
        }
        if (audioContext.state === "suspended") void audioContext.resume();
    };

    const playKeySound = (code = "KeyA") => {
        if (soundType === "off") return;
        initAudio();
        const ctx = audioContext;
        const preset = soundPresets[soundType as Exclude<SoundName, "off">];
        if (!ctx || !preset) return;

        let multiplier = 1;
        const keyType = getKeyType(code);
        if (keyType === "large") multiplier = 0.82;
        if (keyType === "enter") multiplier = 0.72;
        if (keyType === "space") multiplier = 0.55;

        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = soundType === "thock" ? "triangle" : "square";
        osc.frequency.setValueAtTime(preset.clickFreq * multiplier, now);
        osc.frequency.exponentialRampToValueAtTime(
            Math.max(40, preset.endFreq * multiplier), now + preset.duration,
        );
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(preset.clickGain * multiplier, now + 0.001);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + preset.duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + preset.duration + 0.005);

        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = "triangle";
        body.frequency.setValueAtTime(preset.bodyFreq * multiplier, now);
        body.frequency.exponentialRampToValueAtTime(
            Math.max(25, preset.bodyEnd * multiplier), now + preset.duration,
        );
        bodyGain.gain.setValueAtTime(0.0001, now);
        bodyGain.gain.exponentialRampToValueAtTime(preset.bodyGain * multiplier, now + 0.001);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + preset.duration);
        body.connect(bodyGain);
        bodyGain.connect(ctx.destination);
        body.start(now);
        body.stop(now + preset.duration + 0.005);

        if (preset.noise > 0) {
            const bufferSize = Math.floor(ctx.sampleRate * 0.025);
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

            const noise = ctx.createBufferSource();
            const noiseGain = ctx.createGain();
            noise.buffer = buffer;
            noiseGain.gain.setValueAtTime(preset.noise * multiplier, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
            noise.connect(noiseGain);
            noiseGain.connect(ctx.destination);
            noise.start(now);
        }
    };

    const updateStatus = () => {
        setText("testedCount", String(testedKeys.size));
        setText("totalCount", String(keys.size));
        setText("pressCount", String(pressCount));
        setText("pressedCount", String(pressedKeys.size));
    };

    const updateInfo = (event: KeyboardEvent) => {
        setText("lastKey", getKeyName(event));
        setText("eventCode", event.code);
        setText("eventKey", event.key);
        setText("eventInfo", `keyCode=${event.keyCode}, repeat=${event.repeat}`);
    };

    const onKeyDown = (event: KeyboardEvent) => {
        event.preventDefault();
        event.stopPropagation();

        if (!pressedKeys.has(event.code)) {
            pressedKeys.add(event.code);
            testedKeys.add(event.code);
            pressCount++;
            playKeySound(event.code);
        }

        keys.get(event.code)?.classList.add("pressed", "tested");
        updateInfo(event);
        updateStatus();
    };

    const onKeyUp = (event: KeyboardEvent) => {
        event.preventDefault();
        event.stopPropagation();
        pressedKeys.delete(event.code);
        keys.get(event.code)?.classList.remove("pressed");
        updateStatus();
    };

    const keyListeners: { key: HTMLElement; down: EventListener; up: EventListener; leave: EventListener }[] = [];
    keys.forEach((key) => {
        const down: EventListener = () => {
            const code = key.dataset.code;
            if (!code) return;
            testedKeys.add(code);
            pressCount++;
            key.classList.add("pressed", "tested");
            playKeySound(code);
            setText("lastKey", key.textContent?.trim() ?? "");
            updateStatus();
        };
        const up: EventListener = () => key.classList.remove("pressed");
        const leave: EventListener = () => key.classList.remove("pressed");

        key.addEventListener("mousedown", down);
        key.addEventListener("mouseup", up);
        key.addEventListener("mouseleave", leave);
        keyListeners.push({ key, down, up, leave });
    });

    const onBlur = () => {
        pressedKeys.clear();
        root.querySelectorAll(".pressed").forEach((key) => key.classList.remove("pressed"));
        updateStatus();
    };

    const soundSelect = find("soundType") as HTMLSelectElement | null;
    const onSoundChange = (event: Event) => {
        soundType = (event.target as HTMLSelectElement).value as SoundName;
        initAudio();
    };
    soundSelect?.addEventListener("change", onSoundChange);

    const testSoundButton = find("testSound");
    const onTestSound = () => playKeySound("KeyA");
    testSoundButton?.addEventListener("click", onTestSound);

    const resetButton = find("resetButton");
    const onReset = () => {
        testedKeys.clear();
        pressedKeys.clear();
        pressCount = 0;
        root.querySelectorAll(".key").forEach((key) => key.classList.remove("pressed", "tested"));
        setText("lastKey", "等待按键");
        setText("eventCode", "-");
        setText("eventKey", "-");
        setText("eventInfo", "-");
        updateStatus();
    };
    resetButton?.addEventListener("click", onReset);

    const onPointerDown = () => initAudio();
    document.addEventListener("pointerdown", onPointerDown, { once: true });
    document.addEventListener("keydown", onKeyDown, { capture: true });
    document.addEventListener("keyup", onKeyUp, { capture: true });
    window.addEventListener("blur", onBlur);

    updateStatus();

    return () => {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown, { capture: true });
        document.removeEventListener("keyup", onKeyUp, { capture: true });
        window.removeEventListener("blur", onBlur);
        soundSelect?.removeEventListener("change", onSoundChange);
        testSoundButton?.removeEventListener("click", onTestSound);
        resetButton?.removeEventListener("click", onReset);
        keyListeners.forEach(({ key, down, up, leave }) => {
            key.removeEventListener("mousedown", down);
            key.removeEventListener("mouseup", up);
            key.removeEventListener("mouseleave", leave);
        });
        void audioContext?.close();
    };
}
