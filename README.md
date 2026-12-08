# Brot Zeit

Sauerteigbrot planen, berechnen und backen. Mengen in Gramm, Zeitplan und Backtag-Timer – passend zur eigenen Küchenausrüstung.

**App öffnen:** https://wilderpirat.github.io/brot-zeit/
Auf dem iPhone in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Oberfläche |
| `app1.js` | Zutaten, Mehle, Rechner, Backplan |
| `app2.js` | Hinweise, Brot-Grafik, Eingabe-Schritte |
| `app3.js` | Rezeptansicht, Backtag mit Timer |
| `app4.js` | 36 Rezeptvorschläge, Gespeichert |
| `app5.js` | Einstellungen, Navigation |
| `app6.js` | Benachrichtigungen, Zurück-Taste, Einführung |
| `app7.js`, `style2.css` | Anstellgut-Tracker, Backtagebuch, Prognose im Backtag, Rezepte teilen, Live-Timer-Anbindung |
| `app8.js`, `style3.css` | Fehler-Doktor, Glossar, Schritt-Erklärungen, Anstellgut ansetzen (7 Tage), Reste-Rezepte, „Was kann ich backen?“, Küchenmodus, Backup/iCloud, Feedback, Widget-Daten |
| `sw.js`, `manifest.webmanifest` | Offline-Betrieb und Installation |
| `privacy.html` | Datenschutzerklärung |
| `native/` | iOS- und Android-App mit Capacitor, siehe `native/README.md` |
| `native/ios-live-activity/` | Swift-Dateien für Live-Timer, Home-Widget, Bildschirm-an und iCloud |
| `STORE.md` | Texte und Angaben für App Store und Play Store |

Alle Daten bleiben lokal auf dem Gerät.
