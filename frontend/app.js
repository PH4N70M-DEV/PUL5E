
const cpuHistory = [];
const MAX_SAMPLES = 60;

let lastTimestamp = null;

const canvas = document.getElementById("cpu-chart");
const ctx = canvas.getContext("2d");

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

function formatNumber(value, decimals = 0) {
    return Number.isFinite(value)
        ? value.toFixed(decimals)
        : "--";
}

function setConnection(state, label) {
    document.getElementById("connection-status").dataset.state = state;
    setText("connection-label", label);
}

function setStreamStatus(state, label) {
    document.getElementById("stream-status").dataset.state = state;
    setText("stream-status", label);
}

function formatDuration(ms) {
    if (!Number.isFinite(ms)) return "--";

    const seconds = Math.floor(ms / 1000);

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    return [hours, minutes, remaining]
        .map(value => String(value).padStart(2, "0"))
        .join(":");
}

function drawChart() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;

    if (!width || !height) return;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.scale(ratio, ratio);

    const left = 40;
    const top = 12;
    const plotWidth = width - left - 12;
    const plotHeight = height - top - 20;

    ctx.font = "11px Arial";
    ctx.fillStyle = "#968da7";

    for (let value = 0; value <= 100; value += 25) {
        const y = top + plotHeight * (1 - value / 100);

        ctx.strokeStyle = "#282035";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(width - 12, y);
        ctx.stroke();

        ctx.fillText(`${value}%`, 0, y + 4);
    }

    if (cpuHistory.length === 0) return;

    ctx.beginPath();
    ctx.strokeStyle = "#00fff0";
    ctx.lineWidth = 2;

    cpuHistory.forEach((value, index) => {
        const x = left + index / (MAX_SAMPLES - 1) * plotWidth;
        const y = top + plotHeight * (1 - value / 100);

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();

    if (cpuHistory.length === 1) {
        const y = top + plotHeight * (1 - cpuHistory[0] / 100);

        ctx.beginPath();
        ctx.fillStyle = "#00fff0";
        ctx.arc(left, y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

function updateDashboard(data) {
    const { obs, stream, timestamp } = data;

    setConnection("connected", "OBS Connected");

    setText("cpu", `${formatNumber(obs.cpuUsage, 2)} %`);
    setText("memory", `${formatNumber(obs.memoryUsage, 0)} MB`);
    setText("fps", `${formatNumber(obs.fps)} FPS`);
    setText("render-time", `${formatNumber(obs.renderTime, 2)} ms`);

    setText("render-skipped", formatNumber(obs.renderSkippedFrames));
    setText("output-skipped", formatNumber(obs.outputSkippedFrames));

    setText("duration", formatDuration(stream.duration));
    setText("dropped-frames", formatNumber(stream.droppedFrames));

    const congestion = Number.isFinite(stream.congestion)
        ? `${(stream.congestion * 100).toFixed(1)} %`
        : "--";

    setText("congestion", congestion);

    if (stream.reconnecting) {
        setStreamStatus("reconnecting", "RECONNECTING");
    } else if (stream.active) {
        setStreamStatus("live", "LIVE");
    } else {
        setStreamStatus("offline", "OFFLINE");
    }

    setText(
        "last-update",
        `Last update: ${new Date(timestamp).toLocaleTimeString()}`
    );

    if (timestamp !== lastTimestamp && Number.isFinite(obs.cpuUsage)) {
        const value = Math.max(0, Math.min(100, obs.cpuUsage));

        cpuHistory.push(value);

        if (cpuHistory.length > MAX_SAMPLES) {
            cpuHistory.shift();
        }
    }

    lastTimestamp = timestamp;

    drawChart();
}

async function fetchTelemetry() {
    try {
        const response = await fetch("/api/telemetry");

        if (!response.ok) {
            throw new Error("Backend unavailable");
        }

        const data = await response.json();

        if (!data.telemetry) {
            setConnection("waiting", "Waiting for OBS");
            return;
        }

        const age = Date.now() - Date.parse(data.telemetry.timestamp);

        if (!Number.isFinite(age) || age > 6000) {
            setConnection("disconnected", "Telemetry unavailable");
            setStreamStatus("waiting", "UNKNOWN");
            return;
        }

        updateDashboard(data.telemetry);

    } catch {
        setConnection("disconnected", "Backend disconnected");
        setStreamStatus("waiting", "UNKNOWN");

    } finally {
        window.setTimeout(fetchTelemetry, 2000);
    }
}

window.addEventListener("resize", drawChart);

drawChart();
fetchTelemetry();
