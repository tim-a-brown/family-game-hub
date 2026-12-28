import CryptoKit
import Foundation
import Network

// The direct link to the Game Night apps beside this one. Every device says it is here and looks for the others
// (Bonjour, _gamenight._tcp), over whatever Wi-Fi they share or, with no network at all, Apple's own device-to-device
// Wi-Fi (includePeerToPeer): Wi-Fi switched on is enough, airplane mode included. Each pair keeps one connection,
// encrypted with a key only this app has. What goes across is text from near.js; nothing here knows about games.
//
// A device is known by the id near.js gives it. The lower id of a pair calls the higher; if that hasn't worked after a
// few seconds (one side may not see the other), the higher calls too. Two connections between a pair: the one the lower
// id made stays.
final class Link {
    static let shared = Link()
    var onEvent: ([String: Any]) -> Void = { _ in }   // (called on the main thread)

    private static let service = "_gamenight._tcp"
    private let q = DispatchQueue(label: "near.link")
    private var me = ""
    private var running = false, scanning = true
    private var listener: NWListener?, browser: NWBrowser?
    private var found: [String: (end: NWEndpoint, at: Date, tried: Date)] = [:]
    private var lines: [ObjectIdentifier: Line] = [:]   // every connection, those still saying hello too
    private var peers: [String: Line] = [:]             // the one in use for each device
    private var timer: DispatchSourceTimer?

    // One connection
    private final class Line {
        let c: NWConnection, mine: Bool, born = Date()
        var id: String?, busy = false, next: Data?, heard = Date()
        init(_ c: NWConnection, mine: Bool) { self.c = c; self.mine = mine }
    }

    // ── From the page ──
    func start(id: String) {
        q.async {
            if self.me != id { self.stopAll(); self.me = id }
            self.resumeNow()
            self.tell(["t": "peers", "l": Array(self.peers.keys)])   // (a page that has just opened)
        }
    }
    func send(_ s: String, to id: String, latestOnly: Bool) {
        q.async {
            guard let l = self.peers[id], let d = s.data(using: .utf8) else { return }
            if latestOnly, l.busy { l.next = d; return }   // (behind: an older position is no use to anyone)
            self.write(d, on: l, latest: latestOnly)
        }
    }
    func scan(_ on: Bool) { q.async { self.scanning = on; if self.running { on ? self.browse() : self.stopBrowse() } } }
    func kick(_ id: String) { q.async { if let l = self.peers[id] { self.drop(l) } } }
    func pause() { q.async { self.stopAll() } }
    func resume() { q.async { self.resumeNow() } }

    // ── On and off ──
    private func resumeNow() {
        guard !me.isEmpty, !running else { return }
        running = true; scanning = true
        listen(); browse()
        let t = DispatchSource.makeTimerSource(queue: q)
        t.schedule(deadline: .now() + 0.5, repeating: 1)
        t.setEventHandler { [weak self] in self?.tick() }
        t.resume(); timer = t
    }
    private func stopAll() {
        running = false
        timer?.cancel(); timer = nil
        listener?.cancel(); listener = nil
        stopBrowse(); found = [:]
        for l in Array(lines.values) { drop(l) }
    }
    private func tell(_ o: [String: Any]) { DispatchQueue.main.async { self.onEvent(o) } }

    private static func parameters() -> NWParameters {
        let tls = NWProtocolTLS.Options()
        let key = HMAC<SHA256>.authenticationCode(for: Data("Game Night nearby".utf8), using: SymmetricKey(data: Data("b61f0c7e-9d52-4c1a-8f3e-family-game-hub".utf8)))
        let k = key.withUnsafeBytes { DispatchData(bytes: $0) }, name = Data("gamenight".utf8).withUnsafeBytes { DispatchData(bytes: $0) }
        sec_protocol_options_add_pre_shared_key(tls.securityProtocolOptions, k as __DispatchData, name as __DispatchData)
        sec_protocol_options_append_tls_ciphersuite(tls.securityProtocolOptions, tls_ciphersuite_t(rawValue: UInt16(TLS_PSK_WITH_AES_128_GCM_SHA256))!)
        let tcp = NWProtocolTCP.Options()
        tcp.noDelay = true
        tcp.connectionTimeout = 8
        tcp.enableKeepalive = true; tcp.keepaliveIdle = 4; tcp.keepaliveInterval = 2; tcp.keepaliveCount = 3
        let p = NWParameters(tls: tls, tcp: tcp)
        p.includePeerToPeer = true
        p.prohibitedInterfaceTypes = [.cellular]
        return p
    }

    // ── Here I am ──
    private func listen() {
        guard let l = try? NWListener(using: Self.parameters()) else { return }
        l.service = NWListener.Service(name: me, type: Self.service)
        l.newConnectionHandler = { [weak self] c in self?.take(c, mine: false) }
        l.stateUpdateHandler = { [weak self, weak l] s in
            if case .failed = s { l?.cancel(); if self?.listener === l { self?.listener = nil } }   // (tick() starts it again)
        }
        l.start(queue: q); listener = l
    }

