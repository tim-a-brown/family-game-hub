import Foundation
import UniformTypeIdentifiers
import WebKit

// The site's files, from the app's own web folder, at gamenight://app/. Nothing here touches the network.
final class BundledFiles: NSObject, WKURLSchemeHandler {
    static let root = Bundle.main.url(forResource: "web", withExtension: nil)
    private let work = DispatchQueue(label: "files", qos: .userInitiated, attributes: .concurrent)
    private var live = Set<ObjectIdentifier>()   // (main thread only)

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        let id = ObjectIdentifier(task)
        live.insert(id)
        let url = task.request.url!, range = task.request.value(forHTTPHeaderField: "Range")
        work.async {
            let (status, headers, body) = Self.answer(url, range)
            DispatchQueue.main.async {
                guard self.live.remove(id) != nil else { return }   // (the page stopped waiting for it)
                task.didReceive(HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers)!)
                task.didReceive(body)
                task.didFinish()
            }
        }
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) { live.remove(ObjectIdentifier(task)) }

    private static func answer(_ url: URL, _ range: String?) -> (Int, [String: String], Data) {
        var path = url.path(percentEncoded: false)
        if path.isEmpty || path.hasSuffix("/") { path += "index.html" }
        guard let root, !path.contains("/../"), let data = try? Data(contentsOf: root.appendingPathComponent(path), options: .mappedIfSafe) else {
            return (404, ["Content-Type": "text/plain", "Content-Length": "0"], Data())
        }
        var h = ["Content-Type": mime(path), "Cache-Control": "no-cache", "Accept-Ranges": "bytes", "Content-Length": "\(data.count)"]
        // Sound and video ask for a part at a time
        if let range, range.hasPrefix("bytes="), !range.contains(",") {
            let p = range.dropFirst(6).split(separator: "-", maxSplits: 1, omittingEmptySubsequences: false)
            let a = Int(p.first ?? ""), b = p.count > 1 ? Int(p[1]) : nil
            let from = a ?? max(0, data.count - (b ?? 0)), to = a == nil ? data.count - 1 : min(b ?? data.count - 1, data.count - 1)
            if from <= to, from < data.count {
                h["Content-Range"] = "bytes \(from)-\(to)/\(data.count)"
                h["Content-Length"] = "\(to - from + 1)"
                return (206, h, data.subdata(in: from..<(to + 1)))
            }
        }
        return (200, h, data)
    }

    private static func mime(_ path: String) -> String {
        let e = (path as NSString).pathExtension.lowercased()
        switch e {
        case "html": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "wasm": return "application/wasm"
        case "woff2": return "font/woff2"
        case "webp": return "image/webp"
        case "glb": return "model/gltf-binary"
        default: return UTType(filenameExtension: e)?.preferredMIMEType ?? "application/octet-stream"
        }
    }
}
