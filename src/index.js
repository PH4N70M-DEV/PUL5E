const OBSConnection = require("./obs/connection");
const TelemetryMonitor = require("./monitoring/telemetry");
const DashboardServer = require("./dashboard/server");

async function main() {
    const obs = new OBSConnection();
    const monitor = new TelemetryMonitor(obs, 2000);
    const dashboard = new DashboardServer();

    let connected = false;
    let stopping = false;

    const shutdown = () => {
        stopping = true;
        console.log("[PUL5E] Shutting down...");
        monitor.stop();
    };

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);

    try {
        console.log("[PUL5E] Initializing...");

        await dashboard.start();

        if (stopping) return;

        await obs.connect(process.env.OBS_PASSWORD);
        connected = true;

        if (stopping) return;

        const version = await obs.getVersion();

        console.log("[PUL5E] OBS Version:", version.obsVersion);
        console.log("[PUL5E] Monitoring started.");

        if (stopping) return;

        await monitor.start((telemetry) => {
            dashboard.update(telemetry);
        });

    } catch (error) {
        console.error("[PUL5E] Error:", error.message);
        process.exitCode = 1;

    } finally {
        if (connected) {
            try {
                await obs.disconnect();
            } catch (error) {
                console.error("[PUL5E] Disconnect failed:", error.message);
                process.exitCode = 1;
            }
        }

        await dashboard.stop();

        process.removeListener("SIGINT", shutdown);
        process.removeListener("SIGTERM", shutdown);
    }
}

main();