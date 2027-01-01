import Foundation
import SwiftUI
import AVFoundation

struct Word: Codable, Identifiable, Hashable {
    let id: Int
    let kana, ja, kanji, romaji, vi, group: String
    let sources: [String]
    let lessons: [Int]
    let notebook: Bool
    var prompt: String { ja.replacingOccurrences(of: "（[^）]*）|\\([^)]*\\)", with: "", options: .regularExpression).trimmingCharacters(in: .whitespacesAndNewlines) }
    var lessonLabel: String { lessons.isEmpty ? "Sổ tay" : "Minna · Bài " + lessons.sorted().map(String.init).joined(separator: ", ") }
}
struct MondaiEntry: Codable, Identifiable { let id: Int; let title: String; let lines: [String]; let page: Int }
struct MondaiData: Codable { let entries: [MondaiEntry]; let headings, tips, notes: [String] }
enum Direction: String, CaseIterable, Codable, Identifiable {
    case japanese = "Nhật → Việt", vietnamese = "Việt → Nhật", mixed = "Xáo trộn"
    var id: String { rawValue }
}
struct Scope: Identifiable, Hashable {
    let id, label: String
    static let all = [Scope(id: "all", label: "Ôn chung"), Scope(id: "minna", label: "Minna · 25 bài")] +
        (1...25).map { Scope(id: String($0), label: "Minna · Bài \($0)") } +
        [Scope(id: "history", label: "Các bộ từng học"), Scope(id: "notebook", label: "Sổ tay ban đầu"),
         Scope(id: "calendar", label: "Thứ và ngày trong tháng"), Scope(id: "verbs", label: "Bộ động từ Dojo"),
         Scope(id: "k8", label: "Kanji · Bài 8"), Scope(id: "k9", label: "Kanji · Bài 9"), Scope(id: "k10", label: "Kanji · Bài 10")]
    func contains(_ word: Word) -> Bool {
        if id == "all" { return true }
        if id == "minna" { return !word.lessons.isEmpty }
        if let n = Int(id) { return word.lessons.contains(n) }
        if id == "notebook" { return word.notebook }
        if id == "calendar" { return ["weekday", "date"].contains(word.group) }
        return word.sources.contains(id)
    }
}
struct Progress: Codable {
    var mistakes: [String: Int] = [:]
    var recovery: [String: Int] = [:]
    var exposure: [String: Int] = [:]
    var records: [String: Int] = [:]
    var mondaiRatings: [Int: String] = [:]
    var correct = 0
    var answered = 0
    var sequence = 0
}
@MainActor final class StudyStore: ObservableObject {
    @Published var scope = Scope.all[0]
    @Published var direction: Direction = .japanese
    @Published var questionCount = 20
    @Published var duration = 60
    @Published var autoSpeak = true { didSet { UserDefaults.standard.set(autoSpeak, forKey: "kotobaAutoSpeak") } }
    @Published private(set) var progress = Progress()
    let words: [Word]
    let mondai: MondaiData
    let loadingError: String?
    let speech = JapaneseSpeech()
    init() {
        let loadedWords = try? Self.read([Word].self, "vocabulary")
        let loadedMondai = try? Self.read(MondaiData.self, "mondai")
        words = loadedWords ?? []
        mondai = loadedMondai ?? MondaiData(entries: [], headings: [], tips: [], notes: [])
        loadingError = (loadedWords?.isEmpty ?? true) || (loadedMondai?.entries.isEmpty ?? true) ? "Dữ liệu học không đầy đủ. Hãy cài lại bản ứng dụng." : nil
        if let data = UserDefaults.standard.data(forKey: "kotobaProgress1"),
           let saved = try? JSONDecoder().decode(Progress.self, from: data) { progress = saved }
        autoSpeak = UserDefaults.standard.object(forKey: "kotobaAutoSpeak") as? Bool ?? true
    }
    private static func read<T: Decodable>(_ type: T.Type, _ name: String) throws -> T {
        guard let url = Bundle.main.url(forResource: name, withExtension: "json") else { throw CocoaError(.fileNoSuchFile) }
        return try JSONDecoder().decode(type, from: Data(contentsOf: url))
    }
    var pool: [Word] { words.filter(scope.contains) }
    func save() { if let data = try? JSONEncoder().encode(progress) { UserDefaults.standard.set(data, forKey: "kotobaProgress1") } }
    func seen(_ word: Word) {
        progress.sequence += 1
        progress.exposure[word.prompt] = progress.sequence
        save()
    }
    func mark(_ word: Word, correct: Bool) {
        progress.answered += 1
        if correct {
            progress.correct += 1
            if progress.mistakes[word.ja, default: 0] > 0 { progress.recovery[word.ja] = min(3, progress.recovery[word.ja, default: 0] + 1) }
        } else {
            progress.mistakes[word.ja, default: 0] += 1
            progress.recovery[word.ja] = 0
        }
        save()
    }
    var rankedMistakes: [Word] {
        var keys = Set<String>()
        return Array(words.filter { progress.mistakes[$0.ja, default: 0] > 0 }
            .sorted { progress.mistakes[$0.ja, default: 0] == progress.mistakes[$1.ja, default: 0] ? $0.id < $1.id : progress.mistakes[$0.ja, default: 0] > progress.mistakes[$1.ja, default: 0] }
            .filter { keys.insert($0.ja).inserted }.prefix(8))
    }
    var recordKey: String { "\(scope.id)-\(duration)" }
    func record(key: String, score: Int) { if score > progress.records[key, default: 0] { progress.records[key] = score; save() } }
    func rateMondai(_ id: Int, _ rating: String) { progress.mondaiRatings[id] = rating; save() }
    func quizWords(_ pool: [Word], count: Int) -> [Word] {
        let seen = progress.exposure
        let ordered = pool.shuffled().sorted { seen[$0.prompt, default: 0] < seen[$1.prompt, default: 0] }
        var reviews = ordered.filter {
            let last = seen[$0.prompt, default: 0]
            return last > 0 && progress.sequence - last >= 20 && progress.mistakes[$0.ja, default: 0] > 0 && progress.recovery[$0.ja, default: 0] < 3
        }
        reviews.sort { progress.mistakes[$0.ja, default: 0] > progress.mistakes[$1.ja, default: 0] }
        var result: [Word] = [], keys = Set<String>(), a = 0, b = 0
        while result.count < count && a < ordered.count {
            if (result.count + 1) % 10 == 0 {
                while b < reviews.count {
                    let w = reviews[b]; b += 1
                    if keys.insert(w.prompt).inserted { result.append(w); break }
                }
                if result.count == count { break }
            }
            let w = ordered[a]; a += 1
            if keys.insert(w.prompt).inserted { result.append(w) }
        }
        return result
    }
    static func conflicts(_ a: Word, _ b: Word) -> Bool {
        let ambiguous = [["おじいさん","おじいちゃん"],["おばあさん","おばあちゃん"],["じゅんび","じゅんびします"],["てんきん","てんきんします"]]
        return a.prompt == b.prompt || a.vi == b.vi || ambiguous.contains { $0.contains(a.ja) && $0.contains(b.ja) }
    }
}
@MainActor final class JapaneseSpeech {
    private let synthesizer = AVSpeechSynthesizer()
    func stop() { synthesizer.stopSpeaking(at: .immediate) }
    func speak(_ text: String) {
        guard !text.isEmpty else { return }
        stop()
        // System voices can also work offline if downloaded on the device.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        let u = AVSpeechUtterance(string: text)
        u.voice = AVSpeechSynthesisVoice(language: "ja-JP")
        u.rate = AVSpeechUtteranceDefaultSpeechRate * 0.9
        synthesizer.speak(u)
    }
}
