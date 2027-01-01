import SwiftUI
import UserNotifications

@main struct KOTOBApp: App {
    @StateObject private var store = StudyStore()
    var body: some Scene {
        WindowGroup {
            Group {
                if let error = store.loadingError { VStack(spacing: 10) { Image(systemName: "exclamationmark.triangle"); Text(error).multilineTextAlignment(.center) }.padding() }
                else { RootView().environmentObject(store) }
            }.preferredColorScheme(.dark)
             .tint(Color(red: 0.68, green: 0.95, blue: 0.83))
        }
    }
}
struct RootView: View {
    @EnvironmentObject var store: StudyStore
    @State private var tab = 0
    var body: some View {
        TabView(selection: $tab) {
            QuizView().tabItem { Label("Trắc nghiệm", systemImage: "checkmark.circle") }.tag(0)
            MatchView().tabItem { Label("Nối từ", systemImage: "square.grid.2x2") }.tag(1)
            DictionaryView().tabItem { Label("Từ vựng", systemImage: "book") }.tag(2)
            MondaiView().tabItem { Label("Mondai", systemImage: "bubble.left.and.bubble.right") }.tag(3)
            SettingsView().tabItem { Label("Cài đặt", systemImage: "gearshape") }.tag(4)
        }.onChange(of: tab) { _ in store.speech.stop() }
    }
}
struct ScopePicker: View {
    @EnvironmentObject var store: StudyStore
    var body: some View {
        Picker("Phạm vi", selection: $store.scope) {
            ForEach(Scope.all) { scope in Text(scope.label).tag(scope) }
        }
    }
}
struct MistakeList: View {
    @EnvironmentObject var store: StudyStore
    var body: some View {
        VStack(alignment: .leading, spacing: 9) {
            Text("Từ hay sai").font(.headline)
            if store.rankedMistakes.isEmpty { Text("Từ trả lời sai sẽ xuất hiện tại đây.").font(.subheadline).foregroundStyle(.secondary) }
            ForEach(store.rankedMistakes) { word in
                HStack {
                    VStack(alignment: .leading) { Text(word.kana).font(.headline); Text(word.vi).font(.subheadline).foregroundStyle(.secondary) }
                    Spacer()
                    Text("\(store.progress.mistakes[word.ja, default: 0]) lần").foregroundStyle(.pink).font(.subheadline)
                }
            }
        }.frame(maxWidth: .infinity, alignment: .leading).padding().background(.thinMaterial, in: RoundedRectangle(cornerRadius: 16))
    }
}
struct SettingsView: View {
    @EnvironmentObject var store: StudyStore
    @AppStorage("kotobaReminderEnabled") var reminderEnabled = false
    @AppStorage("kotobaReminderHour") var reminderHour = 13
    @AppStorage("kotobaReminderMinute") var reminderMinute = 0
    @State private var notificationMessage = ""
    private var reminderTime: Binding<Date> {
        Binding(get: { Calendar.current.date(bySettingHour: reminderHour, minute: reminderMinute, second: 0, of: Date()) ?? Date() },
                set: { date in let c = Calendar.current.dateComponents([.hour,.minute], from: date); reminderHour = c.hour ?? 13; reminderMinute = c.minute ?? 0; if reminderEnabled { schedule() } })
    }
    var body: some View {
        NavigationStack {
            Form {
                Section("Luyện tập") {
                    ScopePicker()
                    Picker("Chiều câu hỏi", selection: $store.direction) { ForEach(Direction.allCases) { Text($0.rawValue).tag($0) } }
                    Picker("Số câu", selection: $store.questionCount) { ForEach([10,20,30,0], id: \.self) { n in Text(n == 0 ? "Toàn bộ" : "\(n)").tag(n) } }
                    Picker("Thời gian nối từ", selection: $store.duration) { ForEach([30,60,90], id: \.self) { Text("\($0) giây").tag($0) } }
                    Toggle("Tự động phát âm", isOn: $store.autoSpeak)
                    Button("Thử giọng tiếng Nhật") { store.speech.speak("こんにちは。日本語を勉強しましょう。") }
                }
                Section("Tiến độ trên thiết bị") {
                    LabeledContent("Đã trả lời", value: "\(store.progress.answered)")
                    LabeledContent("Trả lời đúng", value: "\(store.progress.correct)")
                    LabeledContent("Từ vựng", value: "\(store.words.count)")
                    LabeledContent("Mondai", value: "\(store.mondai.entries.count)")
                    Text("Tiến độ app lưu trên iPhone này, không tự đồng bộ với website.").font(.footnote).foregroundStyle(.secondary)
                }
                Section("Nhắc học hằng ngày") {
                    Toggle("Nhắc học", isOn: $reminderEnabled).onChange(of: reminderEnabled) { enabled in
                        if enabled { schedule() } else { UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["kotoba.study"]); notificationMessage = "" }
                    }
                    DatePicker("Giờ", selection: reminderTime, displayedComponents: .hourAndMinute)
                    if !notificationMessage.isEmpty { Text(notificationMessage).font(.footnote) }
                }
                Section("KOTOBA") {
                    Text("Học từ vựng, nối cặp và Mondai offline. Giọng đọc cần giọng tiếng Nhật khả dụng trên iPhone.").foregroundStyle(.secondary)
                    LabeledContent("Phiên bản", value: "1.0")
                }
            }.navigationTitle("Cài đặt")
        }
    }
    func schedule() {
        Task { @MainActor in
            do {
                let center = UNUserNotificationCenter.current()
                guard try await center.requestAuthorization(options: [.alert, .sound]) else {
                    reminderEnabled = false; notificationMessage = "Hãy cho phép thông báo trong Cài đặt iPhone."; return
                }
                let content = UNMutableNotificationContent()
                content.title = "KOTOBA"; content.body = "Đến giờ ôn tiếng Nhật rồi!"; content.sound = .default
                var date = DateComponents(); date.hour = reminderHour; date.minute = reminderMinute
                try await center.add(UNNotificationRequest(identifier: "kotoba.study", content: content, trigger: UNCalendarNotificationTrigger(dateMatching: date, repeats: true)))
                notificationMessage = "Đã đặt nhắc học hằng ngày."
            } catch { reminderEnabled = false; notificationMessage = "Chưa đặt được thông báo." }
        }
    }
}
