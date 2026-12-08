// So sieht der Live-Timer auf dem Sperrbildschirm und in der Dynamic Island aus.
// Gehört nur ins Target "BrotZeitWidget".
import ActivityKit
import WidgetKit
import SwiftUI

private let crust = Color(red: 0.29, green: 0.16, blue: 0.09)
private let gold = Color(red: 0.91, green: 0.66, blue: 0.23)

private func countdown(_ end: Date) -> some View {
    let now = Date()
    return Text(timerInterval: now...max(end, now), countsDown: true)
        .monospacedDigit()
}

struct BrotZeitLiveActivityWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: BrotZeitAttributes.self) { context in
            HStack(spacing: 14) {
                Image(systemName: "timer")
                    .font(.title2)
                    .foregroundStyle(gold)
                VStack(alignment: .leading, spacing: 2) {
                    Text(context.state.title)
                        .font(.headline)
                        .foregroundStyle(.white)
                    Text(context.state.next.isEmpty ? context.attributes.breadName : "Danach: \(context.state.next)")
                        .font(.caption)
                        .foregroundStyle(.white.opacity(0.75))
                }
                Spacer()
                countdown(context.state.endsAt)
                    .font(.title2.weight(.bold))
                    .foregroundStyle(gold)
                    .multilineTextAlignment(.trailing)
                    .frame(maxWidth: 110, alignment: .trailing)
            }
            .padding(16)
            .activityBackgroundTint(crust)
            .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Image(systemName: "timer").foregroundStyle(gold)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    countdown(context.state.endsAt)
                        .font(.title3.weight(.bold))
                        .foregroundStyle(gold)
                        .frame(maxWidth: 90, alignment: .trailing)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(spacing: 2) {
                        Text(context.state.title).font(.headline)
                        if !context.state.next.isEmpty {
                            Text("Danach: \(context.state.next)").font(.caption).foregroundStyle(.secondary)
                        }
                    }
                }
            } compactLeading: {
                Image(systemName: "timer").foregroundStyle(gold)
            } compactTrailing: {
                countdown(context.state.endsAt)
                    .foregroundStyle(gold)
                    .frame(maxWidth: 48)
            } minimal: {
                Image(systemName: "timer").foregroundStyle(gold)
            }
        }
    }
}