    // ── Who else is? ──
    private func browse() {
        guard browser == nil else { return }
        let p = NWParameters(); p.includePeerToPeer = true
        let b = NWBrowser(for: .bonjour(type: Self.service, domain: nil), using: p)
        b.browseResultsChangedHandler = { [weak self] list, _ in
            guard let self else { return }
            var now: [String: (end: NWEndpoint, at: Date, tried: Date)] = [:]
            for r in list {
                guard case let .service(name, _, _, _) = r.endpoint else { continue }
                let id = String(name.prefix { $0 != " " })   // ("abc (2)": a name still held by the app's last run)
                if id == self.me { continue }
                now[id] = (r.endpoint, self.found[id]?.at ?? Date(), self.found[id]?.tried ?? .distantPast)
            }
            self.found = now
            self.dial()
        }
        b.stateUpdateHandler = { [weak self, weak b] s in
            if case .failed = s { b?.cancel(); if self?.browser === b { self?.browser = nil } }
        }
        b.start(queue: q); browser = b
    }
    private func stopBrowse() { browser?.cancel(); browser = nil }

    private func dial() {
        for (id, f) in found where peers[id] == nil {
            if me > id, Date().timeIntervalSince(f.at) < 5 { continue }
            if Date().timeIntervalSince(f.tried) < 4 { continue }
            found[id]?.tried = Date()
            take(NWConnection(to: f.end, using: Self.parameters()), mine: true)
        }
    }
    private func tick() {
        guard running else { return }
        if listener == nil { listen() }
        if scanning, browser == nil { browse() }
        dial()
        for l in Array(lines.values) where l.id == nil && Date().timeIntervalSince(l.born) > 12 { drop(l) }   // (never said hello)
    }

    // ── A connection, from either end ──
    private func take(_ c: NWConnection, mine: Bool) {
        guard running else { c.cancel(); return }
        let l = Line(c, mine: mine)
        lines[ObjectIdentifier(l)] = l
        c.stateUpdateHandler = { [weak self, weak l] s in
            guard let self, let l else { return }
            switch s {
            case .ready:
                self.write(Data(("#" + self.me).utf8), on: l, latest: false)   // (hello)
                self.read(l)
            case .failed, .cancelled: self.drop(l)
            default: break   // (.waiting: the 8 second limit, or tick(), ends it)
            }
        }
        c.start(queue: q)
    }
    private func drop(_ l: Line) {
        guard lines.removeValue(forKey: ObjectIdentifier(l)) != nil else { return }
        l.c.cancel()
        if let id = l.id, peers[id] === l { peers[id] = nil; tell(["t": "down", "id": id]) }
    }
    private func hello(_ id: String, _ l: Line) {
        guard l.id == nil, !id.isEmpty, id != me else { return drop(l) }
        l.id = id
        if let old = peers[id] {
            let should = me < id   // (the lower id's own call is the one both ends keep; of two the same way, the newer)
            if old.mine == should, l.mine != should { return drop(l) }
            peers[id] = l; drop(old)
        }
        peers[id] = l
        tell(["t": "up", "id": id])
    }

    // ── Text across: its length in four bytes, then the text ──
    private func write(_ d: Data, on l: Line, latest: Bool) {
        var n = UInt32(d.count).bigEndian
        var m = Data(bytes: &n, count: 4); m.append(d)
        if latest { l.busy = true }
        l.c.send(content: m, completion: .contentProcessed { [weak self, weak l] e in
            guard let self, let l else { return }
            if e != nil { return self.drop(l) }
            if latest { l.busy = false; if let x = l.next { l.next = nil; self.write(x, on: l, latest: true) } }
        })
    }
    private func read(_ l: Line) {
        l.c.receive(minimumIncompleteLength: 4, maximumLength: 4) { [weak self, weak l] d, _, _, e in
            guard let self, let l else { return }
            guard let d, d.count == 4, e == nil else { return self.drop(l) }
            let n = d.reduce(0) { $0 << 8 | Int($1) }
            guard n > 0, n < 8_000_000 else { return self.drop(l) }
            l.c.receive(minimumIncompleteLength: n, maximumLength: n) { [weak self, weak l] d, _, _, e in
                guard let self, let l else { return }
                guard let d, d.count == n, e == nil, let s = String(data: d, encoding: .utf8) else { return self.drop(l) }
                l.heard = Date()
                if l.id == nil { if s.hasPrefix("#") { self.hello(String(s.dropFirst()), l) } else { return self.drop(l) } }
                else if let id = l.id, self.peers[id] === l { self.tell(["t": "m", "f": id, "s": s]) }
                if self.lines[ObjectIdentifier(l)] != nil { self.read(l) }
            }
        }
    }
}
