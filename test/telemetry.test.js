const test = require("node:test");
const assert = require("node:assert/strict");
const TelemetryMonitor = require("../src/monitoring/telemetry");

function createMockOBS() {
    return {
        getStats: async () => ({
            cpuUsage: 15.5,
            memoryUsage: 840,
            activeFps: 60,
            averageFrameRenderTime: 2.4,
            renderSkippedFrames: 0,
            outputSkippedFrames: 3
        }),

        getStreamStatus: async () => ({
            outputActive: true,
            outputReconnecting: false,
            outputDuration: 120000,
            outputCongestion: 0.1,
            outputBytes: 24000000,
            outputSkippedFrames: 5,
            outputTotalFrames: 7200
        })
    };
}

test("Collects OBS performance telemetry", async () => {
    const monitor = new TelemetryMonitor(createMockOBS());
    const data = await monitor.collect();

    assert.equal(data.obs.cpuUsage, 15.5);
    assert.equal(data.obs.memoryUsage, 840);
    assert.equal(data.obs.fps, 60);
});

test("Collects stream status", async () => {
    const monitor = new TelemetryMonitor(createMockOBS());
    const data = await monitor.collect();

    assert.equal(data.stream.active, true);
    assert.equal(data.stream.reconnecting, false);
    assert.equal(data.stream.droppedFrames, 5);
});

test("Starts and stops continuous monitoring", async () => {
    const monitor = new TelemetryMonitor(createMockOBS(), 10);

    let updates = 0;

    await monitor.start(() => {
        updates++;

        if (updates === 3) {
            monitor.stop();
        }
    });

    assert.equal(updates, 3);
    assert.equal(monitor.running, false);
});

test("Stops monitoring when telemetry fails", async () => {
    const obs = {
        getStats: async () => {
            throw new Error("OBS disconnected");
        }
    };

    const monitor = new TelemetryMonitor(obs);

    await assert.rejects(
        monitor.start(() => {}),
        /OBS disconnected/
    );

    assert.equal(monitor.running, false);
});