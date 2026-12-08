# Brot Zeit als iOS- und Android-App

Die Web-App im Hauptordner wird mit [Capacitor](https://capacitorjs.com) in native Apps verpackt. Dabei kommen native Benachrichtigungen für die Backtimer dazu. Die App-Logik bleibt dieselbe: Änderungen machst du immer im Hauptordner, dann `npm run sync`.

## Einmalig einrichten (Mac)

1. **Node.js 24 oder neuer** installieren (https://nodejs.org, „LTS“). Capacitor 9 läuft nicht mit älteren Versionen. Prüfen mit `node -v`.
2. **Xcode** aus dem Mac App Store installieren, einmal öffnen und die Zusatzkomponenten installieren lassen.
3. Für Android: **Android Studio** installieren (https://developer.android.com/studio).
4. Repo holen und Abhängigkeiten installieren:
   ```bash
   git clone https://github.com/WilderPirat/brot-zeit.git
   cd brot-zeit/native
   npm install
   ```
5. Die Bilder aus dem Store-Paket (`native-assets/`) in einen neuen Ordner `native/assets/` kopieren. Es müssen genau diese Dateien sein: `icon-only.png`, `icon-foreground.png`, `icon-background.png`, `splash.png`, `splash-dark.png`.
6. Plattformen anlegen und Icons erzeugen:
   ```bash
   npm run copy
   npx cap add ios
   npx cap add android
   npm run assets
   npx cap sync
   ```

## iPhone-App bauen

```bash
npm run ios
```
Xcode öffnet sich. Dann:
1. Links auf **App** klicken → Reiter **Signing & Capabilities** → bei **Team** deinen Apple-Account wählen.
2. Reiter **Info** → unter „Custom iOS Target Properties“ mit **+** diese Einträge hinzufügen:
   - `App Uses Non-Exempt Encryption` → **NO** (erspart die Export-Frage bei jedem Upload)
   - `Privacy - Camera Usage Description` → *Für Fotos deiner Brote im Backtagebuch.*
   - `Privacy - Photo Library Usage Description` → *Für Fotos deiner Brote im Backtagebuch.*
   Ohne die beiden Privacy-Einträge stürzt die App ab, sobald du im Backtagebuch ein Foto auswählst.
3. iPhone per Kabel anschließen, oben als Ziel wählen, ▶︎ drücken. Beim ersten Mal auf dem iPhone unter Einstellungen → Allgemein → VPN & Geräteverwaltung dem Entwickler vertrauen.
4. Für den App Store: Ziel **Any iOS Device**, Menü **Product → Archive**, dann **Distribute App → App Store Connect**.

Ohne bezahltes Apple-Konto läuft die App auf deinem eigenen iPhone 7 Tage, danach musst du sie neu aufspielen.

## Android-App bauen

```bash
npm run android
```
Android Studio öffnet sich. Zum Testen ein Handy per USB anschließen (Entwickleroptionen + USB-Debugging an) und ▶︎ drücken. Für den Play Store: **Build → Generate Signed App Bundle** (.aab). Den Schlüssel gut aufheben, ohne ihn kannst du keine Updates mehr veröffentlichen.

## Nach Änderungen an der App

```bash
cd native
npm run sync
```
Danach in Xcode bzw. Android Studio neu bauen. Vor jedem Store-Update die Versionsnummer erhöhen (Xcode: General → Version/Build, Android: `versionCode` und `versionName` in `android/app/build.gradle`) und `VERSION` in `app6.js` anpassen.

## Live-Timer auf dem Sperrbildschirm (optional, nur iPhone)

Damit der laufende Backtag-Timer auf dem Sperrbildschirm und in der Dynamic Island erscheint. Die Dateien liegen in `native/ios-live-activity/`. Das ist einmalig etwa 15 Minuten Klickarbeit in Xcode. Ohne diesen Schritt funktioniert die App ganz normal, nur ohne Live-Timer.

1. **Widget-Erweiterung anlegen:** In Xcode Menü **File → New → Target…** → **Widget Extension** → Weiter. Name: `BrotZeitWidget`. Haken bei **Include Live Activity** setzen, die anderen Haken (Control, Configuration App Intent) weglassen. Fertigstellen, die Frage nach „Activate scheme“ mit **Don’t Activate** beantworten.
2. **Vorlagen ersetzen:** Im neuen Ordner `BrotZeitWidget` links alle `.swift`-Dateien löschen (Move to Trash). Dann die Dateien `BrotZeitWidgetBundle.swift` und `BrotZeitLiveActivityWidget.swift` aus `native/ios-live-activity/` in diesen Ordner ziehen. Beim Dialog nur das Target **BrotZeitWidget** anhaken.
3. **App-Dateien hinzufügen:** `LiveActivityPlugin.swift` und `BrotZeitViewController.swift` in den Ordner **App** ziehen, nur Target **App** anhaken.
4. **Gemeinsame Datei:** `BrotZeitAttributes.swift` in den Ordner **App** ziehen und dabei **beide** Targets anhaken (App und BrotZeitWidget).
5. **Plugin anmelden:** `App/Main.storyboard` öffnen, den View Controller anklicken, rechts im **Identity Inspector** bei **Class** `BrotZeitViewController` eintragen (Module: App).
6. **Live Activities erlauben:** Target **App** → Reiter **Info** → Eintrag `Supports Live Activities` → **YES**.
7. **Signieren:** Target **BrotZeitWidget** → Signing & Capabilities → gleiches **Team** wie bei der App wählen.
8. ▶︎ drücken. Beim nächsten Backtag erscheint der Timer auf dem Sperrbildschirm.

Wichtig: Nach `npx cap sync` bleiben diese Änderungen erhalten. Nur wenn du den Ordner `ios` löschst und neu anlegst, musst du die Schritte wiederholen.

## Version 1.2: Bildschirm an, Widget, iCloud (nur iPhone)

Die Datei `native/ios-live-activity/BrotZeitNativePlugin.swift` bringt drei Dinge: Der Bildschirm bleibt am Backtag an, das Home-Widget bekommt seine Daten und deine Daten werden in iCloud gesichert.

**Teil A – geht auch mit kostenlosem Apple-Account:**
1. `BrotZeitNativePlugin.swift` in den Ordner **App** ziehen, nur Target **App** anhaken.
2. Falls du den Live-Timer oben noch **nicht** eingerichtet hast: zusätzlich `LiveActivityPlugin.swift`, `BrotZeitAttributes.swift` und `BrotZeitViewController.swift` in den Ordner **App** ziehen (nur Target **App**) und Schritt 5 vom Live-Timer machen (Class im Storyboard).
3. Falls du ihn schon eingerichtet hast: `BrotZeitViewController.swift` in Xcode durch die neue Version ersetzen (sie meldet jetzt beide Plugins an).
4. Im Terminal `npm install` und `npm run sync`, dann ▶︎.

Danach bleibt der Bildschirm am Backtag an, und „Backup sichern“ öffnet das Teilen-Menü („In Dateien sichern“ → iCloud Drive).

**Teil B – braucht den bezahlten Apple-Developer-Account (99 €/Jahr):**
1. Widget-Erweiterung wie beim Live-Timer anlegen (Schritte 1 und 2), zusätzlich `BrotZeitHomeWidget.swift` in den Ordner `BrotZeitWidget` ziehen (nur Target **BrotZeitWidget**). `BrotZeitWidgetBundle.swift` durch die neue Version ersetzen.
2. Target **App** → Signing & Capabilities → **+ Capability** → **App Groups** → `group.io.github.wilderpirat.brotzeit` anlegen und anhaken.
3. Dasselbe beim Target **BrotZeitWidget** (gleiche Gruppe anhaken).
4. Target **App** → **+ Capability** → **iCloud** → Haken bei **Key-value storage**.
5. ▶︎ drücken. Auf dem Home-Bildschirm lange drücken → **+** → „Brot Zeit“ suchen → Widget hinzufügen.

Ohne Teil B funktioniert alles andere normal, das Widget bleibt dann leer und die automatische iCloud-Sicherung bleibt nur auf dem Gerät. Unabhängig davon sind die App-Daten im normalen iPhone-Backup (iCloud-Backup) enthalten.

## Was nativ anders ist

- **Benachrichtigungen:** Beim Start eines Backtags fragt die App nach der Erlaubnis. Danach kommt am Ende jedes Timers eine Erinnerung, auch wenn die App geschlossen ist.
- **Zurück-Taste (Android):** Springt durch die zuletzt besuchten Tabs und Schritte zurück.
- **Live-Timer (iOS):** Wenn eingerichtet, zeigt der Sperrbildschirm den aktuellen Schritt mit Countdown.
- **Teilen:** Rezepte gehen über das normale Teilen-Menü des Handys raus.
- **Bildschirm an:** Am Backtag geht das Display nicht aus (abschaltbar unter Mehr).
- **Backup:** Geht über das Teilen-Menü, z. B. direkt in iCloud Drive.
- Kein Service Worker nötig, die Dateien liegen in der App.
