# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-04

### Added

- First version of the Lucid integration, created from the Gladys JavaScript template.
- One device per Lucid vehicle: battery level, estimated range, charging, plugged in, odometer and door lock (lockable from Gladys).
- Scene triggers `charging_started` and `charging_stopped`, scene actions `refresh_vehicle` and `lock_vehicle`, and the `vehicle_status` dashboard widget.
- Account configuration (email, password, region, refresh interval) and a "Test the connection" action.
- Manifest texts and documentation in English, French, German and Spanish.
- The Lucid cloud client (`src/lucid-api.js`) is a documented boundary only: the reverse-engineered gRPC protocol is not implemented yet, so no vehicle can be read for now.

### Changed

- The cloud is the only transport; the template's demo devices, weather driver, scenes and widget were removed.

[Unreleased]: https://github.com/gboulvin/gladys-lucid/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-lucid/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-lucid/releases/tag/v1.1.0
