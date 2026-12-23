import SwiftUI

struct ContentView: View {
    @StateObject private var store = SheathStore()

    var body: some View {
        TabView {
            DashboardView()
                .tabItem { Label("产量", systemImage: "square.grid.2x2.fill") }
            MoreView()
                .tabItem { Label("更多", systemImage: "ellipsis.circle.fill") }
        }
        .tint(Theme.brand)
        .environmentObject(store)
        .preferredColorScheme(.light)
    }
}

// MARK: - 主界面

struct DashboardView: View {
    @EnvironmentObject var store: SheathStore

    var body: some View {
        ZStack(alignment: .top) {
            Theme.bg.ignoresSafeArea()
            ScrollView(.vertical, showsIndicators: false) {
                VStack(alignment: .leading, spacing: 14) {
                    header
                    chips
                    rangeLine
                    if let err = store.errorText {
                        errorBanner(err)
                    }
                    if let snap = store.snapshot {
                        heroCard(snap)
                        smallCards(snap)
                        modelSection(snap)
                    } else if store.loading {
                        VStack(spacing: 12) {
                            ProgressView().tint(Theme.brand)
                            Text("正在读取产量数据…")
                                .font(.system(size: 13))
                                .foregroundColor(Theme.textSecondary)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.top, 80)
                    } else {
                        emptyState
                    }
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 28)
            }
            if store.loading && store.snapshot != nil {
                ProgressView()
                    .tint(Theme.brand)
                    .padding(.top, 2)
            }
        }
        .sheet(isPresented: $store.showCustomSheet) {
            CustomRangeSheet()
                .environmentObject(store)
                .presentationDetents([.height(430)])
                .presentationDragIndicator(.visible)
        }
        .task {
            if store.snapshot == nil { await store.load() }
        }
    }

    // 头部
    private var header: some View {
        HStack(alignment: .center) {
            VStack(alignment: .leading, spacing: 3) {
                Text("护套产量")
                    .font(.system(size: 24, weight: .bold))
                    .foregroundColor(Theme.textPrimary)
                Text("SPL 外护生产汇总")
                    .font(.system(size: 11))
                    .foregroundColor(Theme.textTertiary)
            }
            Spacer()
            Button {
                Task { await store.load() }
            } label: {
                Image(systemName: "arrow.clockwise")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundColor(Theme.brand)
                    .frame(width: 38, height: 38)
                    .background(Theme.brandSoft)
                    .clipShape(Circle())
            }
            .buttonStyle(.plain)
        }
        .padding(.top, 8)
    }

