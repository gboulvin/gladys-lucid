# Lucid

Lucid Air und Gravity: Batterie, Reichweite, Laden und Türverriegelung Ihrer Lucid-Fahrzeuge über die Lucid-Cloud.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Lucid** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie E-Mail und Passwort Ihres Lucid-App-Kontos sowie die Region des Kontos ein. Klicken Sie auf **Verbindung testen** und speichern Sie. Das Aktualisierungsintervall (mindestens 60 s) bestimmt, wie oft die Fahrzeuge gelesen werden; jedes Lesen kann das Fahrzeug wecken. Ihre Zugangsdaten werden nur an die Lucid-Cloud gesendet.

## Verwendung

Öffnen Sie den Tab **Erkennung**: Jedes Fahrzeug des Kontos erscheint als Gerät. Fügen Sie es hinzu, um Batteriestand, geschätzte Reichweite, Ladezustand, Steckerstatus, Kilometerstand und Türverriegelung zu erhalten (Verriegeln und Entriegeln ist aus Gladys möglich).

## Szenen und Dashboards

- **Auslöser**: _Laden gestartet_ und _Laden beendet_, nach Fahrzeug filterbar; die Szene erhält Fahrzeug und Batteriestand.
- **Aktionen**: _Fahrzeug aktualisieren_ (liefert Batteriestand und Ladezustand) und _Fahrzeug verriegeln_.
- **Widget**: _Fahrzeugstatus_ zeigt Batterie, Reichweite, Laden und Türen eines Fahrzeugs mit Aktualisieren-Schaltfläche.

## Einschränkungen

Lucid veröffentlicht keine API: Die Integration benötigt das per Reverse Engineering ermittelte gRPC-Protokoll der mobilen App. Diese Netzwerkschicht (`src/lucid-api.js`) ist **noch nicht implementiert**: Bis dahin schlägt der Verbindungstest fehl und es werden keine Fahrzeuge gefunden. Alles andere (Geräte, Szenen, Widget) ist fertig und getestet.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-lucid/issues).
