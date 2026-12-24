const test = require("node:test");
const assert = require("node:assert/strict");
const DashboardServer = require("../src/dashboard/server");

async function request(dashboard, url, method = "GET", host = "localhost:8001") {
    const req = {
        url,
        method,
        headers: { host }
    };

    const response = {
        status: null,
        headers: {},
        body: null
    };

    const res = {
        setHeader(name, value) {
            response.headers[name] = value;
        },

        writeHead(status, headers = {}) {
            response.status = status;
            Object.assign(response.headers, headers);
        },

        end(body) {
            response.body = body;
        }
    };

    await dashboard.handleRequest(req, res);

    return response;
}

test("Returns waiting status before telemetry arrives", async () => {
    const dashboard = new DashboardServer();
    const response = await request(dashboard, "/api/telemetry");

    assert.equal(response.status, 200);
    assert.equal(JSON.parse(response.body).status, "waiting");
});

test("Returns current telemetry", async () => {
    const dashboard = new DashboardServer();

    const telemetry = {
        obs: {
            cpuUsage: 15,
            fps: 60
        }
    };

    dashboard.update(telemetry);

    const response = await request(dashboard, "/api/telemetry");
    const data = JSON.parse(response.body);

    assert.equal(response.status, 200);
    assert.equal(data.status, "connected");
    assert.deepEqual(data.telemetry, telemetry);
});

test("Rejects unauthorized host headers", async () => {
    const dashboard = new DashboardServer();

    const response = await request(
        dashboard,
        "/api/telemetry",
        "GET",
        "external.example.com"
    );

    assert.equal(response.status, 403);
});

test("Rejects unsupported HTTP methods", async () => {
    const dashboard = new DashboardServer();

    const response = await request(
        dashboard,
        "/api/telemetry",
        "POST"
    );

    assert.equal(response.status, 405);
});

test("Returns 404 for unknown routes", async () => {
    const dashboard = new DashboardServer();
    const response = await request(dashboard, "/unknown");

    assert.equal(response.status, 404);
});

test("Serves frontend files", async () => {
    const dashboard = new DashboardServer();

    for (const route of ["/", "/style.css", "/app.js"]) {
        const response = await request(dashboard, route);

        assert.equal(response.status, 200);
        assert.ok(response.body.length > 0);
    }
});

test("Serves the PUL5E logo as PNG", async () => {
    const dashboard = new DashboardServer();
    const response = await request(dashboard, "/assets/logo.png");

    assert.equal(response.status, 200);
    assert.equal(response.headers["Content-Type"], "image/png");

    assert.equal(
        response.body.subarray(0, 8).toString("hex"),
        "89504e470d0a1a0a"
    );
});