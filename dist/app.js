const storagePrefix = document.getElementById('entries') ? 'dojo-notebook' : 'minna-24-25';
const byId = id => document.getElementById(id);
const game = byId('exercise');
const settings = byId('settings');
const side = byId('side-note');
const scopes = {
  all: () => true,
  minna: word => word.lessons.size > 0,
  notebook: word => word.notebook,
  calendar: word => ['weekday','date'].includes(word.group)
};
for (let n = 1; n <= 25; n++) scopes[n] = word => word.lessons.has(n);
for (const tag of ['history','verbs','k8','k9','k10']) scopes[tag] = word => word.sources.has(tag);

function updateLookup() {
  const query = normal(byId('lookup').value);
  const words = scopeWords().filter(w => [w.kanji,w.kana,w.romaji,w.vi].some(value => normal(value).includes(query)));
  const body = byId('entries');
  body.replaceChildren();
  for (const w of words) {
    const row = body.insertRow();
    for (const value of [w.id+1,w.kanji,w.kana,w.romaji,w.vi]) row.insertCell().textContent = value;
  }
  byId('found').textContent = words.length + ' mục';
}
byId('lookup').oninput = updateLookup;
document.querySelector('.lex').ontoggle = event => { if (event.target.open) updateLookup(); };
byId('scope').addEventListener('change', () => { if (document.querySelector('.lex').open) updateLookup(); });

const neighbors = [
  ['talk','sense','mind'], ['device','hand','sense'], ['way','transport','move','carry'],
  ['home','daily','time'], ['wash','wear','daily'], ['give','shop','carry'],
  ['food','daily','wash'], ['work','mind','talk'], ['exist','result','time']
];
const ambiguous = [
  ['おじいさん','おじいちゃん'], ['おばあさん','おばあちゃん'],
  ['じゅんび','じゅんびします'], ['てんきん','てんきんします']
];
let mode = 'quiz';
let quiz;
let match;
let timer = null;
let nextBoard = null;
const records = readRecords();

const mistakeKey = storagePrefix + '-quiz-mistakes';
const recoveryKey = storagePrefix + '-quiz-recovery';
const mistakeCounts = readCounts(mistakeKey);
const correctStreaks = readCounts(recoveryKey);
const recoveryTarget = 3;

function readCounts(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    return new Map(Object.entries(saved).filter(([, count]) => Number.isSafeInteger(count) && count > 0));
  } catch {
    return new Map();
  }
}

function paintMistakes() {
  const ranked = vocabulary.filter(word => mistakeCounts.has(word.ja))
    .sort((a, b) => mistakeCounts.get(b.ja) - mistakeCounts.get(a.ja) || a.id - b.id)
    .slice(0, 8);
  const list = byId('mistake-list');
  list.replaceChildren(...ranked.map(word => {
    const item = document.createElement('li');
    const term = document.createElement('span');
    const japanese = document.createElement('strong');
    japanese.lang = 'ja';
    japanese.textContent = word.ja;
    const meaning = document.createElement('small');
    meaning.textContent = word.vi;
    term.append(japanese, meaning);
    const count = document.createElement('span');
    count.className = 'mistake-count';
    count.textContent = mistakeCounts.get(word.ja) + ' lần';
    item.append(term, count);
    return item;
  }));
  list.hidden = ranked.length === 0;
  byId('mistake-empty').hidden = ranked.length > 0;
}

function saveCounts(key, counts) {
  try {
    localStorage.setItem(key, JSON.stringify(Object.fromEntries(counts)));
  } catch {}
}

function recordMistake(word) {
  mistakeCounts.set(word.ja, (mistakeCounts.get(word.ja) || 0) + 1);
  saveCounts(mistakeKey, mistakeCounts);
  if (correctStreaks.delete(word.ja)) saveCounts(recoveryKey, correctStreaks);
  paintMistakes();
}

function recordCorrect(word) {
  if (!mistakeCounts.has(word.ja)) return;
  const streak = correctStreaks.get(word.ja) || 0;
  if (streak >= recoveryTarget) return;
  correctStreaks.set(word.ja, streak + 1);
  saveCounts(recoveryKey, correctStreaks);
}

const speech = window.speechSynthesis;
const supportsSpeech = Boolean(speech && window.SpeechSynthesisUtterance);
const autoSpeak = byId('auto-speak');
const voicePreference = storagePrefix + '-auto-speak';
let currentSpeech = null;
autoSpeak.disabled = !supportsSpeech;
try {
  autoSpeak.checked = localStorage.getItem(voicePreference) !== 'off';
} catch {
  autoSpeak.checked = true;
}


