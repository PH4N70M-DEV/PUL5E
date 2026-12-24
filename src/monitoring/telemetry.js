const { setTimeout: delay } = require("node:timers/promises");

class TelemetryMonitor {
    constructor(obs, interval = 2000) {
        this.obs = obs;
        this.interval = interval;
        this.running = false;
    }

    async collect() {
        const stats = await this.obs.getStats();
        const stream = await this.obs.getStreamStatus();

        return {
            timestamp: new Date().toISOString(),

            obs: {
                cpuUsage: stats.cpuUsage,
                memoryUsage: stats.memoryUsage,
                fps: stats.activeFps,
                renderTime: stats.averageFrameRenderTime,
                renderSkippedFrames: stats.renderSkippedFrames,
                outputSkippedFrames: stats.outputSkippedFrames
            },

            stream: {
                active: stream.outputActive,
                reconnecting: stream.outputReconnecting,
                duration: stream.outputDuration,
                congestion: stream.outputCongestion,
                bytesSent: stream.outputBytes,
                droppedFrames: stream.outputSkippedFrames,
                totalFrames: stream.outputTotalFrames
            }
        };
    }

    async start(onUpdate) {
        if (this.running) return;

        this.running = true;

        try {
            while (this.running) {
                const telemetry = await this.collect();

                await onUpdate(telemetry);

                if (this.running) {
                    await delay(this.interval);
                }
            }
        } finally {
            this.running = false;
        }
    }

    stop() {
        this.running = false;
    }
}

module.exports = TelemetryMonitor;