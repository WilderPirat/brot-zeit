// Home-Bildschirm-Widget: Anstellgut-Status oder aktueller Backschritt.
// Gehört nur ins Target "BrotZeitWidget". Braucht die App Group "group.io.github.wilderpirat.brotzeit"
// in BEIDEN Targets (App und BrotZeitWidget) – das geht nur mit bezahltem Apple-Developer-Account.
import WidgetKit
import SwiftUI

private let appGroup = "group.io.github.wilderpirat.brotzeit"
private let crust = Color(red: 0.29, green: 0.16, blue: 0.09)
private let gold = Color(red: 0.91, green: 0.65, blue: 0.24)

struct WidgetData: Decodable {
    struct Starter: Decodable { let name: String; let fedAt: Double; let peakAt: Double; let mode: String }
    struct Bake: Decodable { let name: String; let title: String; let endsAt: Double; let step: Int; let count: Int }
    struct Prog: Decodable { let day: Int }
    let starter: Starter?
    let bake: Bake?
    let prog: Prog?

    static func load() -> WidgetData? {
        guard let s = UserDefaults(suiteName: appGroup)?.string(forKey: "widget"),
              let d = s.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(WidgetData.self, from: d)
    }
}

struct BZEntry: TimelineEntry {
    let date: Date
    let data: WidgetData?
}

struct BZProvider: TimelineProvider {
    func placeholder(in context: Context) -> BZEntry { BZEntry(date: Date(), data: nil) }
    func getSnapshot(in context: Context, completion: @escaping (BZEntry) -> Void) {
        completion(BZEntry(date: Date(), data: WidgetData.load()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<BZEntry>) -> Void) {
        let data = WidgetData.load()
        var dates = [Date()]
        if let s = data?.starter { dates.append(Date(timeIntervalSince1970: s.peakAt / 1000)) }
        if let b = data?.bake, b.endsAt > 0 { dates.append(Date(timeIntervalSince1970: b.endsAt / 1000)) }
        let entries = dates.filter { $0 >= Date().addingTimeInterval(-1) }.sorted().map { BZEntry(date: $0, data: data) }
        completion(Timeline(entries: entries, policy: .after(Date().addingTimeInterval(3600))))
    }
}

struct BZWidgetView: View {
    let entry: BZEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            if let b = entry.data?.bake {
                Text("Backtag · \(b.step)/\(b.count)").font(.caption2).foregroundStyle(gold)
                Text(b.title).font(.headline).foregroundStyle(.white).lineLimit(2)
                if b.endsAt > 0 {
                    let end = Date(timeIntervalSince1970: b.endsAt / 1000)
                    if end > entry.date {
                        Text(end, style: .timer).font(.title2.monospacedDigit().bold()).foregroundStyle(.white)
                    } else {
                        Text("Zeit um").font(.title3.bold()).foregroundStyle(gold)
                    }
                }
            } else if let p = entry.data?.prog {
                Text("Anstellgut ansetzen").font(.caption2).foregroundStyle(gold)
                Text("Tag \(p.day) von 7").font(.headline).foregroundStyle(.white)
                Text("Heute füttern nicht vergessen").font(.caption).foregroundStyle(.white.opacity(0.8))
            } else if let s = entry.data?.starter {
                let peak = Date(timeIntervalSince1970: s.peakAt / 1000)
                Text(s.name).font(.caption2).foregroundStyle(gold).lineLimit(1)
                if s.mode == "fridge" {
                    Text(peak > entry.date ? "Im Kühlschrank" : "Füttern fällig").font(.headline).foregroundStyle(.white)
                    if peak > entry.date { Text(peak, style: .relative).font(.caption).foregroundStyle(.white.opacity(0.8)) }
                } else if peak > entry.date {
                    Text("Es arbeitet").font(.headline).foregroundStyle(.white)
                    Text(peak, style: .timer).font(.title2.monospacedDigit().bold()).foregroundStyle(.white)
                } else {
                    Text("Bereit zum Backen").font(.headline).foregroundStyle(.white)
                    Text("seit \(peak, style: .relative)").font(.caption).foregroundStyle(.white.opacity(0.8))
                }
            } else {
                Text("Brot Zeit").font(.caption2).foregroundStyle(gold)
                Text("Öffne die App und trag dein Anstellgut ein.").font(.subheadline).foregroundStyle(.white)
            }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .widgetBackground(crust)
    }
}

extension View {
    @ViewBuilder func widgetBackground(_ color: Color) -> some View {
        if #available(iOS 17.0, *) {
            self.containerBackground(color, for: .widget)
        } else {
            self.padding().background(color)
        }
    }
}

struct BrotZeitHomeWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "BrotZeitHome", provider: BZProvider()) { entry in
            BZWidgetView(entry: entry)
        }
        .configurationDisplayName("Brot Zeit")
        .description("Anstellgut und aktueller Backschritt auf einen Blick.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