function stopSpeech() {
  currentSpeech = null;
  if (supportsSpeech) speech.cancel();
}

function speakWord(word, manual = false) {
  if (!supportsSpeech || (!manual && !autoSpeak.checked)) return;
  stopSpeech();
  const status = byId('speech-status');
  if (status) status.textContent = '';
  const reading = quizKana(word);
  const utterance = new SpeechSynthesisUtterance(reading);
  utterance.lang = 'ja-JP';
  utterance.rate = 0.9;
  const voice = speech.getVoices().find(v => /^ja/i.test(v.lang));
  if (voice) utterance.voice = voice;
  currentSpeech = utterance;
  utterance.onerror = event => {
    if (status && currentSpeech === utterance && event.error !== 'canceled') status.textContent = 'Kiểm tra giọng tiếng Nhật hoặc bấm Nghe lại.';
  };
  speech.speak(utterance);
}

function playCurrentQuestion() {
  const question = quiz?.questions[quiz.index];
  if (question && (question.from === 'ja' || question.picked)) speakWord(question.word);
}

function syncQuickAudio() {
  const button = byId('quick-audio');
  if (!button) return;
  button.setAttribute('aria-pressed', String(autoSpeak.checked));
  button.firstElementChild.textContent = autoSpeak.checked ? 'Bật' : 'Tắt';
}

autoSpeak.addEventListener('change', () => {
  syncQuickAudio();
  try { localStorage.setItem(voicePreference, autoSpeak.checked ? 'on' : 'off'); } catch {}
  if (autoSpeak.checked) playCurrentQuestion();
  else stopSpeech();
});

