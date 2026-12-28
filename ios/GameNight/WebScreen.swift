import SwiftUI
import UIKit
import WebKit

let appScheme = "gamenight"
let appHome = URL(string: "gamenight://app/index.html")!

struct WebScreen: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(BundledFiles(), forURLScheme: appScheme)
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        c.websiteDataStore = .default()
        let u = c.userContentController
        u.add(Relay(context.coordinator), name: "near")
        // near.js finds window.NearLink and does the rest. Frames (a setup inside home's sheet) use the page's own.
        // The pages also take this for the installed app they know (navigator.standalone).
        u.addUserScript(WKUserScript(source: """
            (function () {
              try { Object.defineProperty(navigator, 'standalone', { value: true }); } catch (e) {}
              if (window === window.top) window.NearLink = { post: function (o) { window.webkit.messageHandlers.near.postMessage(o); } };
            })();
            """, injectionTime: .atDocumentStart, forMainFrameOnly: false))
        if let f = BundledFiles.root?.appendingPathComponent("near.js"), let js = try? String(contentsOf: f, encoding: .utf8) {
            u.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: false))
        }

        let v = WKWebView(frame: .zero, configuration: c)
        v.navigationDelegate = context.coordinator
        v.uiDelegate = context.coordinator
        v.allowsBackForwardNavigationGestures = false
        v.scrollView.contentInsetAdjustmentBehavior = .never
        v.isOpaque = false
        v.backgroundColor = UIColor(named: "Launch")
        v.scrollView.backgroundColor = UIColor(named: "Launch")
        #if DEBUG
        v.isInspectable = true
        #endif
        context.coordinator.web = v
        v.load(URLRequest(url: Self.first))
        return v
    }

    // (a debug build can be told to open a page and run a script in it: ios/build.sh test)
    static var first: URL {
        #if DEBUG
        if let p = UserDefaults.standard.string(forKey: "page"), let u = URL(string: "gamenight://app" + p) { return u }
        #endif
        return appHome
    }

    func updateUIView(_ v: WKWebView, context: Context) {}

    // Keeps the web view from holding on to the coordinator (WKUserContentController keeps its handlers)
    final class Relay: NSObject, WKScriptMessageHandler {
        weak var to: Coordinator?
        init(_ to: Coordinator) { self.to = to }
        func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
            guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == appScheme, let o = m.body as? [String: Any] else { return }
            to?.fromPage(o)
        }
    }

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        weak var web: WKWebView?

        override init() {
            super.init()
            Link.shared.onEvent = { [weak self] o in self?.toPage(o) }
        }

        // ── near.js ↔ Link ──
        func fromPage(_ o: [String: Any]) {
            switch o["t"] as? String {
            case "start":
                guard let id = o["id"] as? String, !id.isEmpty else { return }
                Link.shared.start(id: id)
            case "send":
                guard let to = o["to"] as? String, let s = o["s"] as? String else { return }
                Link.shared.send(s, to: to, latestOnly: o["u"] as? Bool ?? false)
            case "scan": Link.shared.scan(o["on"] as? Bool ?? true)
            case "awake": UIApplication.shared.isIdleTimerDisabled = o["on"] as? Bool ?? false   // (at a table: the screen stays on)
            case "kick": if let id = o["id"] as? String { Link.shared.kick(id) }
            default: break
            }
        }
        func toPage(_ o: [String: Any]) {
            guard let web, let d = try? JSONSerialization.data(withJSONObject: o), let s = String(data: d, encoding: .utf8) else { return }
            web.evaluateJavaScript("window.NearLink&&NearLink.on&&NearLink.on(\(s))", completionHandler: nil)
        }

        // ── Pages ──
        func webView(_ v: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let u = a.request.url else { return decisionHandler(.cancel) }
            if u.scheme == appScheme || u.scheme == "about" || u.scheme == "blob" || u.scheme == "data" { return decisionHandler(.allow) }
            if a.targetFrame?.isMainFrame == false { return decisionHandler(.allow) }   // (a frame inside a page)
            // Links to the web version of the app stay in the app; everything else opens outside it
            if u.host == "games.timbrown.xyz", var c = URLComponents(url: u, resolvingAgainstBaseURL: false) {
                c.scheme = appScheme; c.host = "app"; c.port = nil
                if let here = c.url { v.load(URLRequest(url: here)) }
            } else if ["http", "https", "mailto", "tel", "sms"].contains(u.scheme ?? "") {
                UIApplication.shared.open(u)
            }
            decisionHandler(.cancel)
        }
        func webView(_ v: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if let u = a.request.url { if u.scheme == appScheme { v.load(a.request) } else { UIApplication.shared.open(u) } }
            return nil
        }
        #if DEBUG
        func webView(_ v: WKWebView, didFinish n: WKNavigation!) {
            guard let f = UserDefaults.standard.string(forKey: "script"), let js = try? String(contentsOfFile: f, encoding: .utf8) else { return }
            v.callAsyncJavaScript(js, arguments: ["who": UserDefaults.standard.string(forKey: "who") ?? "A"], in: nil, in: .page) { r in
                switch r {
                case .success(let x): print("TEST", x); fflush(stdout)
                case .failure(let e): print("TEST error", e.localizedDescription, (e as NSError).userInfo); fflush(stdout)
                }
            }
        }
        #endif
        // iOS can stop a page that has been in the background for a while: open it again where it was
        func webViewWebContentProcessDidTerminate(_ v: WKWebView) { if v.url == nil { v.load(URLRequest(url: appHome)) } else { v.reload() } }

        // ── What a browser does by itself ──
        private func show(_ a: UIAlertController, _ v: WKWebView, else no: () -> Void) {
            var top = v.window?.rootViewController
            while let p = top?.presentedViewController { top = p }
            guard let top else { return no() }
            top.present(a, animated: true)
        }
        func webView(_ v: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping () -> Void) {
            let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in done() })
            show(a, v) { done() }
        }
        func webView(_ v: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping (Bool) -> Void) {
            let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in done(false) })
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in done(true) })
            show(a, v) { done(false) }
        }
        func webView(_ v: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            decisionHandler(o.protocol == appScheme ? .grant : .prompt)   // (iOS still asks once for the app itself)
        }
    }
}
