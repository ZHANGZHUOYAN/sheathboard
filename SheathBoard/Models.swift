import Foundation

// MARK: - 接口数据

struct SheathRow: Codable {
    var nps: Double?
    var ccode: String?
    var cprodmodel: String?
    var cprodcode: String?
    var nxskm: Double?
    var nlengthcable: Double?
    var nFiberXS: Double?

    var reels: Int { Int(nps ?? 0) }
    var coreKm: Double { (nxskm ?? 0) / 1000.0 }
    var lengthKm: Double { (nlengthcable ?? 0) / 1000.0 }
    var model: String {
        let m = (cprodmodel ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        return m.isEmpty ? "未标注型号" : m
    }
}

struct SheathResponse: Codable {
    var code: Int?
    var msg: String?
    var data: [SheathRow]?
}

// MARK: - 型号统计

struct ModelStat: Identifiable {
    let model: String
    let coreKm: Double
    let lengthKm: Double
    let reels: Int
    var id: String { model }
}

struct Snapshot {
    var coreKm: Double
    var lengthKm: Double
    var reels: Int
    var models: [ModelStat]
    var days: Int
    var start: Date
    var end: Date

    var avgCore: Double { lengthKm > 0 ? coreKm / lengthKm : 0 }
    var avgCoreKm: Double { days > 0 ? coreKm / Double(days) : 0 }
    var avgLengthKm: Double { days > 0 ? lengthKm / Double(days) : 0 }

    static func build(rows: [SheathRow], start: Date, end: Date) -> Snapshot {
        var byModel: [String: (core: Double, len: Double, reels: Int)] = [:]
        for r in rows {
            var cur = byModel[r.model] ?? (0, 0, 0)
            cur.core += r.coreKm
            cur.len += r.lengthKm
            cur.reels += r.reels
            byModel[r.model] = cur
        }
        let stats = byModel.map { key, value in
            ModelStat(model: key, coreKm: value.core, lengthKm: value.len, reels: value.reels)
        }.sorted { $0.coreKm > $1.coreKm }

        let cal = Calendar.current
        let d1 = cal.startOfDay(for: start)
        let d2 = cal.startOfDay(for: end)
        let gap = cal.dateComponents([.day], from: d1, to: d2).day ?? 0
        let days = max(1, gap + 1)

        return Snapshot(
            coreKm: stats.reduce(0) { $0 + $1.coreKm },
            lengthKm: stats.reduce(0) { $0 + $1.lengthKm },
            reels: stats.reduce(0) { $0 + $1.reels },
            models: stats,
            days: days,
            start: start,
            end: end
        )
    }
}

// MARK: - 时间范围

enum RangeKind: String, CaseIterable, Identifiable {
    case today, yesterday, dayBefore, dayBefore2, thisWeek, lastWeek, thisMonth, lastMonth, custom

    var id: String { rawValue }

    var title: String {
        switch self {
        case .today: return "今日"
        case .yesterday: return "昨日"
        case .dayBefore: return "前日"
        case .dayBefore2: return "上前日"
        case .thisWeek: return "本周"
        case .lastWeek: return "上周"
        case .thisMonth: return "本月"
        case .lastMonth: return "上月"
        case .custom: return "自定义"
        }
    }

    var symbol: String { self == .custom ? "calendar" : "" }

    /// 返回该范围的起止时间（开始 00:00:00，结束 23:59:59）
    func bounds(customStart: Date, customEnd: Date, now: Date = Date()) -> (start: Date, end: Date) {
        let cal = Calendar.current
        let today = cal.startOfDay(for: now)

        func day(_ offset: Int) -> Date {
            cal.date(byAdding: .day, value: offset, to: today) ?? today
        }
        func endOfDay(_ d: Date) -> Date {
            cal.date(byAdding: DateComponents(day: 1, second: -1), to: d) ?? d
        }
        // 本周一
        func mondayOfWeek(containing date: Date) -> Date {
            let weekday = cal.component(.weekday, from: date) // 1=周日
            let shift = (weekday + 5) % 7                    // 周一=0
            return cal.date(byAdding: .day, value: -shift, to: cal.startOfDay(for: date)) ?? date
        }

        switch self {
        case .today:
            return (today, endOfDay(today))
        case .yesterday:
            let d = day(-1)
            return (d, endOfDay(d))
        case .dayBefore:
            let d = day(-2)
            return (d, endOfDay(d))
        case .dayBefore2:
            let d = day(-3)
            return (d, endOfDay(d))
        case .thisWeek:
            let monday = mondayOfWeek(containing: today)
            return (monday, endOfDay(today))
        case .lastWeek:
            let lastMonday = cal.date(byAdding: .day, value: -7, to: mondayOfWeek(containing: today)) ?? today
            let lastSunday = cal.date(byAdding: .day, value: 6, to: lastMonday) ?? today
            return (lastMonday, endOfDay(lastSunday))
        case .thisMonth:
            let comps = cal.dateComponents([.year, .month], from: today)
            let first = cal.date(from: comps) ?? today
            return (first, endOfDay(today))
        case .lastMonth:
            let comps = cal.dateComponents([.year, .month], from: today)
            let firstThis = cal.date(from: comps) ?? today
            let firstLast = cal.date(byAdding: .month, value: -1, to: firstThis) ?? today
            let lastLast = cal.date(byAdding: .day, value: -1, to: firstThis) ?? today
            return (firstLast, endOfDay(lastLast))
        case .custom:
            let s = min(customStart, customEnd)
            let e = max(customStart, customEnd)
            return (cal.startOfDay(for: s), endOfDay(cal.startOfDay(for: e)))
        }
    }
}

// MARK: - 数字格式

enum Fmt {
    static func thousands(_ v: Double, decimals: Int = 0) -> String {
        let f = NumberFormatter()
        f.numberStyle = .decimal
        f.groupingSeparator = ","
        f.minimumFractionDigits = decimals
        f.maximumFractionDigits = decimals
        return f.string(from: NSNumber(value: v)) ?? String(format: "%.\(decimals)f", v)
    }

    /// 芯公里主数字：≥1 万时按「万」显示
    static func coreMain(_ km: Double) -> (value: String, unit: String) {
        if km >= 10000 {
            return (String(format: "%.2f", km / 10000.0), "万")
        }
        return (thousands(km, decimals: 0), "km")
    }

    static func coreSub(_ km: Double) -> String {
        if km >= 10000 {
            return String(format: "%.2f 万", km / 10000.0)
        }
        return thousands(km, decimals: 0) + " km"
    }

    static func day(_ d: Date) -> String {
        let f = DateFormatter()
        f.dateFormat = "yyyy/MM/dd"
        f.locale = Locale(identifier: "en_US_POSIX")
        return f.string(from: d)
    }

    static func dayShort(_ d: Date) -> String {
        let f = DateFormatter()
        f.dateFormat = "MM/dd"
        f.locale = Locale(identifier: "en_US_POSIX")
        return f.string(from: d)
    }
}
