const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const PORT = 8001;
const FRONTEND = path.resolve(__dirname, "../../frontend");

class DashboardServer {
    constructor() {
        this.telemetry = null;

        this.server = http.createServer((req, res) => {
            this.handleRequest(req, res);
        });
    }

    update(telemetry) {
        this.telemetry = telemetry;
    }

    async handleRequest(req, res) {
        res.setHeader("Cache-Control", "no-store");

        const allowedHosts = [
            `localhost:${PORT}`,
            `127.0.0.1:${PORT}`
        ];

        if (!allowedHosts.includes(req.headers.host)) {
            res.writeHead(403);
            return res.end("Forbidden");
        }

        if (req.method !== "GET") {
            res.writeHead(405);
            return res.end("Method not allowed");
        }

        if (req.url === "/api/telemetry") {
            res.writeHead(200, {
                "Content-Type": "application/json"
            });

            return res.end(JSON.stringify({
                status: this.telemetry ? "connected" : "waiting",
                telemetry: this.telemetry
            }));
        }

        const routes = {
            "/": ["index.html", "text/html; charset=utf-8"],
            "/style.css": ["style.css", "text/css; charset=utf-8"],
            "/app.js": ["app.js", "application/javascript; charset=utf-8"],
            "/assets/logo.png": ["assets/logo.png", "image/png"]
        };

        const route = Object.hasOwn(routes, req.url)
            ? routes[req.url]
            : null;

        if (!route) {
            res.writeHead(404);
            return res.end("Not found");
        }

        try {
            const content = await fs.readFile(
                path.join(FRONTEND, route[0])
            );

            res.writeHead(200, {
                "Content-Type": route[1]
            });

            res.end(content);

        } catch {
            res.writeHead(404);
            res.end("File not found");
        }
    }

    start() {
        return new Promise((resolve, reject) => {
            this.server.once("error", reject);

            this.server.listen(PORT, "127.0.0.1", () => {
                console.log(
                    `[PUL5E] Dashboard: http://localhost:${PORT}`
                );

                resolve();
            });
        });
    }

    async stop() {
        if (!this.server.listening) return;

        await new Promise(resolve => {
            this.server.close(resolve);
        });
    }
}

module.exports = DashboardServer;