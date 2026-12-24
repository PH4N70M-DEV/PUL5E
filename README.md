
# PUL5E

**Stay ahead of the interruption.**

PUL5E is a free and open-source stream health monitoring
tool developed by **PH4N70M**.

It provides creators with real-time OBS telemetry through
a local monitoring dashboard.

> Development Status: Early Alpha

## Features

- Local OBS WebSocket integration
- Real-time OBS CPU and memory monitoring
- Rendering FPS and frame render time
- Skipped and dropped frame statistics
- Stream status and reconnection indicators
- Stream duration and output congestion
- Live CPU activity chart
- Windows launcher
- Automated tests

## Requirements

- Windows 10 or Windows 11
- Node.js 22 or newer
- OBS Studio with WebSocket v5 support
- OBS WebSocket server enabled on port 4455

Download Node.js:
https://nodejs.org/

## Installation

1. Download the latest Alpha release.
2. Extract the entire ZIP archive.
3. Open OBS Studio.
4. Double-click `PUL5E.bat`.
5. Enter your OBS WebSocket password.
6. The dashboard opens in your default browser.

Dependencies are installed automatically on first launch.
An internet connection is required for this installation.

## OBS Configuration

In OBS Studio, navigate to:

Tools > WebSocket Server Settings

- Enable WebSocket Server.
- Set the server port to 4455.
- Keep authentication enabled.

If you already use OBS WebSocket integrations,
your existing configuration can be retained.

## Local Dashboard

The dashboard is available at:

http://localhost:8001

Telemetry is updated approximately every two seconds.

PUL5E can run alongside FR4GMENT.

## Privacy and Security

PUL5E runs locally and does not transmit telemetry
to external servers.

The OBS WebSocket password is requested at launch
and is not permanently stored by PUL5E.

Never share your OBS password or expose your OBS
WebSocket server to the public internet.

## Known Limitations

- Local monitoring only.
- Node.js must be installed separately.
- Automatic reconnection is not yet implemented.
- Monitoring stops if the OBS connection fails.
- Historical telemetry is not permanently stored.
- Distributed moderator monitoring is planned.
- Automated incident detection is planned.

## Roadmap

- [x] Local OBS monitoring
- [x] Telemetry dashboard
- [x] Windows launcher
- [x] Automated tests
- [ ] Bitrate monitoring
- [ ] Incident detection
- [ ] Network diagnostics
- [ ] Independent moderator client
- [ ] External relay and heartbeat monitoring
- [ ] Twitch integration
- [ ] Configurable automation
- [ ] Standalone installer

## Feedback

Feedback, bug reports and feature requests are welcome.

https://github.com/PH4N70M-DEV/PUL5E/issues

Do not include passwords or other sensitive
information in public bug reports.

## Attribution & Creator Support

PUL5E is free and open-source software.

Voluntary attribution in Twitch panels, stream
descriptions or community resources is appreciated
but not required.

PUL5E — Developed by PH4N70M

## License

Released under the MIT License.
See LICENSE for details.

---

**PUL5E**

Developed by **PH4N70M**

Built for creators, not developers.
