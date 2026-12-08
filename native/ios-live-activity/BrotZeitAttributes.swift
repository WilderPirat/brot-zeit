// Gemeinsame Datenbeschreibung für den Live-Timer.
// Diese Datei muss in BEIDEN Targets sein: "App" und "BrotZeitWidget" (Target Membership).
import Foundation
import ActivityKit

struct BrotZeitAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        var title: String      // aktueller Schritt, z. B. "Stockgare"
        var next: String       // nächster Schritt, leer beim letzten
        var endsAt: Date       // wann der Timer abläuft
        var step: Int
        var count: Int
    }
    var breadName: String
}
