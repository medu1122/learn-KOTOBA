const vocabulary = `
新しい|あたらしい|atarashii|Mới
出来ます|できます|dekimasu|Có thể, làm được
店|みせ|mise|Cửa hàng, tiệm
道|みち|michi|Đường, lối đi
側|そば|soba|Bên cạnh, gần
後ろ|うしろ|ushiro|Phía sau
火曜日|かようび|kayoubi|Thứ Ba
月曜日|げつようび|getsuyoubi|Thứ Hai
土曜日|どようび|doyoubi|Thứ Bảy
木曜日|もくようび|mokuyoubi|Thứ Năm
子供|こども|kodomo|Trẻ em, con cái
二人います|ふたりいます|futari imasu|Có hai người
鳥|とり|tori|Chim
泣きます|なきます|nakimasu|Khóc|こどもが なきます
鳴きます|なきます|nakimasu|Kêu, hót|とりが なきます
なります|なります|narimasu|Trở thành, trở nên|せんせいに なります
鳴ります|なります|narimasu|Reo, vang lên|ベルが なります
電気|でんき|denki|Điện, đèn điện
眼鏡|めがね|megane|Kính mắt
葉書|はがき|hagaki|Bưu thiếp
帽子|ぼうし|boushi|Mũ, nón
消します|けします|keshimasu|Tắt, xóa, dập tắt
試験|しけん|shiken|Kỳ thi, bài thi
全部|ぜんぶ|zenbu|Toàn bộ, tất cả
涼しい|すずしい|suzushii|Mát mẻ
もっと|もっと|motto|Hơn nữa, nhiều hơn
起きます|おきます|okimasu|Thức dậy, xảy ra|あさ おきます
置きます|おきます|okimasu|Đặt, để|ほんを おきます
待ちます|まちます|machimasu|Chờ, đợi
止まります|とまります|tomarimasu|Dừng lại|バスが とまります
泊まります|とまります|tomarimasu|Trọ, ở qua đêm|ホテルに とまります
始まります|はじまります|hajimarimasu|Bắt đầu
寒い|さむい|samui|Lạnh
暖かい|あたたかい|atatakai|Ấm áp
強い|つよい|tsuyoi|Mạnh, khỏe
強気|つよき|tsuyoki|Tự tin, cứng rắn
上着|うわぎ|uwagi|Áo khoác
持って行きます|もっていきます|motte ikimasu|Mang đi, đem đi
忘れます|わすれます|wasuremasu|Quên
渡します|わたします|watashimasu|Đưa, trao, giao
渡ります|わたります|watarimasu|Đi qua, băng qua
財布|さいふ|saifu|Ví tiền
落とします|おとします|otoshimasu|Làm rơi, đánh rơi
交番|こうばん|kouban|Đồn cảnh sát nhỏ
八百屋|やおや|yaoya|Cửa hàng rau củ
夕方|ゆうがた|yuugata|Chiều tối
お昼ごろ|おひるごろ|ohiru goro|Khoảng buổi trưa
してから|してから|shite kara|Sau khi làm
後で|あとで|ato de|Sau đó, lát nữa
飲みながら|のみながら|nominagara|Vừa uống vừa làm
借ります|かります|karimasu|Mượn, vay, thuê
水曜日|すいようび|suiyoubi|Thứ Tư
金曜日|きんようび|kinyoubi|Thứ Sáu
日曜日|にちようび|nichiyoubi|Chủ nhật
一日|ついたち|tsuitachi|Ngày 1
二日|ふつか|futsuka|Ngày 2
三日|みっか|mikka|Ngày 3
四日|よっか|yokka|Ngày 4
五日|いつか|itsuka|Ngày 5
六日|むいか|muika|Ngày 6
七日|なのか|nanoka|Ngày 7
八日|ようか|youka|Ngày 8
九日|ここのか|kokonoka|Ngày 9
十日|とおか|tooka|Ngày 10
二十日|はつか|hatsuka|Ngày 20
`.trim().split('\n').map((line,id) => {
  const [kanji,kana,romaji,vi,context] = line.split('|');
  const group = kana.endsWith('ます') ? 'verb' : kana.endsWith('ようび') ? 'weekday' : kana.endsWith('い') ? 'adj' : vi.startsWith('Ngày ') ? 'date' : 'other';
  return {notebook:id < 51,id,kanji,kana,romaji,ja:context || kana,vi,group};
});
const lessons = `24|くれます|cho mình hoặc người nhà mình|give|くれます|kuremasu
24|つれていきます|dẫn ai đó đi|give|連れて行きます|tsurete ikimasu
24|つれてきます|dẫn ai đó đến đây|give|連れて来ます|tsurete kimasu
24|おくります|đưa tiễn ai đó|give|送ります|okurimasu
24|しょうかいします|giới thiệu|talk|紹介します|shoukai shimasu
24|あんないします|hướng dẫn, dẫn đường, dẫn tham quan|talk|案内します|annai shimasu
24|せつめいします|giải thích|talk|説明します|setsumei shimasu
24|いれます|pha trà hoặc cà phê|work|入れます|iremasu
24|おじいさん|ông|family|おじいさん|ojiisan
24|おじいちゃん|ông, cách gọi thân mật|family|おじいちゃん|ojiichan
24|おばあさん|bà|family|おばあさん|obaasan
24|おばあちゃん|bà, cách gọi thân mật|family|おばあちゃん|obaachan
24|じゅんび|sự chuẩn bị|noun|準備|junbi
24|いみ|ý nghĩa|noun|意味|imi
24|おかし|bánh kẹo|food|お菓子|okashi
24|ぜんぶ|toàn bộ|adv|全部|zenbu
24|じぶんで|tự mình|adv|自分で|jibun de
24|ほかに|ngoài ra|adv|ほかに|hoka ni
24|ワゴンしゃ|xe ô tô kiểu wagon|noun|ワゴン車|wagonsha
24|おべんとう|cơm hộp|food|お弁当|obentou
24|ははのひ|Ngày của Mẹ|noun|母の日|haha no hi
24|なおします|sửa lại, sửa chữa|work|直します|naoshimasu
24|じゅんびします|chuẩn bị|work|準備します|junbi shimasu
25|かんがえます|suy nghĩ|work|考えます|kangaemasu
25|つきます|đến nơi|work|着きます|tsukimasu
25|りゅうがくします|đi du học|work|留学します|ryuugaku shimasu
25|とります|thêm tuổi|work|取ります|torimasu
25|いなか|vùng quê|noun|田舎|inaka
25|たいしかん|đại sứ quán|noun|大使館|taishikan
25|グループ|nhóm|noun|グループ|guruupu
25|チャンス|cơ hội|noun|チャンス|chansu
25|おく|một trăm triệu|noun|億|oku
25|もし|nếu, giả sử|adv|もし|moshi
25|いくら|dù bao nhiêu, dù đến mức nào|adv|いくら|ikura
25|てんきん|việc chuyển công tác|noun|転勤|tenkin
25|こと|việc, chuyện|noun|こと|koto
25|いっぱいのみましょう|cùng uống một ly nhé|phrase|一杯飲みましょう|ippai nomimashou
25|いろいろおせわになりました|cảm ơn vì đã giúp đỡ tôi nhiều|phrase|いろいろお世話になりました|iroiro osewa ni narimashita
25|がんばります|cố gắng hết sức|work|頑張ります|ganbarimasu
25|どうぞおげんきで|chúc bạn luôn mạnh khỏe|phrase|どうぞお元気で|douzo ogenki de
25|てんきんします|chuyển công tác|work|転勤します|tenkin shimasu`.split('\n');
for (const line of lessons) {
  const [lesson,kana,vi,group,kanji,romaji] = line.split('|');
  const existing = vocabulary.find(word => word.kanji === kanji && word.kana === kana);
  if (existing) existing.lesson = Number(lesson);
  else vocabulary.push({id:vocabulary.length,lesson:Number(lesson),kanji,kana,ja:kana,romaji,vi,group});
}
const normal = value => value.normalize('NFKC').toLowerCase().replace(/[・.,、。\s]/g,'');
const glosses = value => value.toLowerCase().split(/[,;(/]/).map(normal).filter(Boolean);
for (const word of vocabulary) {
  word.sources = new Set(['history']);
  word.lessons = new Set(word.lesson ? [word.lesson] : []);
}
for (const [kana,kanji,vi,tag,romaji,group,lesson] of importedWords) {
  const meanings = glosses(vi);
  let word = vocabulary.find(entry => normal(entry.kana) === normal(kana) &&
    ((normal(entry.kanji) === normal(kanji) && /[一-龥]/.test(kanji)) ||
     glosses(entry.vi).some(meaning => meanings.includes(meaning))));
  if (!word) {
    word = {id:vocabulary.length,kana,kanji,romaji,vi,ja:kana,group,sources:new Set(),lessons:new Set()};
    vocabulary.push(word);
  }
  word.sources.add(tag);
  if (tag !== 'textbook') word.sources.add('history');
  if (lesson) word.lessons.add(lesson);
  if (word.kanji === word.kana && kanji !== kana) word.kanji = kanji;
}
