// Kleine native Helfer für die Web-App: Bildschirm anlassen, Widget-Daten, iCloud-Sync.
// Gehört nur ins Target "App".
import Foundation
import UIKit
import Capacitor
import WidgetKit

let brotZeitAppGroup = "group.io.github.wilderpirat.brotzeit"

@objc(BrotZeitNativePlugin)
public class BrotZeitNativePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BrotZeitNativePlugin"
    public let jsName = "BrotZeitNative"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "keepAwake", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setWidgetData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cloudSave", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cloudLoad", returnType: CAPPluginReturnPromise)
    ]

    // Bildschirm bleibt am Backtag an
    @objc func keepAwake(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve()
        }
    }

    // Daten für das Home-Widget (App Group, braucht bezahlten Developer-Account)
    @objc func setWidgetData(_ call: CAPPluginCall) {
        let json = call.getString("json") ?? "{}"
        UserDefaults(suiteName: brotZeitAppGroup)?.set(json, forKey: "widget")
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    // iCloud: kleine Sicherung über den Key-Value-Speicher (max. 1 MB)
    @objc func cloudSave(_ call: CAPPluginCall) {
        guard let json = call.getString("json"), json.utf8.count < 900_000 else {
            call.resolve(["ok": false]); return
        }
        let store = NSUbiquitousKeyValueStore.default
        store.set(json, forKey: "backup")
        store.set(call.getDouble("at") ?? Date().timeIntervalSince1970 * 1000, forKey: "at")
        store.synchronize()
        call.resolve(["ok": true])
    }

    @objc func cloudLoad(_ call: CAPPluginCall) {
        let store = NSUbiquitousKeyValueStore.default
        store.synchronize()
        if let json = store.string(forKey: "backup") {
            call.resolve(["json": json, "at": store.double(forKey: "at")])
        } else {
            call.resolve([:])
        }
    }
}
