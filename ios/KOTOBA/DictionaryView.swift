import SwiftUI

struct DictionaryView: View {
    @EnvironmentObject var store: StudyStore
    @State private var search = ""
    var filtered: [Word] {
        let q = search.trimmingCharacters(in: .whitespacesAndNewlines)
        if q.isEmpty { return store.pool }
        return store.pool.filter { w in [w.kana,w.kanji,w.romaji,w.vi].contains { $0.range(of: q, options: [.caseInsensitive,.diacriticInsensitive,.widthInsensitive]) != nil } }
    }
    var body: some View {
        NavigationStack {
            List {
                Section {
                    ScopePicker()
                    Text("\(filtered.count) mục từ").font(.subheadline).foregroundStyle(.secondary)
                }
                ForEach(filtered) { w in
                    HStack(alignment: .top) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(w.kana).font(.headline)
                            if w.kanji != w.kana { Text(w.kanji).font(.subheadline).foregroundStyle(.secondary) }
                            Text(w.romaji).font(.caption).foregroundStyle(.secondary)
                            Text(w.vi)
                            Text(w.lessonLabel).font(.caption).foregroundStyle(.mint)
                        }
                        Spacer()
                        Button { store.speech.speak(w.prompt) } label: { Image(systemName: "speaker.wave.2.fill").frame(width: 44, height: 44) }.buttonStyle(.borderless).accessibilityLabel("Nghe \(w.kana)")
                    }.padding(.vertical, 3)
                }
            }.navigationTitle("Sổ tay từ vựng").searchable(text: $search, prompt: "Tiếng Nhật, romaji, tiếng Việt")
        }
    }
}
struct MondaiView: View {
    @EnvironmentObject var store: StudyStore
    @State private var page = 0
    @State private var filter = "all"
    @State private var mode = 0
    @State private var deck: [MondaiEntry] = []
    @State private var index = 0
    @State private var reveal = false
    @State private var shuffle = false
    @State private var search = ""
    var known: Int { store.progress.mondaiRatings.values.filter { $0 == "known" }.count }
    var filtered: [MondaiEntry] {
        store.mondai.entries.filter { e in
            let rating = store.progress.mondaiRatings[e.id]
            let matches = filter == "all" || (filter == "todo" ? rating != "known" : rating == filter)
            return (page == 0 || e.page == page) && matches
        }
    }
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 12) {
                    Picker("Chế độ", selection: $mode) { Text("Flashcard").tag(0); Text("Luyện nói").tag(1); Text("Tài liệu").tag(2) }.pickerStyle(.segmented)
                    if mode == 2 { document }
                    else {
                        HStack {
                            Picker("Trang", selection: $page) { Text("Tất cả").tag(0); ForEach(1...7,id:\.self) { Text("Trang \($0)").tag($0) } }
                            Picker("Ôn", selection: $filter) { Text("Tất cả").tag("all"); Text("Chưa thuộc").tag("todo"); Text("Ôn lại").tag("review"); Text("Đã thuộc").tag("known") }
                            Spacer()
                            Button { shuffle.toggle(); rebuild() } label: { Image(systemName: "shuffle").foregroundStyle(shuffle ? .mint : .secondary) }.accessibilityLabel("Xáo trộn")
                        }.font(.subheadline)
                        ProgressView(value: Double(known), total: Double(max(1, store.mondai.entries.count)))
                        Text("\(known)/\(store.mondai.entries.count) đã thuộc").font(.caption).foregroundStyle(.secondary)
                        if deck.indices.contains(index) { card(deck[index]) } else { Text("Không có mục trong bộ lọc này.").padding() }
                        DisclosureGroup("Danh sách mục") {
                            ForEach(Array(deck.enumerated()), id: \.element.id) { i,e in
                                Button { index=i; reveal=false } label: { HStack { Text("\(e.id). \(e.title)").multilineTextAlignment(.leading); Spacer(); if store.progress.mondaiRatings[e.id] == "known" { Image(systemName: "checkmark.circle") } } }.padding(.vertical, 8)
                            }
                        }.padding().background(.thinMaterial,in:RoundedRectangle(cornerRadius: 16))
                    }
                }.padding()
            }.navigationTitle("Ôn Kaiwa · Mondai").navigationBarTitleDisplayMode(.inline)
        }.onAppear { if deck.isEmpty { rebuild() } }
            .onChange(of: page) { _ in rebuild() }
            .onChange(of: filter) { _ in rebuild() }
            .onChange(of: mode) { _ in reveal=false; store.speech.stop() }
    }
    func card(_ e: MondaiEntry) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack { Text("Trang \(e.page) · Mục \(e.id)"); Spacer(); Text("\(index+1)/\(deck.count)") }.font(.caption).foregroundStyle(.secondary)
            Text(e.title).font(.title3.bold())
            if mode == 1 {
                Text("Nói câu tiếng Nhật phù hợp rồi mở đáp án để tự đối chiếu.").foregroundStyle(.secondary).font(.subheadline)
                if let cue = [5:"どうぞよろしくおねがいします",54:"どこにいらっしゃいますか。",61:"おげんきですか"][e.id] { lineView(cue) }
            }
            if reveal {
                ForEach(Array((e.id == 27 ? Array(e.lines.dropFirst()) : e.lines).enumerated()), id:\.offset) { _,line in lineView(line) }
                if let note = [21:4,27:0,28:1,45:2,52:3][e.id], store.mondai.notes.indices.contains(note) {
                    Text(store.mondai.notes[note]).font(.footnote).foregroundStyle(.yellow)
                }
                HStack {
                    Button("Ôn lại") { store.rateMondai(e.id,"review") }.buttonStyle(.bordered)
                    Spacer()
                    Button("Đã thuộc") { store.rateMondai(e.id,"known") }.buttonStyle(.borderedProminent)
                }
            }
            HStack {
                Button("Trước") { go(-1) }.buttonStyle(.bordered).disabled(index==0)
                Spacer()
                Button(reveal ? "Ẩn đáp án" : "Hiện đáp án") { reveal.toggle(); if reveal && store.autoSpeak, let jp=e.lines.first(where: isJapanese) { store.speech.speak(jp) } }.buttonStyle(.borderedProminent)
                Spacer()
                Button("Sau") { go(1) }.buttonStyle(.bordered).disabled(index+1>=deck.count)
            }
        }.frame(maxWidth: .infinity, alignment:.leading).padding().background(.thinMaterial,in:RoundedRectangle(cornerRadius: 16))
    }
    var document: some View {
        VStack(alignment: .leading, spacing: 12) {
            TextField("Tìm mục, câu Nhật", text: $search).textFieldStyle(.roundedBorder)
            ForEach(store.mondai.headings, id: \.self) { Text($0).font(.subheadline) }
            ForEach(store.mondai.entries.filter { e in search.isEmpty || ([e.title,String(e.id)] + e.lines).contains { $0.localizedCaseInsensitiveContains(search) } }) { e in
                VStack(alignment: .leading,spacing:6) {
                    Text("\(e.id). \(e.title)").bold()
                    ForEach(Array(e.lines.enumerated()), id:\.offset) { _,line in lineView(line) }
                }.padding().frame(maxWidth:.infinity,alignment:.leading).background(.thinMaterial,in:RoundedRectangle(cornerRadius:12))
            }
            Text("Mẹo nghe Mondai 4").font(.headline)
            ForEach(store.mondai.tips,id:\.self) { Text("• "+$0).font(.subheadline) }
            Text("Ghi chú").font(.headline)
            ForEach(store.mondai.notes,id:\.self) { Text($0).font(.subheadline) }
        }
    }
    func lineView(_ line: String) -> some View {
        HStack(alignment: .top) {
            Text(line).fixedSize(horizontal: false, vertical: true)
            Spacer()
            if isJapanese(line) { Button { store.speech.speak(line) } label: { Image(systemName: "speaker.wave.2").frame(width:44,height:44) }.buttonStyle(.borderless).accessibilityLabel("Nghe câu tiếng Nhật") }
        }
    }
    func isJapanese(_ line: String) -> Bool {
        line.range(of: "[ぁ-んァ-ヶ一-龯]", options: .regularExpression) != nil && !line.hasPrefix("Nghĩa")
    }
    func rebuild() { deck = shuffle ? filtered.shuffled() : filtered; index=0; reveal=false }
    func go(_ delta:Int) { let next=index+delta; if deck.indices.contains(next) { index=next; reveal=false; store.speech.stop() } }
}
