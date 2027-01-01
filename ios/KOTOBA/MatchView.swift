import SwiftUI
import UIKit
import Combine

struct MatchView: View {
    @EnvironmentObject var store: StudyStore
    @State private var running = false
    @State private var finished = false
    @State private var endsAt = Date()
    @State private var remaining = 60
    @State private var score = 0
    @State private var board = 1
    @State private var misses = 0
    @State private var japanese: [Word] = []
    @State private var vietnamese: [Word] = []
    @State private var deck: [Word] = []
    @State private var solved = Set<Int>()
    @State private var selectedWord: Int? = nil
    @State private var selectedSide: Bool? = nil
    @State private var wrongWord: Int? = nil
    @State private var wrongSide: Bool? = nil
    @State private var status = "Chọn một từ ở mỗi cột."
    @State private var activeKey = ""
    @State private var activeDuration = 60
    private let tick = Timer.publish(every: 0.2, on: .main, in: .common).autoconnect()
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 15) {
                    if running {
                        HStack { Label("\(remaining)s", systemImage: "timer"); Spacer(); Text("Đúng \(score)"); Spacer(); Text("Bảng \(board)") }.font(.subheadline.bold())
                        ProgressView(value: Double(remaining), total: Double(activeDuration))
                        HStack(alignment: .top, spacing: 8) {
                            column(japanese, japaneseSide: true)
                            column(vietnamese, japaneseSide: false)
                        }
                        Text(status).font(.subheadline).foregroundStyle(.secondary)
                        Button("Bỏ lượt", role: .destructive) { running = false; finished = false }.buttonStyle(.bordered)
                    } else {
                        VStack(spacing: 12) {
                            Text(finished ? "Hoàn thành lượt chơi" : "\(store.duration) giây nối từ").font(.title2.bold())
                            Text("\(finished ? score : store.progress.records[store.recordKey,default:0])").font(.system(size: 52, weight: .bold, design: .rounded)).foregroundStyle(.mint)
                            Text(finished ? "Số cặp đúng · \(misses) lần sai" : "Kỷ lục của phạm vi đang chọn").foregroundStyle(.secondary)
                            ScopePicker().pickerStyle(.menu)
                            Picker("Thời gian", selection: $store.duration) { ForEach([30,60,90], id: \.self) { Text("\($0)s").tag($0) } }.pickerStyle(.segmented)
                            Button { start() } label: { Text(finished ? "Chơi lại" : "Bắt đầu").frame(maxWidth: .infinity).padding(5) }.buttonStyle(.borderedProminent)
                        }.frame(maxWidth: .infinity).padding(18).background(.thinMaterial, in: RoundedRectangle(cornerRadius: 18))
                        VStack(alignment: .leading, spacing: 10) {
                            Text("Kỷ lục của bạn").font(.headline)
                            ForEach([30,60,90], id: \.self) { seconds in HStack { Text("\(seconds) giây"); Spacer(); Text("\(store.progress.records["\(store.scope.id)-\(seconds)",default:0]) cặp").foregroundStyle(.mint) } }
                        }.padding().background(.thinMaterial, in: RoundedRectangle(cornerRadius: 16))
                    }
                }.padding()
            }.navigationTitle("Nối từ tính giờ").navigationBarTitleDisplayMode(.inline)
        }.onReceive(tick) { _ in
            guard running else { return }
            remaining = max(0, Int(ceil(endsAt.timeIntervalSinceNow)))
            if remaining == 0 { finish() }
        }
    }
    func column(_ items: [Word], japaneseSide: Bool) -> some View {
        VStack(spacing: 7) {
            Text(japaneseSide ? "TIẾNG NHẬT" : "TIẾNG VIỆT").font(.caption.bold()).foregroundStyle(.secondary)
            ForEach(items) { w in
                let hit = solved.contains(w.id)
                let selected = selectedWord == w.id && selectedSide == japaneseSide
                let wrong = wrongWord == w.id && wrongSide == japaneseSide
                Button { tap(w,japaneseSide) } label: {
                    Text(japaneseSide ? w.ja : w.vi).font(.body).fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, minHeight: 48, alignment: .leading).padding(8)
                        .background(hit ? Color.green.opacity(0.2) : wrong ? Color.red.opacity(0.3) : selected ? Color.mint.opacity(0.35) : Color.secondary.opacity(0.17), in: RoundedRectangle(cornerRadius: 10))
                        .opacity(hit ? 0.55 : 1)
                }.buttonStyle(.plain).disabled(hit)
            }
        }.frame(maxWidth: .infinity)
    }
    func start() {
        deck = store.pool.shuffled(); score = 0; misses = 0; board = 1; activeKey = store.recordKey; activeDuration = store.duration
        remaining = store.duration; endsAt = Date().addingTimeInterval(Double(activeDuration)); finished = false; running = true
        newBoard()
    }
    func newBoard() {
        var chosen: [Word] = []
        if deck.isEmpty { deck = store.pool.shuffled() }
        for w in deck where chosen.count < 6 {
            if chosen.allSatisfy({ !StudyStore.conflicts($0,w) }) { chosen.append(w) }
        }
        let ids = Set(chosen.map(\.id))
        deck.removeAll { ids.contains($0.id) }
        if chosen.count < 6 {
            for w in store.pool.shuffled() where chosen.count < 6 {
                if chosen.allSatisfy({ !StudyStore.conflicts($0,w) }) { chosen.append(w) }
            }
        }
        if chosen.isEmpty { finish(); return }
        japanese = chosen.shuffled(); vietnamese = chosen.shuffled()
        solved.removeAll(); selectedWord = nil; selectedSide = nil; wrongWord = nil; wrongSide = nil; status = "Chọn một từ ở mỗi cột."
    }
    func tap(_ word: Word, _ side: Bool) {
        guard running && Date() < endsAt && !solved.contains(word.id) else { return }
        if let old = selectedWord, let priorSide = selectedSide, priorSide != side {
            if old == word.id {
                solved.insert(word.id); score += 1; selectedWord = nil; selectedSide = nil; wrongWord = nil; status = "Chính xác!"
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
                if solved.count == japanese.count { board += 1; newBoard() }
            } else {
                misses += 1; wrongWord = word.id; wrongSide = side; status = "Chưa đúng, thử lại."
                UINotificationFeedbackGenerator().notificationOccurred(.error)
            }
        } else {
            selectedWord = word.id; selectedSide = side; wrongWord = nil; wrongSide = nil
        }
    }
    func finish() { running = false; finished = true; store.record(key: activeKey, score: score) }
}
