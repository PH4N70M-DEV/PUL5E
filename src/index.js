const OBSConnection = require("./obs/connection");

async function main() {
    const obs = new OBSConnection();

    try {
        console.log("[PUL5E] Initializing...");

        await obs.connect(process.env.OBS_PASSWORD);

        const version = await obs.getVersion();
        const stats = await obs.getStats();

        console.log("[PUL5E] OBS Version:", version.obsVersion);
        console.log("[PUL5E] Telemetry:", stats);

    } catch (error) {
        console.error("[PUL5E] Connection failed:", error.message);
        process.exitCode = 1;
    } finally {
        await obs.disconnect();
    }
}

main();