import SwiftUI

extension Color {
    init(hex: UInt32, alpha: Double = 1) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: alpha)
    }
}

enum Theme {
    static let brand = Color(hex: 0x2E4FE0)
    static let brandSoft = Color(hex: 0xE8EDFF)
    static let bg = Color(hex: 0xF4F6FA)
    static let card = Color.white
    static let textPrimary = Color(hex: 0x111C33)
    static let textSecondary = Color(hex: 0x6B7A99)
    static let textTertiary = Color(hex: 0x9AA6BF)
    static let line = Color(hex: 0xE6EAF2)
    static let heroGradient = LinearGradient(
        colors: [Color(hex: 0x1B2A6B), Color(hex: 0x3A5BE0)],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )
    static let cardRadius: CGFloat = 16
}

struct CardBackground: ViewModifier {
    var radius: CGFloat = Theme.cardRadius
    func body(content: Content) -> some View {
        content
            .background(Theme.card)
            .clipShape(RoundedRectangle(cornerRadius: radius, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: radius, style: .continuous)
                    .stroke(Theme.line, lineWidth: 0.5)
            )
            .shadow(color: Color(hex: 0x1B2A6B, alpha: 0.06), radius: 10, x: 0, y: 4)
    }
}

extension View {
    func cardStyle(radius: CGFloat = Theme.cardRadius) -> some View {
        modifier(CardBackground(radius: radius))
    }
}
