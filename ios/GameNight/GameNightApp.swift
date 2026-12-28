// Game Night for iPhone and iPad: the same pages as games.timbrown.xyz, inside the app (web/), so everything opens with
// no internet, plus a direct link to the devices beside this one (Link.swift) for the setup's Nearby button (near.js).
import SwiftUI

@main
struct GameNightApp: App {
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {
            WebScreen()
                .ignoresSafeArea()
                .background(Color("Launch").ignoresSafeArea())
                .statusBarHidden(false)
                .persistentSystemOverlays(.hidden)
        }
        .onChange(of: phase) { _, now in
            // A locked or switched-away app can't keep its links: they are closed cleanly, and made again on return
            if now == .active { Link.shared.resume() } else if now == .background { Link.shared.pause() }
        }
    }
}
