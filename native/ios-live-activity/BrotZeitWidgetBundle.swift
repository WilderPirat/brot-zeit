// Einstiegspunkt der Widget-Erweiterung. Gehört nur ins Target "BrotZeitWidget".
import WidgetKit
import SwiftUI

@main
struct BrotZeitWidgetBundle: WidgetBundle {
    var body: some Widget {
        BrotZeitHomeWidget()
        BrotZeitLiveActivityWidget()
    }
}
