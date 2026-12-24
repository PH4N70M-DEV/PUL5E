const { spawn } = require("node:child_process");
const OBSConnection = require("./obs/connection");
const TelemetryMonitor = require("./monitoring/telemetry");
const DashboardServer = require("./dashboard/server");

function openDashboard() {
    if (process.platform !== "win32") return;
    if (process.env.PUL5E_OPEN_BROWSER !== "1") return;

    const browser = spawn(
        "explorer.exe",
        ["http://localhost:8001"],
        {
            detached: true,
            stdio: "ignore"
        }
    );

    browser.on("error", () => {
        console.log("[PUL5E] Open http://localhost:8001 manually.");
    });

    browser.unref();
}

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

        if (stopping) return;

        console.log("[PUL5E] Monitoring started.");

        openDashboard();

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