import SwiftUI
import UIKit

struct QuizQuestion: Identifiable {
    let id = UUID()
    let word: Word
    let fromJapanese: Bool
    let options: [Word]
    var picked: Word?
}
struct QuizView: View {
    @EnvironmentObject var store: StudyStore
    @State private var questions: [QuizQuestion] = []
    @State private var index = 0
    @State private var finished = false
    @State private var settings = false
    var correct: Int { questions.filter { $0.picked?.id == $0.word.id }.count }
    var wrong: [Word] { questions.filter { $0.picked != nil && $0.picked?.id != $0.word.id }.map(\.word) }
    var current: QuizQuestion? { questions.indices.contains(index) ? questions[index] : nil }
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 14) {
                    if finished { summary }
                    else if let q = current { questionCard(q) }
                    else { Text("Không đủ từ để tạo đề.").padding(); Button("Tạo đề mới") { start() }.buttonStyle(.borderedProminent) }
                    MistakeList()
                }.padding()
            }.navigationTitle("Từ vựng Dojo")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .navigationBarLeading) { Text("\(store.words.count) từ").font(.caption).foregroundStyle(.secondary) }
                    ToolbarItem(placement: .navigationBarTrailing) { Button { settings = true } label: { Image(systemName: "slider.horizontal.3") }.accessibilityLabel("Cài đặt đề") }
                }
                .sheet(isPresented: $settings) { NavigationStack { Form {
                    ScopePicker()
                    Picker("Chiều câu hỏi", selection: $store.direction) { ForEach(Direction.allCases) { Text($0.rawValue).tag($0) } }
                    Picker("Số câu", selection: $store.questionCount) { ForEach([10,20,30,0], id: \.self) { n in Text(n == 0 ? "Toàn bộ" : "\(n)").tag(n) } }
                    Toggle("Tự động phát âm", isOn: $store.autoSpeak)
                    Button("Tạo đề mới") { start(); settings = false }.buttonStyle(.borderedProminent)
                }.navigationTitle("Cài đặt trắc nghiệm").toolbar { ToolbarItem(placement: .confirmationAction) { Button("Xong") { settings = false } } } } }
        }.onAppear { if questions.isEmpty { start() } }
            .onDisappear { store.speech.stop() }
    }
    func questionCard(_ q: QuizQuestion) -> some View {
        VStack(spacing: 12) {
            HStack { Text("Câu \(index+1)/\(questions.count)"); Spacer(); Text("Đúng \(correct)").foregroundStyle(.mint) }.font(.subheadline.weight(.semibold))
            ProgressView(value: Double(index + (q.picked == nil ? 0 : 1)), total: Double(max(1,questions.count)))
            VStack(spacing: 12) {
                Text(q.fromJapanese ? "CHỌN NGHĨA TIẾNG VIỆT" : "CHỌN TỪ TIẾNG NHẬT").font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                Text(q.fromJapanese ? q.word.prompt : q.word.vi).font(.title.bold()).multilineTextAlignment(.center).fixedSize(horizontal: false, vertical: true)
                HStack {
                    if q.fromJapanese || q.picked != nil { Button { store.speech.speak(q.word.prompt) } label: { Label("Nghe lại", systemImage: "speaker.wave.2") }.buttonStyle(.borderedProminent) }
                    Button { store.autoSpeak.toggle(); if store.autoSpeak && (q.fromJapanese || q.picked != nil) { store.speech.speak(q.word.prompt) }; if !store.autoSpeak { store.speech.stop() } } label: { Label(store.autoSpeak ? "Tự đọc Bật" : "Tự đọc Tắt", systemImage: store.autoSpeak ? "speaker.wave.2" : "speaker.slash") }.buttonStyle(.bordered)
                }.controlSize(.regular)
            }.frame(maxWidth: .infinity).padding(16).background(.thinMaterial, in: RoundedRectangle(cornerRadius: 16))
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 9) {
                ForEach(Array(q.options.enumerated()), id: \.offset) { i, word in
                    Button { choose(word) } label: {
                        VStack(alignment: .leading, spacing: 6) {
                            HStack(alignment: .top, spacing: 7) {
                                Text(String(UnicodeScalar(65+i)!)).font(.caption.bold()).padding(5).background(.white.opacity(0.1), in: RoundedRectangle(cornerRadius: 6))
                                Text(q.fromJapanese ? word.vi : word.prompt).font(.body).fixedSize(horizontal: false, vertical: true)
                            }
                            if q.picked != nil { Text(q.fromJapanese ? word.ja : word.vi).font(.caption).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true) }
                        }.frame(maxWidth: .infinity, minHeight: 64, alignment: .topLeading).padding(9)
                            .background(q.picked != nil && word.id == q.word.id ? Color.green.opacity(0.35) : q.picked?.id == word.id ? Color.red.opacity(0.3) : Color.secondary.opacity(0.16), in: RoundedRectangle(cornerRadius: 12))
                    }.buttonStyle(.plain).disabled(q.picked != nil)
                }
            }
            if let picked = q.picked {
                Text((picked.id == q.word.id ? "Chính xác" : "Chưa đúng") + " · " + q.word.kana + " · " + q.word.vi).font(.subheadline).foregroundStyle(picked.id == q.word.id ? .green : .pink).frame(maxWidth: .infinity, alignment: .leading)
                Button { next() } label: { Text(index + 1 == questions.count ? "Xem kết quả" : "Câu tiếp theo").frame(maxWidth: .infinity).padding(5) }.buttonStyle(.borderedProminent)
            } else { Text("Chọn một trong bốn đáp án.").font(.caption).foregroundStyle(.secondary) }
        }.padding().background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18))
    }
    var summary: some View {
        VStack(spacing: 12) {
            Text("Hoàn thành bài luyện").font(.title2.bold())
            Text("\(correct)/\(questions.count)").font(.system(size: 48, weight: .bold, design: .rounded)).foregroundStyle(.mint)
            Button("Làm đề mới") { start() }.buttonStyle(.borderedProminent)
            if !wrong.isEmpty { Button("Ôn lại câu sai") { start(wrong) }.buttonStyle(.bordered) }
            ForEach(wrong) { w in HStack { Text(w.kana); Spacer(); Text(w.vi).foregroundStyle(.secondary) } }
        }.frame(maxWidth: .infinity).padding().background(.thinMaterial, in: RoundedRectangle(cornerRadius: 16))
    }
    func start(_ retry: [Word]? = nil) {
        store.speech.stop()
        let pool = store.pool
        let size = store.questionCount == 0 ? pool.count : min(store.questionCount, pool.count)
        let selected = retry ?? store.quizWords(pool, count: size)
        var usage: [Int:Int] = [:]
        questions = selected.compactMap { w in
            let fromJapanese = store.direction == .mixed ? Bool.random() : store.direction == .japanese
            let ranked = pool.filter { !StudyStore.conflicts(w,$0) }.map { candidate -> (Word,Double) in
                let a = fromJapanese ? w.vi.count : w.prompt.count
                let b = fromJapanese ? candidate.vi.count : candidate.prompt.count
                let groups = [["talk","sense","mind"],["device","hand","sense"],["way","transport","move","carry"],["home","daily","time"],["wash","wear","daily"],["give","shop","carry"],["food","daily","wash"],["work","mind","talk"],["exist","result","time"]]
                let related = groups.contains { $0.contains(w.group) && $0.contains(candidate.group) }
                let kanaSimilarity = !fromJapanese && w.prompt.first == candidate.prompt.first ? 3.0 : 0.0
                let score = (candidate.group == w.group ? 6.0 : (related ? 2.5 : 0.0)) + kanaSimilarity - Double(abs(a-b)) * (fromJapanese ? 0.08 : 0.29) - Double(usage[candidate.id,default:0])*2 + Double.random(in: 0...2)
                return (candidate,score)
            }.sorted { $0.1 > $1.1 }
            var choices = [w]
            for (candidate,_) in ranked where choices.count < 4 {
                if choices.allSatisfy({ !StudyStore.conflicts($0,candidate) }) { choices.append(candidate); usage[candidate.id,default:0] += 1 }
            }
            if choices.count < 4 {
                for candidate in store.words.shuffled() where choices.count < 4 {
                    if choices.allSatisfy({ !StudyStore.conflicts($0,candidate) }) { choices.append(candidate) }
                }
            }
            guard choices.count == 4 else { return nil }
            return QuizQuestion(word: w, fromJapanese: fromJapanese, options: choices.shuffled(), picked: nil)
        }
        index = 0; finished = false; show()
    }
    func show() { if let q = current { store.seen(q.word); if store.autoSpeak && q.fromJapanese { store.speech.speak(q.word.prompt) } } }
    func choose(_ word: Word) {
        guard let q = current, q.picked == nil else { return }
        questions[index].picked = word
        let right = word.id == q.word.id
        store.mark(q.word, correct: right)
        UINotificationFeedbackGenerator().notificationOccurred(right ? .success : .error)
        if store.autoSpeak && !q.fromJapanese { store.speech.speak(q.word.prompt) }
    }
    func next() { store.speech.stop(); if index + 1 >= questions.count { finished = true } else { index += 1; show() } }
}
