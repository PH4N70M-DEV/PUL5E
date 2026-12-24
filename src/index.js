const OBSConnection = require("./obs/connection");
const TelemetryMonitor = require("./monitoring/telemetry");

async function main() {
    const obs = new OBSConnection();
    const monitor = new TelemetryMonitor(obs, 2000);

    const shutdown = () => {
        console.log("[PUL5E] Shutting down...");
        monitor.stop();
    };

    let connected = false;

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);

    try {
        console.log("[PUL5E] Initializing...");

        await obs.connect(process.env.OBS_PASSWORD);
        connected = true;

        const version = await obs.getVersion();

        console.log("[PUL5E] OBS Version:", version.obsVersion);
        console.log("[PUL5E] Monitoring started.");

        await monitor.start((telemetry) => {
            console.log("[PUL5E] Telemetry:", telemetry);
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

        process.removeListener("SIGINT", shutdown);
        process.removeListener("SIGTERM", shutdown);
    }
}

main();