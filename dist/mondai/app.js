const ends = [11, 22, 30, 41, 53, 64, 68];
const entries = source.split('\n').map(row => {
  const [number, title, ...lines] = row.split('|');
  const id = Number(number);
  return { id, title, lines, page: ends.findIndex(end => id <= end) + 1 };
});
const noteById = {21: notes[4], 27: notes[0], 28: notes[1], 45: notes[2], 52: notes[3]};
const cueById = {5: 'どうぞよろしくおねがいします', 54: 'どこにいらっしゃいますか。', 61: 'おげんきですか'};
const $ = id => document.getElementById(id);
const japanese = /[ぁ-んァ-ヶ一-龯]/;
const speakable = /^[ぁ-んァ-ヶ一-龯ー、。？！・＝～：！？（）\s]+$/;
const escapeHtml = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
let ratings = {};
try { ratings = JSON.parse(localStorage.getItem('kaiwa-ratings-v1')) || {}; } catch {}
let mode = 'cards';
let deck = [];
let position = 0;
let revealed = false;
let shuffled = false;

function speak(line) {
  const content = line.replace(/：[\s\S]+$/, '').replace(/＝/g, '、');
  if (!('speechSynthesis' in window)) {
    $('status').textContent = 'Trình duyệt này chưa hỗ trợ phát âm.';
    return;
  }
  speechSynthesis.cancel();
  const voice = speechSynthesis.getVoices().find(item => /^ja\b/i.test(item.lang));
  const utterance = new SpeechSynthesisUtterance(content);
  utterance.lang = 'ja-JP';
  utterance.rate = .86;
  if (voice) utterance.voice = voice;
  utterance.onerror = event => {
    if (!['interrupted', 'canceled'].includes(event.error)) {
      $('status').textContent = 'Chưa phát được tiếng Nhật. Kiểm tra giọng tiếng Nhật trên thiết bị.';
    }
  };
  $('status').textContent = '';
  speechSynthesis.speak(utterance);
}
function lineHtml(line, audio = false) {
  const text = escapeHtml(line);
  const jp = japanese.test(line) && !/^(Nghĩa|Ví dụ|Người|Có thể|Đồn)/.test(line);
  const readable = speakable.test(line.replace(/：[\s\S]+$/, ''));
  return `<div class="line"><span${jp ? ' class="jp" lang="ja"' : ''}>${text}</span>${audio && readable ? `<button class="audio" data-say="${text}" aria-label="Nghe ${text}">Nghe</button>` : ''}</div>`;
}
function answerHtml(entry, study) {
  const lines = study && entry.id === 27 ? entry.lines.slice(1) : entry.lines;
  return lines.map(line => lineHtml(line, study)).join('') +
    (study && noteById[entry.id] ? `<p class="notice">${escapeHtml(noteById[entry.id])}</p>` : '');
}
function filtered() {
  return entries.filter(entry => {
    const page = Number($('page').value);
    const filter = $('filter').value;
    const rating = ratings[entry.id];
    return (!page || page === entry.page) &&
      (filter === 'all' || (filter === 'todo' ? rating !== 'known' : rating === filter));
  });
}
function rebuild() {
  deck = filtered();
  if (shuffled) {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }
  position = 0;
  revealed = false;
  render();
}
function render() {
  const entry = deck[position];
  const known = entries.filter(item => ratings[item.id] === 'known').length;
  const review = entries.filter(item => ratings[item.id] === 'review').length;
  $('progress').value = known;
  $('progressText').textContent = `${known}/68 đã thuộc · ${review} cần ôn lại`;
  $('queue').innerHTML = deck.map((item, i) => `<button data-index="${i}" aria-current="${i === position}">${item.id}. ${escapeHtml(item.title)}${ratings[item.id] === 'known' ? ' ✓' : ratings[item.id] === 'review' ? ' · Ôn lại' : ''}</button>`).join('');
  if (!entry) {
    $('card').innerHTML = '<h2>Không có mục trong bộ lọc này</h2><button data-action="reset">Xem tất cả</button>';
    return;
  }
  const cue = cueById[entry.id];
  $('card').innerHTML = `<div class="meta"><span>Trang ${entry.page} · Mục ${entry.id}</span><span>${position + 1} / ${deck.length}</span></div>
    <h2>${escapeHtml(entry.title)}</h2>
    ${mode === 'speaking' ? `<p class="context">${entry.id <= 64 ? 'Nói câu tiếng Nhật phù hợp rồi mở đáp án để tự đối chiếu.' : 'Nói lại cách đọc hoặc mẫu câu trước khi xem đáp án.'}</p>${cue ? `<div class="cue">${lineHtml(cue, true)}</div>` : ''}` : ''}
    ${revealed ? `<div class="answer">${answerHtml(entry, true)}</div>` : ''}
    <div class="actions">
      <button data-action="prev" ${position === 0 ? 'disabled' : ''}>Mục trước</button>
      <button class="primary" data-action="flip">${revealed ? 'Ẩn đáp án' : 'Hiện đáp án'}</button>
      <button data-action="next" ${position + 1 === deck.length ? 'disabled' : ''}>Mục sau</button>
    </div>
    ${revealed ? '<div class="actions"><button data-action="review">Ôn lại</button><button data-action="known">Đã thuộc</button></div>' : ''}`;
}
function go(index) {
  if (index < 0 || index >= deck.length) return;
  position = index;
  revealed = false;
  $('status').textContent = '';
  window.speechSynthesis?.cancel();
  render();
}
function flip() {
  if (!deck[position]) return;
  revealed = !revealed;
  render();
  $('card').querySelector('[data-action=flip]').focus();
  if (revealed && $('auto').checked) {
    const entry = deck[position];
    const lines = entry.id === 27 ? entry.lines.slice(1) : entry.lines;
    const line = lines.find(value => speakable.test(value.replace(/：[\s\S]+$/, '')));
    if (line) speak(line);
  }
}
function rate(value) {
  ratings[deck[position].id] = value;
  let saved = true;
  try { localStorage.setItem('kaiwa-ratings-v1', JSON.stringify(ratings)); } catch { saved = false; }
  const active = new Set(filtered().map(entry => entry.id));
  const oldLength = deck.length;
  deck = deck.filter(entry => active.has(entry.id));
  go(Math.min(position + (oldLength === deck.length ? 1 : 0), deck.length - 1));
  if (!deck.length) render();
  $('status').textContent = saved
    ? (value === 'known' ? 'Đã đánh dấu thuộc.' : 'Đã đánh dấu ôn lại.')
    : 'Đã đánh dấu cho phiên này. Trình duyệt đang chặn lưu tiến độ.';
}
function renderDocument() {
  const query = normalize($('search').value.trim());
  const matches = entries.filter(entry => normalize([entry.id, entry.title, ...entry.lines].join(' ')).includes(query));
  $('results').innerHTML = ends.map((_, i) => {
    const group = matches.filter(entry => entry.page === i + 1);
    if (!group.length) return '';
    return `<h3>Trang ${i + 1}</h3>${i === 6 ? '<p><strong>CHÚ Ý BÀI MONDAI 4 ĐỂ TRẢ LỜI CÂU HỎI</strong></p>' : ''}` +
      group.map(entry => `<details${query ? ' open' : ''}><summary>${entry.id}. ${escapeHtml(entry.title)}</summary>${answerHtml(entry, false)}</details>`).join('');
  }).join('') || '<p>Không tìm thấy mục phù hợp.</p>';
}
ends.forEach((_, i) => $('page').add(new Option(`Trang ${i + 1}`, i + 1)));
$('documentTitle').textContent = headings[0];
$('intro').innerHTML = headings.slice(1).map(item => `<p>${escapeHtml(item)}</p>`).join('');
$('tips').innerHTML = tips.map(item => `<li>${escapeHtml(item)}</li>`).join('');
$('notes').innerHTML = notes.map(item => `<li>${escapeHtml(item)}</li>`).join('');
for (const id of ['page', 'filter']) $(id).addEventListener('change', rebuild);
$('search').addEventListener('input', renderDocument);
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {mode: selected, index, action, say} = button.dataset;
  if (selected) {
    mode = selected;
    document.querySelectorAll('[data-mode]').forEach(tab => tab.setAttribute('aria-pressed', tab === button));
    $('study').hidden = mode === 'document';
    $('document').hidden = mode !== 'document';
    revealed = false;
    window.speechSynthesis?.cancel();
    if (mode === 'document') renderDocument();
    else render();
  }
  if (button.id === 'shuffle') {
    shuffled = !shuffled;
    button.setAttribute('aria-pressed', shuffled);
    rebuild();
  }
  if (index !== undefined) go(Number(index));
  if (say) speak(say);
  if (action === 'flip') flip();
  if (action === 'prev') go(position - 1);
  if (action === 'next') go(position + 1);
  if (action === 'known' || action === 'review') rate(action);
  if (action === 'reset') {
    $('page').value = '0';
    $('filter').value = 'all';
    rebuild();
  }
});
document.addEventListener('keydown', event => {
  if (mode === 'document' || event.target.closest('input,select,button,summary') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'Space' && deck.length) {
    event.preventDefault();
    flip();
  }
  if (event.key === 'ArrowLeft') go(position - 1);
  if (event.key === 'ArrowRight') go(position + 1);
});
rebuild();
