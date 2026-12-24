const { OBSWebSocket } = require("obs-websocket-js");

class OBSConnection {
    constructor(client = new OBSWebSocket()) {
        this.obs = client;
    }

    async connect(password) {
        await this.obs.connect(
            "ws://127.0.0.1:4455",
            password,
            { rpcVersion: 1 }
        );

        console.log("[PUL5E] OBS connected.");
    }

    async getVersion() {
        return await this.obs.call("GetVersion");
    }

    async getStats() {
        return await this.obs.call("GetStats");
    }

    async getStreamStatus() {
        return await this.obs.call("GetStreamStatus");
    }

    async disconnect() {
        await this.obs.disconnect();
    }
}

module.exports = OBSConnection;