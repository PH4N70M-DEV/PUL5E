const test = require("node:test");
const assert = require("node:assert/strict");
const OBSConnection = require("../src/obs/connection");

test("Connects to OBS with correct parameters", async () => {
    const client = {
        connect: async (url, password, options) => {
            assert.equal(url, "ws://127.0.0.1:4455");
            assert.equal(password, "test-password");
            assert.equal(options.rpcVersion, 1);
        }
    };

    const obs = new OBSConnection(client);
    await obs.connect("test-password");
});

test("Retrieves OBS telemetry", async () => {
    const client = {
        call: async (request) => {
            assert.equal(request, "GetStats");
            return {
                cpuUsage: 12.5,
                activeFps: 60
            };
        }
    };

    const obs = new OBSConnection(client);
    const stats = await obs.getStats();

    assert.equal(stats.cpuUsage, 12.5);
    assert.equal(stats.activeFps, 60);
});

test("Handles connection failure", async () => {
    const client = {
        connect: async () => {
            throw new Error("OBS unavailable");
        }
    };

    const obs = new OBSConnection(client);

    await assert.rejects(
        obs.connect(),
        /OBS unavailable/
    );
});