// Meldet die eigenen Plugins bei Capacitor an.
// Gehört nur ins Target "App". In Main.storyboard muss der View Controller diese Klasse nutzen.
import UIKit
import Capacitor

class BrotZeitViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(LiveActivityPlugin())
        bridge?.registerPluginInstance(BrotZeitNativePlugin())
    }
}
