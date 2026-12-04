# Lucid

Lucid Air and Gravity: battery, range, charging and door locks of your Lucid vehicles, through the Lucid cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Lucid** and click **Install**.
3. Wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the email and password of your Lucid mobile app account, and the region of the account. Click **Test the connection**, then save. The refresh interval (60 s minimum) sets how often the vehicles are read; each read can wake the vehicle, so keep it reasonable. Your credentials are only sent to the Lucid cloud.

## Usage

Open the **Discovery** tab: each vehicle of the account shows up as a device. Add it to get its battery level, estimated range, charging state, plugged state, odometer and door lock (you can lock and unlock from Gladys).

## Scenes and dashboards

- **Triggers**: _Charging started_ and _Charging stopped_, filtered by vehicle; the scene receives the vehicle and its battery level.
- **Actions**: _Refresh a vehicle_ (returns the battery level and charging state) and _Lock a vehicle_.
- **Widget**: _Vehicle status_ shows battery, range, charging and doors of a vehicle, with a refresh button.

## Limitations

Lucid publishes no API: the integration needs the reverse-engineered gRPC protocol of the mobile app. That network layer (`src/lucid-api.js`) is **not implemented yet**: until then, the connection test reports a failure and no vehicle is found. Everything else (devices, scenes, widget) is ready and tested.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-lucid/issues).