    // 快捷时间
    private var chips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(RangeKind.allCases) { kind in
                    let active = store.range == kind
                    HStack(spacing: 4) {
                        if kind == .custom {
                            Image(systemName: "calendar")
                                .font(.system(size: 11, weight: .semibold))
                        }
                        Text(kind.title)
                            .font(.system(size: 13, weight: active ? .semibold : .medium))
                    }
                    .foregroundColor(active ? .white : Theme.textSecondary)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(
                        Capsule().fill(active ? Theme.brand : Theme.card)
                    )
                    .overlay(
                        Capsule().stroke(active ? Color.clear : Theme.line, lineWidth: 0.5)
                    )
                    .shadow(color: Color(hex: 0x1B2A6B, alpha: active ? 0.18 : 0.04), radius: active ? 8 : 3, x: 0, y: active ? 4 : 1)
                    .onTapGesture { store.select(kind) }
                }
            }
            .padding(.vertical, 2)
        }
    }

    private var rangeLine: some View {
        HStack {
            HStack(spacing: 6) {
                Text(store.rangeLabel)
                    .font(.system(size: 12))
                    .foregroundColor(Theme.textSecondary)
                if store.isCached {
                    Text("离线缓存")
                        .font(.system(size: 10, weight: .semibold))
                        .foregroundColor(Color(hex: 0xB26B00))
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Color(hex: 0xFFF4E0))
                        .clipShape(Capsule())
                }
            }
            Spacer()
            Text("分组：型号")
                .font(.system(size: 12))
                .foregroundColor(Theme.textTertiary)
        }
    }

    private func errorBanner(_ text: String) -> some View {
        HStack(alignment: .top, spacing: 8) {
            Image(systemName: "exclamationmark.circle.fill")
                .font(.system(size: 13))
                .foregroundColor(Color(hex: 0xD93B3B))
            VStack(alignment: .leading, spacing: 2) {
                Text(text)
                    .font(.system(size: 12))
                    .foregroundColor(Color(hex: 0x8A2020))
                    .fixedSize(horizontal: false, vertical: true)
                Text("请确认手机已连公司 WiFi 后下拉刷新")
                    .font(.system(size: 11))
                    .foregroundColor(Theme.textTertiary)
            }
            Spacer()
        }
        .padding(10)
        .background(Color(hex: 0xFFECEC))
        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    // 芯公里大卡
    private func heroCard(_ snap: Snapshot) -> some View {
        let main = Fmt.coreMain(snap.coreKm)
        return ZStack(alignment: .topLeading) {
            Theme.heroGradient
            Circle()
                .fill(Color.white.opacity(0.08))
                .frame(width: 190, height: 190)
                .offset(x: 190, y: -70)
            Circle()
                .fill(Color.white.opacity(0.06))
                .frame(width: 120, height: 120)
                .offset(x: 235, y: 60)
            VStack(alignment: .leading, spacing: 6) {
                Text("芯公里总计")
                    .font(.system(size: 13, weight: .medium))
                    .foregroundColor(.white.opacity(0.85))
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    Text(main.value)
                        .font(.system(size: 40, weight: .bold))
                        .monospacedDigit()
                        .foregroundColor(.white)
                    Text(main.unit)
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundColor(.white.opacity(0.9))
                }
                HStack(spacing: 6) {
                    Text("日均")
                        .font(.system(size: 11))
                        .foregroundColor(.white.opacity(0.65))
                    Text(Fmt.coreSub(snap.avgCoreKm))
                        .font(.system(size: 12, weight: .semibold))
                        .monospacedDigit()
                        .foregroundColor(.white)
                    Text("芯公里")
                        .font(.system(size: 11))
                        .foregroundColor(.white.opacity(0.65))
                    Text("· 共 \(snap.days) 天")
                        .font(.system(size: 11))
                        .foregroundColor(.white.opacity(0.55))
                }
            }
            .padding(18)
        }
        .frame(height: 132)
        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
        .shadow(color: Color(hex: 0x2E4FE0, alpha: 0.28), radius: 16, x: 0, y: 8)
    }

    // 皮长 / 平均芯数
    private func smallCards(_ snap: Snapshot) -> some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 5) {
                Text("皮长总计")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundColor(Theme.textSecondary)
                HStack(alignment: .firstTextBaseline, spacing: 3) {
                    Text(Fmt.thousands(snap.lengthKm, decimals: 0))
                        .font(.system(size: 26, weight: .bold))
                        .monospacedDigit()
                        .foregroundColor(Theme.textPrimary)
                    Text("km")
                        .font(.system(size: 12, weight: .medium))
                        .foregroundColor(Theme.textTertiary)
                }
                Text("日均 \(Fmt.thousands(snap.avgLengthKm, decimals: 0)) km")
                    .font(.system(size: 11))
                    .foregroundColor(Theme.brand)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(14)
            .cardStyle()

            VStack(alignment: .leading, spacing: 5) {
                Text("平均芯数")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundColor(Theme.textSecondary)
                HStack(alignment: .firstTextBaseline, spacing: 3) {
                    Text(String(format: "%.1f", snap.avgCore))
                        .font(.system(size: 26, weight: .bold))
                        .monospacedDigit()
                        .foregroundColor(Theme.textPrimary)
                    Text("芯")
                        .font(.system(size: 12, weight: .medium))
                        .foregroundColor(Theme.textTertiary)
                }
                Text("共 \(Fmt.thousands(Double(snap.reels), decimals: 0)) 盘")
                    .font(.system(size: 11))
                    .foregroundColor(Theme.brand)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(14)
            .cardStyle()
        }
    }

    // 型号列表
    private func modelSection(_ snap: Snapshot) -> some View {
        VStack(spacing: 10) {
            HStack {
                Text("按型号")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundColor(Theme.textPrimary)
                Text("\(snap.models.count) 种")
                    .font(.system(size: 12))
                    .foregroundColor(Theme.textTertiary)
                Spacer()
                Button {
                    store.sortByCore.toggle()
                } label: {
                    HStack(spacing: 3) {
                        Text(store.sortByCore ? "芯公里" : "皮长")
                            .font(.system(size: 12, weight: .semibold))
                        Image(systemName: "arrow.down")
                            .font(.system(size: 9, weight: .bold))
                    }
                    .foregroundColor(Theme.brand)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 5)
                    .background(Theme.brandSoft)
                    .clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }

            VStack(spacing: 0) {
                ForEach(Array(store.sortedModels.enumerated()), id: \.offset) { pair in
                    if pair.offset > 0 {
                        Rectangle()
                            .fill(Theme.line)
                            .frame(height: 0.5)
                            .padding(.leading, 14)
                    }
                    ModelRow(
                        item: pair.element,
                        maxValue: store.maxModelValue,
                        useCore: store.sortByCore
                    )
                }
            }
            .cardStyle()
        }
        .padding(.top, 2)
    }

    private var emptyState: some View {
        VStack(spacing: 10) {
            Image(systemName: "tray")
                .font(.system(size: 28))
                .foregroundColor(Theme.textTertiary)
            Text("这个时间段没有产量记录")
                .font(.system(size: 13))
                .foregroundColor(Theme.textSecondary)
        }
        .frame(maxWidth: .infinity)
        .padding(.top, 70)
    }
}

