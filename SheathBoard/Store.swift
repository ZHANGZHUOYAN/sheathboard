import Foundation
import SwiftUI

enum ApiError: LocalizedError {
    case badURL
    case http(Int)
    case server(String)

    var errorDescription: String? {
        switch self {
        case .badURL:
            return "服务器地址不正确，请到「更多」里检查"
        case .http(let code):
            return "服务器返回异常（\(code)）"
        case .server(let msg):
            return msg.isEmpty ? "查询失败" : msg
        }
    }
}

struct CachedQuery: Codable {
    var rows: [SheathRow]
    var start: Date
    var end: Date
}

enum SheathAPI {
    static let path = "/cloud/discreteapi/sheathReport/sheathOutPut"

    static var baseURL: String {
        get {
            let v = UserDefaults.standard.string(forKey: "baseURL") ?? ""
            return v.isEmpty ? "http://192.168.0.180:8000" : v
        }
        set { UserDefaults.standard.set(newValue, forKey: "baseURL") }
    }

    static func timeString(_ d: Date) -> String {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "yyyy-MM-dd HH:mm:ss"
        return f.string(from: d)
    }

    static func encode(_ s: String) -> String {
        var allowed = CharacterSet.alphanumerics
        allowed.insert(charactersIn: "-._~")
        return s.addingPercentEncoding(withAllowedCharacters: allowed) ?? s
    }

    static func fetch(start: Date, end: Date, base: String? = nil) async throws -> [SheathRow] {
        var host = (base ?? baseURL).trimmingCharacters(in: .whitespacesAndNewlines)
        while host.hasSuffix("/") { host.removeLast() }
        guard let url = URL(string: host + path) else { throw ApiError.badURL }

        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.timeoutInterval = 15
        req.setValue("application/x-www-form-urlencoded; charset=utf-8", forHTTPHeaderField: "Content-Type")
        req.setValue("application/json", forHTTPHeaderField: "Accept")
        req.cachePolicy = .reloadIgnoringLocalCacheData

        let body = "method=searchInfo"
            + "&startTime=" + encode(timeString(start))
            + "&endTime=" + encode(timeString(end))
            + "&cProdCodeStr=&cProdModelStr=&orderNum=&splIds="
        req.httpBody = body.data(using: .utf8)

        let (data, response) = try await URLSession.shared.data(for: req)
        if let http = response as? HTTPURLResponse, http.statusCode >= 400 {
            throw ApiError.http(http.statusCode)
        }
        let decoded = try JSONDecoder().decode(SheathResponse.self, from: data)
        if let code = decoded.code, code != 200 {
            throw ApiError.server(decoded.msg ?? "查询失败（\(code)）")
        }
        return decoded.data ?? []
    }
}

final class SheathStore: ObservableObject {
    @Published var range: RangeKind = .thisWeek
    @Published var customStart: Date = Calendar.current.date(byAdding: .day, value: -6, to: Date()) ?? Date()
    @Published var customEnd: Date = Date()
    @Published var snapshot: Snapshot?
    @Published var loading = false
    @Published var errorText: String?
    @Published var isCached = false
    @Published var sortByCore = true
    @Published var showCustomSheet = false
    @Published var lastUpdated: Date?

    private let cacheKey = "lastQuery"

    var baseURL: String {
        get { SheathAPI.baseURL }
        set { SheathAPI.baseURL = newValue; objectWillChange.send() }
    }

    var rangeLabel: String {
        guard let s = snapshot else { return "" }
        return Fmt.day(s.start) + " — " + Fmt.day(s.end)
    }

    var sortedModels: [ModelStat] {
        guard let s = snapshot else { return [] }
        return s.models.sorted { a, b in
            sortByCore ? a.coreKm > b.coreKm : a.lengthKm > b.lengthKm
        }
    }

    var maxModelValue: Double {
        let list = sortedModels
        let values = list.map { sortByCore ? $0.coreKm : $0.lengthKm }
        return values.max() ?? 0
    }

    func select(_ kind: RangeKind) {
        if kind == .custom {
            showCustomSheet = true
            return
        }
        range = kind
        Task { await load() }
    }

    func applyCustom() {
        range = .custom
        showCustomSheet = false
        Task { await load() }
    }

    @MainActor
    func load() async {
        let bounds = range.bounds(customStart: customStart, customEnd: customEnd)
        loading = true
        errorText = nil
        do {
            let rows = try await SheathAPI.fetch(start: bounds.start, end: bounds.end)
            let snap = Snapshot.build(rows: rows, start: bounds.start, end: bounds.end)
            snapshot = snap
            isCached = false
            lastUpdated = Date()
            saveCache(CachedQuery(rows: rows, start: bounds.start, end: bounds.end))
        } catch {
            errorText = error.localizedDescription
            loadCache()
        }
        loading = false
    }

    private func saveCache(_ query: CachedQuery) {
        if let data = try? JSONEncoder().encode(query) {
            UserDefaults.standard.set(data, forKey: cacheKey)
        }
    }

    private func loadCache() {
        guard let data = UserDefaults.standard.data(forKey: cacheKey),
              let query = try? JSONDecoder().decode(CachedQuery.self, from: data) else { return }
        snapshot = Snapshot.build(rows: query.rows, start: query.start, end: query.end)
        isCached = true
    }
}
