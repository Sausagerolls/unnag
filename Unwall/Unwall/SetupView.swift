import SafariServices
import SwiftUI

struct SetupView: View {
    private static let extensionID = "\(Bundle.main.bundleIdentifier ?? "").Extension"
    private static let supportURL = URL(string: "https://github.com/Sausagerolls/unwall-for-reddit/issues")!
    private static let redditURL = URL(string: "https://www.reddit.com")!

    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.openURL) private var openURL

    /// nil when iOS cannot report it (before iOS 26.2).
    @State private var isEnabled: Bool?

    var body: some View {
        NavigationStack {
            List {
                Section {
                    VStack(spacing: 12) {
                        Image("LargeIcon")
                            .resizable()
                            .frame(width: 96, height: 96)
                            .accessibilityHidden(true)
                        Text("Cleaner Reddit in Safari")
                            .font(.title2.bold())
                        if let isEnabled {
                            Label(
                                isEnabled ? "Extension is on" : "Extension is off",
                                systemImage: isEnabled ? "checkmark.circle.fill" : "exclamationmark.circle.fill"
                            )
                            .foregroundStyle(isEnabled ? .green : .orange)
                        }
                    }
                    .frame(maxWidth: .infinity)
                    .multilineTextAlignment(.center)
                }
                .listRowBackground(Color.clear)

                Section("Set up") {
                    step(1, settingsStep)
                    step(2, "Turn on Allow Extension.")
                    step(3, "Set reddit.com to Allow.")
                    step(4, "Reload any open Reddit tabs.")
                    Button("Open Settings", action: openSettings)
                    Button("Open Reddit") { openURL(Self.redditURL) }
                }

                Section {
                    Label("Removes the block that asks you to get the app", systemImage: "lock.open")
                    Label("Hides the Open App button", systemImage: "eye.slash")
                    Label("Hides the Google sign-in popup", systemImage: "person.crop.circle.badge.xmark")
                } header: {
                    Text("What it does")
                } footer: {
                    Text("To switch features on or off, open Reddit in Safari, tap the page menu in the address bar, then tap Unwall.")
                }

                Section {
                    Link("Get help", destination: Self.supportURL)
                } footer: {
                    Text("Unwall runs only on reddit.com. It collects no data. It is not affiliated with Reddit.")
                }
            }
            .navigationTitle("Unwall")
            .navigationBarTitleDisplayMode(.inline)
        }
        .task(id: scenePhase) {
            if scenePhase == .active { await refreshState() }
        }
    }

    private var settingsStep: String {
        if #available(iOS 26.2, *) {
            "Tap Open Settings below."
        } else if #available(iOS 18.0, *) {
            "Open Settings > Apps > Safari > Extensions > Unwall."
        } else {
            "Open Settings > Safari > Extensions > Unwall."
        }
    }

    private func step(_ number: Int, _ text: String) -> some View {
        Label(text, systemImage: "\(number).circle.fill")
    }

    private func refreshState() async {
        guard #available(iOS 26.2, *) else { return }
        isEnabled = try? await SFSafariExtensionManager.stateOfExtension(withIdentifier: Self.extensionID).isEnabled
    }

    private func openSettings() {
        if #available(iOS 26.2, *) {
            SFSafariSettings.openExtensionsSettings(forIdentifiers: [Self.extensionID]) { error in
                if error != nil { openAppSettings() }
            }
        } else {
            openAppSettings()
        }
    }

    private func openAppSettings() {
        openURL(URL(string: UIApplication.openSettingsURLString)!)
    }
}