struct ModelRow: View {
    let item: ModelStat
    let maxValue: Double
    let useCore: Bool

    var body: some View {
        let value = useCore ? item.coreKm : item.lengthKm
        let ratio = maxValue > 0 ? min(1.0, value / maxValue) : 0
        return VStack(alignment: .leading, spacing: 7) {
            HStack(alignment: .firstTextBaseline) {
                Text(item.model)
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundColor(Theme.textPrimary)
                Spacer()
                Text(Fmt.thousands(useCore ? item.coreKm : item.lengthKm, decimals: useCore ? 1 : 2))
                    .font(.system(size: 15, weight: .bold))
                    .monospacedDigit()
                    .foregroundColor(Theme.brand)
                Text(useCore ? "芯公里" : "km")
                    .font(.system(size: 10, weight: .medium))
                    .foregroundColor(Theme.textTertiary)
            }
            HStack(spacing: 10) {
                Text("皮长 \(Fmt.thousands(item.lengthKm, decimals: 2)) km")
                Text("盘数 \(Fmt.thousands(Double(item.reels), decimals: 0))")
            }
            .font(.system(size: 11))
            .foregroundColor(Theme.textSecondary)

            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(Color(hex: 0xEDF1F9))
                    Capsule()
                        .fill(Theme.brand)
                        .frame(width: max(4, geo.size.width * ratio))
                }
            }
            .frame(height: 5)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 11)
    }
}

// MARK: - 自定义时间弹层

struct CustomRangeSheet: View {
    @EnvironmentObject var store: SheathStore

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Button("取消") { store.showCustomSheet = false }
                    .font(.system(size: 15))
                    .foregroundColor(Theme.textSecondary)
                Spacer()
                Text("自定义时间")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(Theme.textPrimary)
                Spacer()
                Button("确定") { store.applyCustom() }
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundColor(Theme.brand)
            }
            .padding(.horizontal, 18)
            .padding(.top, 14)
            .padding(.bottom, 12)

            VStack(spacing: 10) {
                dateRow(title: "开始日期", date: $store.customStart)
                dateRow(title: "结束日期", date: $store.customEnd)
            }
            .padding(.horizontal, 16)

            HStack(spacing: 8) {
                quick("近7天", -6)
                quick("近30天", -29)
                quick("今年", -1)
            }
            .padding(.horizontal, 16)
            .padding(.top, 12)

            Text("选好起止日期后点「确定」，自动查询该时间段")
                .font(.system(size: 11))
                .foregroundColor(Theme.textTertiary)
                .padding(.top, 14)

            Spacer(minLength: 0)
        }
        .background(Theme.bg.ignoresSafeArea())
    }

    private func dateRow(title: String, date: Binding<Date>) -> some View {
        HStack {
            Text(title)
                .font(.system(size: 14))
                .foregroundColor(Theme.textSecondary)
            Spacer()
            DatePicker("", selection: date, displayedComponents: .date)
                .labelsHidden()
                .environment(\.locale, Locale(identifier: "zh_CN"))
                .datePickerStyle(.compact)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .background(Theme.card)
        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private func quick(_ title: String, _ offset: Int) -> some View {
        return Button {
            let cal = Calendar.current
            let today = cal.startOfDay(for: Date())
            if offset == -1 {
                let comps = cal.dateComponents([.year], from: today)
                store.customStart = cal.date(from: comps) ?? today
            } else {
                store.customStart = cal.date(byAdding: .day, value: offset, to: today) ?? today
            }
            store.customEnd = today
        } label: {
            Text(title)
                .font(.system(size: 13, weight: .medium))
                .foregroundColor(Theme.brand)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 9)
                .background(Theme.brandSoft)
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        }
        .buttonStyle(.plain)
    }
}