function readRecords() {
  try {
    const data = JSON.parse(localStorage.getItem(storagePrefix + '-records') || '{}');
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function scopeWords(scope = byId('scope').value) {
  return vocabulary.filter(scopes[scope]);
}
const decks = new Map();
function drawWords(kind, scope, pool, count, compatible, priority = []) {
  const key = kind + ':' + scope;
  let deck = decks.get(key);
  if (!deck?.length) deck = shuffle(pool);
  if (priority.length) deck = deck.filter(word => !priority.includes(word));
  const chosen = [...priority];
  while (chosen.length < count) {
    if (!deck.length) {
      if (compatible) break;
      const next = shuffle(pool);
      deck = next.filter(word => !chosen.includes(word)).concat(next.filter(word => chosen.includes(word)));
    }
    const index = compatible ? deck.findIndex(word => chosen.every(previous => compatible(previous, word))) : 0;
    if (index === -1) break;
    chosen.push(deck.splice(index, 1)[0]);
  }
  decks.set(key, deck);
  return chosen;
}
function lessonLabel(word) {
  if (word.lessons.size) return 'Minna · Bài ' + [...word.lessons].join(', ');
  if (!word.lesson) return 'Sổ tay';
  return word.lesson ? 'Bài ' + word.lesson : 'Từ mở rộng';
}
function conflicts(a, b) {
  return a.ja === b.ja || a.vi === b.vi ||
    ambiguous.some(set => set.includes(a.ja) && set.includes(b.ja));
}
function quizKana(word) {
  return word.ja.replace(/（[^）]*）|\([^)]*\)/g, '').trim();
}

function quizConflicts(a, b) {
  return quizKana(a) === quizKana(b) || conflicts(a, b);
}

function optionsFor(word, pool, direction, usage) {
  const peer = direction === 'ja' ? 'vi' : 'ja';
  const base = quizKana(word).slice(0, -2);
  const ranked = shuffle(pool.filter(candidate => !quizConflicts(word, candidate))).map(candidate => {
    const other = quizKana(candidate).slice(0, -2);
    const similarKana = base[0] === other[0];
    const sameGroup = candidate.group === word.group;
    const related = neighbors.some(set => set.includes(word.group) && set.includes(candidate.group));
    const lengthPenalty = Math.abs(peer === 'ja' ? quizKana(word).length - quizKana(candidate).length : word.vi.length - candidate.vi.length) * (peer === 'ja' ? 0.29 : 0.08);
    return {candidate, weight: (sameGroup ? 6 : related ? 2.5 : 0) +
      (similarKana && peer === 'ja' ? 3 : 0) - lengthPenalty - 2 * (usage?.get(candidate.id) ?? 0) + Math.random() * 2};
  }).sort((a, b) => b.weight - a.weight);
  const picks = [word];
  for (const {candidate} of ranked) {
    if (picks.every(previous => !quizConflicts(previous, candidate))) picks.push(candidate);
    if (picks.length === 4) break;
  }
  return shuffle(picks);
}
const exposureKey = storagePrefix + '-quiz-exposure-v1';
let exposure;
try {
  exposure = new Map(JSON.parse(localStorage.getItem(exposureKey) || '[]'));
} catch {
  exposure = new Map();
}
let shownCount = Math.max(0, ...Array.from(exposure.values()).filter(Number.isSafeInteger));

function drawQuizWords(scope, pool, count) {
  const lastSeen = word => exposure.get(quizKana(word)) || 0;
  const ordered = shuffle(pool).sort((a,b) => lastSeen(a) - lastSeen(b));
  const reviews = ordered.filter(word => {
    const last = lastSeen(word);
    return last && shownCount - last >= 20 && mistakeCounts.has(word.ja) &&
      (correctStreaks.get(word.ja) || 0) < recoveryTarget;
  }).sort((a,b) => lastSeen(a) - lastSeen(b) || mistakeCounts.get(b.ja) - mistakeCounts.get(a.ja));
  const chosen = [];
  const prompts = new Set();
  const add = word => {
    if (!word || prompts.has(quizKana(word))) return false;
    prompts.add(quizKana(word));
    chosen.push(word);
    return true;
  };
  let next = 0, review = 0;
  while (chosen.length < count && next < ordered.length) {
    if ((chosen.length + 1) % 10 === 0) {
      while (review < reviews.length && !add(reviews[review++])) {}
      if (chosen.length === count) break;
    }
    add(ordered[next++]);
  }
  if (chosen.length < count) {
    const used = new Set(chosen);
    chosen.push(...ordered.filter(word => !used.has(word)).slice(0,count-chosen.length));
  }
  return chosen;
}

function noteExposure(question) {
  if (question.shown) return;
  question.shown = true;
  exposure.set(quizKana(question.word), ++shownCount);
  try { localStorage.setItem(exposureKey, JSON.stringify([...exposure])); } catch {}
}
function startQuiz(retryWords, scope = byId('scope').value) {
  const pool = scopeWords(scope);
  const length = byId('length').value;
  const direction = byId('direction').value;
  const usage = new Map();
  const entries = retryWords ? shuffle(retryWords) :
    drawQuizWords(scope, pool, length === 'all' ? pool.length : Math.min(Number(length), pool.length));
  const questions = entries.map(word => {
    const from = direction === 'mix' ? (Math.random() < 0.5 ? 'ja' : 'vi') : direction;
    const choices = optionsFor(word, pool, from, usage);
    for (const choice of choices) {
      if (choice !== word) usage.set(choice.id, (usage.get(choice.id) || 0) + 1);
    }
    return {word, from, choices, picked: null};
  });
  quiz = {questions, scope, index: 0, correct: 0};
  stopSpeech();
  paintQuiz();
  playCurrentQuestion();
}
function quizTop(index, count, correct, completed) {
  return '<div class="stat-row"><span>Câu <b>' + (index + 1) + '</b> / ' + count +
    '</span><span>Đúng <b>' + correct + '</b></span></div>' +
    '<div class="track" role="progressbar" aria-label="Tiến độ" aria-valuemax="' + count +
    '" aria-valuenow="' + completed + '"><div class="fill" style="width:' +
    (100 * completed / count) + '%"></div></div>';
}
function paintQuiz() {
  const {index, questions, correct} = quiz;
  const current = questions[index];
  if (!current) return paintQuizResult();
  noteExposure(current);
  const {word, from, choices, picked} = current;
  const to = from === 'ja' ? 'vi' : 'ja';
  const done = picked !== null;
  const canListen = from === 'ja' || done;
  const audio = canListen ? '<div class="prompt-audio"><button type="button" class="listen" id="listen"' +
    (supportsSpeech ? '' : ' disabled') + '><span aria-hidden="true">♫</span> Nghe lại</button>' +
    '<span id="speech-status" role="status">' +
    (supportsSpeech ? '' : 'Trình duyệt này chưa hỗ trợ phát âm.') + '</span></div>' : '';
  game.innerHTML = quizTop(index, questions.length, correct, index + Number(done)) +
    '<div class="prompt"><small>' + (from === 'ja' ? 'Chọn nghĩa tiếng Việt' : 'Chọn từ tiếng Nhật') +
    '</small><p class="prompt-word" id="question" tabindex="-1" lang="' + from + '">' + (from === 'ja' ? quizKana(word) : word.vi) + '</p>' + audio +
    '<button type="button" class="listen quick-audio" id="quick-audio"' +
    (supportsSpeech ? '' : ' disabled') + '>Tự đọc <span aria-hidden="true"></span></button></div>' +
    '<div class="answers">' + choices.map((choice, i) => {
      const result = done && choice === word ? ' correct' : done && choice === picked ? ' wrong' : '';
      const translation = done ? '<small class="choice-translation" lang="' + from + '">' +
        choice[from] + '</small>' : '';
      return '<button type="button" class="choice' + result + '" data-choice="' + i + '"' + (done ? ' disabled' : '') + '>' +
        '<kbd>' + 'ABCD'[i] + '</kbd><span lang="' + to + '">' + (to === 'ja' && !done ? quizKana(choice) : choice[to]) + '</span>' + translation + '</button>';
    }).join('') + '</div>' +
    '<div class="exercise-actions"><p class="feedback" aria-live="polite">' +
      (!done ? 'Chọn một trong bốn đáp án.' : (picked === word ? '<strong class="good">Chính xác</strong>' : '<strong class="bad">Chưa đúng</strong>') +
        ' · <span lang="ja">' + word.ja + '</span> · ' + word.vi) +
    '</p><button class="primary" id="next" type="button"' + (done ? '' : ' hidden') + '>' +
      (index + 1 === questions.length ? 'Xem kết quả' : 'Câu tiếp theo') + '</button></div>';
  game.querySelectorAll('[data-choice]').forEach(button => {
    button.onclick = () => selectAnswer(Number(button.dataset.choice));
  });
  syncQuickAudio();
  byId('quick-audio').onclick = () => {
    autoSpeak.checked = !autoSpeak.checked;
    autoSpeak.dispatchEvent(new Event('change'));
  };
  if (canListen) byId('listen').onclick = () => speakWord(word, true);
  byId('next').onclick = nextQuestion;
}
function selectAnswer(i) {
  const question = quiz.questions[quiz.index];
  if (!question || question.picked || !question.choices[i]) return;
  question.picked = question.choices[i];
  if (question.picked === question.word) {
    quiz.correct++;
    recordCorrect(question.word);
  } else {
    recordMistake(question.word);
  }
  paintQuiz();
  if (question.from === 'vi') speakWord(question.word);
  byId('next').focus({preventScroll: true});
}
function nextQuestion() {
  if (!quiz.questions[quiz.index]?.picked) return;
  quiz.index++;
  stopSpeech();
  paintQuiz();
  playCurrentQuestion();
  (byId('question') || byId('quiz-result')).focus({preventScroll:true});
}
function paintQuizResult() {
  const wrong = quiz.questions.filter(question => question.picked !== question.word);
  game.innerHTML = '<div class="summary"><small>Kết quả trắc nghiệm</small><h2 id="quiz-result" tabindex="-1">' +
    (wrong.length ? 'Hoàn thành bài luyện' : 'Đúng hết!') + '</h2><strong class="score">' +
    quiz.correct + ' / ' + quiz.questions.length + '</strong><p>' + Math.round(quiz.correct / quiz.questions.length * 100) +
    '% chính xác</p><button type="button" class="primary" id="new-quiz">Làm đề mới</button>' +
    (wrong.length ? ' <button type="button" class="secondary" id="retry">Ôn lại câu sai</button>' : '') +
    '</div>' + (wrong.length ? '<div class="review"><h2>Câu cần ôn</h2>' + wrong.map(({word, from, picked}) =>
      '<div class="review-row"><strong lang="ja">' + word.ja + '</strong><div>' + word.vi +
      ' · ' + lessonLabel(word) + '<small>Bạn chọn ' + picked[from === 'ja' ? 'vi' : 'ja'] + '</small></div></div>').join('') + '</div>' : '');
  byId('new-quiz').onclick = () => startQuiz();
  if (wrong.length) byId('retry').onclick = () => startQuiz(wrong.map(item => item.word), quiz.scope);
}

function matchConfig() {
  const scope = byId('scope').value;
  const duration = Number(byId('duration').value);
  return {scope, duration, key: scope + ':' + duration};
}
function recordFor(key) {
  return Number.isFinite(records[key]) ? records[key] : 0;
}
function clearRound() {
  clearInterval(timer);
  clearTimeout(nextBoard);
  timer = null;
  nextBoard = null;
  match = null;
}
function setMatchControls(running) {
  byId('scope').disabled = running;
  byId('duration').disabled = running;
  byId('restart').hidden = running;
}
function paintMatchSetup() {
  clearRound();
  setMatchControls(false);
  const config = matchConfig();
  const best = recordFor(config.key);
  game.innerHTML = '<div class="match-intro"><small>Nối từ tính giờ</small><h2>' + config.duration +
    ' giây nối từ</h2><strong class="score">' + best +
    '</strong><p>Kỷ lục số cặp đúng với cài đặt hiện tại.<br>Chọn một từ tiếng Nhật và nghĩa tiếng Việt tương ứng.</p>' +
    '<button type="button" class="primary" id="start-match">Bắt đầu</button></div>';
  byId('start-match').onclick = startMatch;
}
function newBoard() {
  const picked = drawWords('match', match.scope, match.pool, 6, (a, b) => !conflicts(a, b));
  match.columns = {ja: shuffle(picked), vi: shuffle(picked)};
  match.solved = new Set();
  match.selected = null;
  match.wrong = null;
  paintBoard();
}
function startMatch() {
  const config = matchConfig();
  const pool = scopeWords(config.scope);
  match = {
    ...config, pool, until: performance.now() + config.duration * 1000,
    score: 0, misses: 0, board: 1, initialBest: recordFor(config.key)
  };
  setMatchControls(true);
  newBoard();
  timer = setInterval(tick, 80);
}
function paintBoard() {
  game.innerHTML = '<div class="stat-row"><span>Còn <b id="seconds"></b> giây</span><span>Đúng <b id="pairs">' +
    match.score + '</b></span><span>Kỷ lục <b>' + match.initialBest + '</b></span></div>' +
    '<div class="track" role="progressbar" aria-label="Thời gian còn lại" id="timer-track" aria-valuemax="' +
    match.duration + '"><div class="fill" id="time-fill"></div></div>' +
    '<div class="match-columns">' + ['ja','vi'].map(lang =>
      '<div class="match-column"><span class="column-label">' + (lang === 'ja' ? 'Tiếng Nhật' : 'Tiếng Việt') + '</span>' +
        match.columns[lang].map(word => '<button type="button" class="tile" lang="' + lang +
          '" aria-pressed="false" data-lang="' + lang + '" data-id="' + word.id + '">' + word[lang] + '</button>').join('') + '</div>'
    ).join('') + '</div>' +
    '<div class="exercise-actions"><p class="feedback" id="match-feedback" aria-live="polite">Bảng ' + match.board +
    ' · Chọn một từ ở mỗi cột.</p><button type="button" class="secondary" id="quit-match">Bỏ lượt</button></div>';
  game.querySelectorAll('.tile').forEach(button => { button.onclick = () => selectTile(button); });
  byId('quit-match').onclick = paintMatchSetup;
  tick();
}
function tick() {
  if (!match) return;
  const left = Math.max(0, match.until - performance.now());
  if (!left) return finishMatch();
  const seconds = Math.ceil(left / 1000);
  const secondsLabel = byId('seconds');
  if (secondsLabel.textContent !== String(seconds)) {
    secondsLabel.textContent = seconds;
    byId('timer-track').setAttribute('aria-valuenow', String(seconds));
  }
  byId('time-fill').style.width = left / (match.duration * 10) + '%';
}
function selectTile(button) {
  if (performance.now() >= match.until) return finishMatch();
  const tile = {lang: button.dataset.lang, id: Number(button.dataset.id), button};
  const previous = match.selected;
  match.wrong?.forEach(item => item.classList.remove('miss'));
  match.wrong = null;
  if (!previous || previous.lang === tile.lang) {
    if (previous) pressTile(previous.button, false);
    match.selected = previous?.button === button ? null : tile;
    if (match.selected) pressTile(button, true);
    return;
  }
  pressTile(previous.button, false);
  match.selected = null;
  const feedback = byId('match-feedback');
  if (tile.id !== previous.id) {
    match.misses++;
    match.wrong = [previous.button, button];
    match.wrong.forEach(item => item.classList.add('miss'));
    feedback.textContent = 'Chưa đúng. Chọn lại một cặp.';
    feedback.className = 'feedback bad';
    return;
  }
  match.score++;
  match.solved.add(tile.id);
  byId('pairs').textContent = match.score;
  for (const item of [previous.button, button]) {
    item.classList.add('hit');
    item.disabled = true;
  }
  const completed = match.solved.size === match.columns.ja.length;
  feedback.className = 'feedback good';
  feedback.textContent = completed ? 'Xong bảng! Đang nạp từ mới…' : 'Đúng! +1 cặp';
  if (completed) {
    nextBoard = setTimeout(() => {
      match.board++;
      newBoard();
    }, 180);
  }
}
function pressTile(button, pressed) {
  button.classList.toggle('selected', pressed);
  button.setAttribute('aria-pressed', String(pressed));
}
function finishMatch() {
  const {score, misses, key, initialBest, duration} = match;
  clearRound();
  setMatchControls(false);
  const isRecord = score > initialBest;
  let saved = true;
  if (isRecord) {
    records[key] = score;
    try { localStorage.setItem(storagePrefix + '-records', JSON.stringify(records)); } catch { saved = false; }
  }
  game.innerHTML = '<div class="summary"><small>Hết ' + duration + ' giây</small><h2 id="match-result" tabindex="-1">' +
    (isRecord ? 'Kỷ lục mới!' : 'Hoàn thành lượt chơi') + '</h2><strong class="score">' + score +
    ' cặp</strong><p>Ghép nhầm ' + misses + ' lần · Kỷ lục ' + recordFor(key) + ' cặp' +
    (saved ? '' : '<br>Kỷ lục được giữ trong phiên này.') +
    '</p><button type="button" class="primary" id="play-again">Chơi lại</button></div>';
  byId('play-again').onclick = startMatch;
  byId('match-result').focus({preventScroll:true});
  paintSideNote();
}
function paintSideNote() {
  if (mode === 'quiz') {
    side.innerHTML = '<h2>Phím tắt</h2><ul><li><strong>A–D</strong> hoặc <strong>1–4</strong> để chọn đáp án</li><li><strong>Enter</strong> để sang câu tiếp theo</li></ul>';
    return;
  }
  const {scope, duration} = matchConfig();
  side.innerHTML = '<h2>Kỷ lục của bạn</h2><ul>' + [30, 60, 90].map(seconds =>
    '<li>' + (duration === seconds ? '<strong>' + seconds + ' giây</strong>' : seconds + ' giây') +
    ' · ' + (recordFor(scope + ':' + seconds) || '0') + ' cặp</li>').join('') + '</ul>';
}
function activate(tab) {
  if (tab === mode) return;
  mode = tab;
  stopSpeech();
  clearRound();
  setMatchControls(false);
  const quizMode = tab === 'quiz';
  byId('quiz-tab').setAttribute('aria-pressed', quizMode);
  byId('match-tab').setAttribute('aria-pressed', !quizMode);
  byId('quiz-options').hidden = !quizMode;
  byId('match-options').hidden = quizMode;
  byId('restart').textContent = quizMode ? 'Tạo đề mới' : 'Bắt đầu lượt chơi';
  if (quizMode) {
    paintQuiz();
    playCurrentQuestion();
  } else paintMatchSetup();
  paintSideNote();
}

byId('header-count').textContent = vocabulary.length;
byId('quiz-tab').onclick = () => activate('quiz');
byId('match-tab').onclick = () => activate('match');
byId('restart').onclick = () => mode === 'quiz' ? startQuiz() : startMatch();
settings.onchange = event => {
  if (mode === 'match' && !match) {
    paintMatchSetup();
    paintSideNote();
  } else if (mode === 'quiz' && event.target === byId('scope')) {
    byId('length').options[2].disabled = scopeWords().length < 30;
    if (byId('length').selectedOptions[0].disabled) byId('length').value = 'all';
    startQuiz();
  }
};
document.addEventListener('keydown', event => {
  if (mode !== 'quiz' || event.altKey || event.ctrlKey || event.metaKey ||
      event.repeat || event.target.closest('select, input, textarea, [contenteditable]')) return;
  const key = event.key.toLowerCase();
  const index = ['a','b','c','d'].indexOf(key);
  if (index !== -1 || /^[1-4]$/.test(key)) {
    event.preventDefault();
    selectAnswer(index === -1 ? Number(key) - 1 : index);
  }
  if (key === 'enter' && !event.target.closest('button') && quiz.questions[quiz.index]?.picked) {
    event.preventDefault();
    nextQuestion();
  }
});
startQuiz();
paintSideNote();
paintMistakes();
