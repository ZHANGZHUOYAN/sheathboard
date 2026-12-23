import SwiftUI

struct MoreView: View {
    @EnvironmentObject var store: SheathStore
    @State private var address: String = SheathAPI.baseURL
    @State private var testResult: String?
    @State private var testing = false

    var body: some View {
        NavigationView {
            ZStack {
                Theme.bg.ignoresSafeArea()
                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("服务器地址")
                                .font(.system(size: 12, weight: .medium))
                                .foregroundColor(Theme.textSecondary)
                            TextField("http://192.168.0.180:8000", text: $address)
                                .font(.system(size: 14))
                                .keyboardType(.URL)
                                .autocapitalization(.none)
                                .disableAutocorrection(true)
                                .padding(12)
                                .background(Theme.card)
                                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                            HStack(spacing: 8) {
                                Button {
                                    saveAddress()
                                } label: {
                                    Text("保存")
                                        .font(.system(size: 14, weight: .semibold))
                                        .foregroundColor(.white)
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 11)
                                        .background(Theme.brand)
                                        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                                }
                                .buttonStyle(.plain)

                                Button {
                                    test()
                                } label: {
                                    HStack(spacing: 6) {
                                        if testing { ProgressView().tint(Theme.brand) }
                                        Text(testing ? "测试中" : "测试连接")
                                            .font(.system(size: 14, weight: .semibold))
                                    }
                                    .foregroundColor(Theme.brand)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 11)
                                    .background(Theme.brandSoft)
                                    .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                                }
                                .buttonStyle(.plain)
                            }
                            if let r = testResult {
                                Text(r)
                                    .font(.system(size: 12))
                                    .foregroundColor(Theme.textSecondary)
                                    .fixedSize(horizontal: false, vertical: true)
                            }
                        }
                        .padding(14)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .cardStyle()

                        VStack(alignment: .leading, spacing: 8) {
                            Text("说明")
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundColor(Theme.textPrimary)
                            Text("· 数据来自公司内网「护套产量报表」，手机需要连公司 WiFi 才能取数。\n· 不在公司时显示上次查询到的数据，并标注「离线缓存」。\n· 只读取数据，不会改动报表里的任何内容。")
                                .font(.system(size: 12))
                                .foregroundColor(Theme.textSecondary)
                                .lineSpacing(4)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                        .padding(14)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .cardStyle()

                        HStack {
                            Text("版本")
                                .font(.system(size: 12))
                                .foregroundColor(Theme.textSecondary)
                            Spacer()
                            Text("1.0")
                                .font(.system(size: 12))
                                .foregroundColor(Theme.textTertiary)
                        }
                        .padding(14)
                        .cardStyle()

                        Spacer(minLength: 20)
                    }
                    .padding(.horizontal, 16)
                    .padding(.top, 8)
                }
            }
            .navigationTitle("更多")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private func saveAddress() {
        var v = address.trimmingCharacters(in: .whitespacesAndNewlines)
        if v.isEmpty { v = "http://192.168.0.180:8000" }
        store.baseURL = v
        address = v
        testResult = "已保存，回到「产量」页刷新即可。"
    }

    private func test() {
        guard !testing else { return }
        var v = address.trimmingCharacters(in: .whitespacesAndNewlines)
        if v.isEmpty { v = "http://192.168.0.180:8000" }
        let start = Calendar.current.startOfDay(for: Date())
        let end = Date()
        testing = true
        testResult = nil
        Task {
            do {
                let rows = try await SheathAPI.fetch(start: start, end: end, base: v)
                await MainActor.run {
                    testing = false
                    testResult = "连接正常，今日读到 \(rows.count) 条记录。"
                }
            } catch {
                await MainActor.run {
                    testing = false
                    testResult = "连接失败：" + error.localizedDescription
                }
            }
        }
    }
}
