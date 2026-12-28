const source = `1|Khi ai đó tốt nghiệp, sinh nhật, thi đỗ, kết hôn...|おめでとうございます|Nghĩa: Chúc mừng.
2|Khi ai đó nhắc nhở gì đó và mình trả lời|かしこまりました|わかりました|Nghĩa: Tôi hiểu rồi, tôi biết rồi.
3|Đồng ý khi ai đó giúp đỡ|おねがいします|Nghĩa: Làm phiền bạn.
4|Kết thúc phần giới thiệu bản thân|これからおせわになります|どうぞよろしくおねがいします
5|Đáp trả cho câu どうぞよろしくおねがいします|こちらこそよろしく
6|Đưa ra lời đề nghị muốn làm gì đó cho người khác|～V ましょうか。|Nghĩa: Để tôi làm V cho bạn.
7|Muốn cửa hàng cho xem|N をみせてください。|Nghĩa: Cho tôi xem N.
8|Chọn đồ muốn lấy|N をください。|Nghĩa: Lấy cho tôi N.
9|Khi không nghe rõ và muốn giáo viên hay ai đó nói lại|もういちどおねがいします。|Nghĩa: Làm ơn nói lại, cho nghe lại một lần nữa.
10|Khi không nhìn thấy rõ chữ giáo viên viết trên bảng vì chữ nhỏ hay vì lý do gì đó|すみません、よくみえません。|Nghĩa: Xin lỗi, em không nhìn thấy rõ.
11|Đáp trả lời cảm ơn|どういたしまして。|いいえ、いいえ。|Nghĩa: Không có gì.
12|Khi tới nhà người khác không biết họ có nhà hay không|ごめんください。
13|Mời khách vô nhà mình|Trường hợp 1:|どうぞおあがりください。|Nghĩa: Mời anh/chị vào nhà.|Trường hợp 2:|いらっしゃい。|Nghĩa: Mừng anh/chị đến chơi.
14|Mời khách vào quán|いらっしゃいませ。|Nghĩa: Kính chào quý khách.
15|Xin phép bước vào một nơi nào đó hoặc vào nhà người ta|しつれいします。|Nghĩa: Tôi xin phép, xin thất lễ.
16|Những dạng mời, rủ dùng cái gì đó|N はいかがですか。|N でも V ませんか。|N でもいかがですか。|N を V ませんか。|Đáp lại lời mời, rủ:|いいですね。|V ましょう！
17|Trước khi ăn hoặc đáp trả lại khi họ mời dùng|いただきます。
18|Sau khi ăn|ごちそうさまでした。|Nghĩa: Cảm ơn vì bữa ăn.
19|Người khác tới nhà mình chơi xong về|またいらっしゃってください。|Nghĩa: Hẹn lần sau đến chơi.
20|Người đi về nói gì khi chơi ở nhà người khác xong|きょうはどうもありがとうございました。|Nghĩa: Hôm nay tôi xin cảm ơn bạn.|Hoặc:|おじゃましました。|Nghĩa: Tôi đã làm phiền bạn.
21|Khi họ mời dùng cái gì đó mà mình từ chối|けっこうです。|Nghĩa: Được rồi ạ.
22|Yêu cầu hoặc nhờ người khác làm gì đó|V てください。|V てくれませんか。|V てくださいませんか。|V てもらえませんか。|V ていただけませんか。|Bốn cách sau lịch sự hơn.
23|Muốn xin phép được làm gì đó cho bản thân|V てもいいですか。|V てもよろしいでしょうか。|V (sai khiến) て もらえませんか。|V (sai khiến) て いただけませんか。|V (sai khiến) て くれませんか。|V (sai khiến) て くださいませんか。|V (sai khiến) て ください。
24|Có việc gì đó phải về|そろそろしつれいします。|Nghĩa: Đã đến lúc tôi xin phép về.|Hoặc:|そろそろかえらないといけない。|そろそろかえらなければなりません。|Nghĩa: Đã đến lúc tôi phải về.|Hoặc:|そろそろでないといけない。
25|Trường hợp mình rủ mà bị từ chối thì mình sẽ nói gì?|ざんねんですね。|Nghĩa: Tiếc quá nhỉ.|Hoặc:|またこんどおねがいします。|Nghĩa: Hẹn lần sau.|Người rủ và người từ chối đều nói được câu またこんどおねがいします。
26|Khi muốn Taxi hay xe bus chở đến đâu đó|Địa điểm（まで）＋ おねがいします。
27|Người nói là người ở nhà tạm biệt người trong gia đình khi họ đi ra ngoài|いっていきます。|いっていらっしゃい。
28|Người đi nói|いってきます。|いってまいります。
29|Người về nhà nói|ただいま。
30|Người ở nhà ra đón|おかえりなさい。
31|Nhân viên lại hỏi món khách hàng|ごちゅうもんは？
32|Mình kêu nhân viên để gọi món|すみません。
33|Muốn người đợi mình một cách lịch sự|しょうしょうおまちください。|ちょっとまってください。|Nghĩa: Vui lòng đợi tôi một chút.
34|Khi ai đó bị ốm, mình nói gì?|おだいじに。|Nghĩa: Giữ gìn sức khỏe nhé.
35|Khi họ nhắc về ai đó bị ốm thì mình nói|それはいけません。|Nghĩa: Thế thì thật không tốt.
36|Lâu rồi mới gặp lại ai đó|ひさしぶり。|Hoặc:|しばらくですね。
37|Mời ai đó uống bia, rượu|いっぱいのみませんか。
38|Ai đó đã giúp đỡ mình trong công việc|いろいろおせわになりました。|Nghĩa: Anh/chị đã giúp đỡ tôi rất nhiều.
39|Dùng khi chia tay ai đó có lẽ lâu ngày mới gặp lại|どうぞおげんきで。|Nghĩa: Anh/chị giữ gìn sức khỏe nhé. Chúc anh/chị mạnh khỏe.
40|Muốn làm phiền, muốn trao đổi, hỏi người khác hoặc muốn nói chuyện|すみません、ちょっとおねがいがあるんですが。|すみません、ちょっとごそうだんしたいことがあるんですが。|すみません、ちょっとよろしいでしょうか。
41|Có việc muốn nhờ người khác|ちょっとおねがいがあるんですが。
42|Có chuyện muốn hỏi|ちょっとよろしいですか。
43|Người về trước ở công ty|おさきにしつれいします。
44|Ở lớp học hoặc đi chơi xong tạm biệt ai nấy về|じゃ、また。|Nghĩa: Vậy thì hẹn gặp lại.
45|Người ở lại nói người ta về trước|おさきにどうぞ。
46|Trước khi kết thúc lớp học hoặc cuộc họp thì giáo viên, giám đốc sẽ nói gì?|これでおわります。
47|Chào khi ai đó sau khi làm việc, học tập gì đó sau một ngày mệt|おつかれさまでした。
48|Các từ để xin lỗi|すみません。|ごめん。|ごめんなさい。|もうしわけありません。
49|Muốn hỏi khách hàng xác định sẽ làm gì|どうなさいますか。
50|Xin lỗi vì đã để anh/chị đợi|Người xin lỗi nói:|おまたせしました。|Người đợi trả lời:|いいえ、ぜんぜん。|だいじょうぶ。
51|Mình đến trễ thì nói|すみません、おそくなって。|Hoặc:|おそくなりました。
52|Anh/chị đã làm việc vất vả rồi|ごくろうさま。
53|Các cách hỏi đáp kính ngữ N4 có thể gặp|Câu hỏi:|N がいらっしゃいますか。|Nghĩa: Bạn có N không?|Ví dụ: Bạn có anh/chị/em không?|Câu trả lời:|N がおります。|Nghĩa: Tôi có N.
54|Hỏi đáp kính ngữ về địa điểm|Câu hỏi:|どこにいらっしゃいますか。|Nghĩa: Anh/chị đang ở đâu?|Câu trả lời:|N におります。|Nghĩa: Tôi ở N.
55|Ai đó khen mình giỏi cái gì đó thì mình trả lời lại|Ví dụ: Khen mình giỏi tiếng Nhật.|いいえ、まだまだです。|Hoặc:|とんでもない。
56|Muốn xin được ngồi vào chỗ ghế trống|ここ、いいですか。|Nghĩa: Chỗ này có được không ạ?|Hoặc:|こちら・ここ（～のせき）はあいていますか。|Nghĩa: Chỗ này, ghế này có trống chỗ không ạ?
57|Muốn tặng quà hoặc cái gì đó cho người khác|これ、ほんのきもちです。どうぞ。|Nghĩa: Đây là chút lòng thành của tôi.|Hoặc:|これ、おみやげです。どうぞ。|Có thể thay おみやげ bằng tên món quà.
58|Muốn mượn cái gì đó của người khác|Tên vật muốn mượn ＋ かしてもらえますか。|Nghĩa: Bạn cho tôi mượn... được không?
59|Muốn người khác hãy thử ăn, uống, mặc... cái gì đó|ちょっと V てみて（ください）。|Nghĩa: Hãy thử V.
60|Chúc ai đó trước khi họ đi ngủ|おやすみなさい！|Nghĩa: Chúc ngủ ngon.
61|Đáp trả cho câu hỏi おげんきですか|げんきです。|Hoặc:|おかげさまで。
62|Nhặt được gì đó trên đường hay trên tàu điện và đem đến đồn cảnh sát đưa cho họ|Đồn cảnh sát: こうばん。|Mẫu câu:|Địa điểm に đồ vật がおちていました。|Nghĩa: Đã có cái đồ vật đánh rơi ở địa điểm nào đó.
63|Ai đó đi du lịch hay đi chơi xa, mình ra tiễn thì nói|たのしんできて！|Nghĩa: Đi chơi vui vẻ nhé.
64|Khi muốn thanh toán bằng tiền mặt hay bằng thẻ|げんきんではらえますか。|カードではらえますか。|Nghĩa: Tôi có thể trả bằng tiền mặt hoặc thẻ được không?
65|Phân biệt 20 tuổi và ngày 20|はたち：20 tuổi.|はつか：Ngày 20.
66|Cấu trúc ～ましょうか|Đa số trong đề thi thường dùng để đưa ra lời đề nghị mình làm gì đó giúp cho người khác.|～ましょうか。
67|Học lại những nghi vấn từ hoặc từ vựng có hai từ trong ngoặc|おいくつ ＝ なんさい？|どなた ＝ だれ？|おてあらい ＝ トイレ。|どこ ＝ どちら？
68|Học kỹ các số phát âm gần giống nhau thường lừa|Tháng 4 và tháng 7:|しがつ：Tháng 4.|しちがつ：Tháng 7.|Ngày 4 và ngày 8:|よっか：Ngày 4.|ようか：Ngày 8.`;
const headings = [
'MẸO ĐOÁN NGAY ĐÁP ÁN MONDAI 3 VÀ 4 (N5 VÀ N4) – MONDAI 4, 5 CỦA N3, N2',
'Mondai 3: Có hình ngữ cảnh (mũi tên chỉ trên đầu người nói) và luôn có câu なんといいますか。',
'Mondai 4: Thường trả lời câu hỏi theo kiến thức ngữ pháp đã học. Đối với câu hỏi dài, đừng vội hoảng hốt, chỉ cần cố gắng lắng nghe câu hỏi có chứa nghi vấn từ (từ để hỏi) hay không, sau đó chọn câu trả lời phù hợp với nghi vấn từ đó.'
];
const tips = [
'Hỏi nghi vấn từ gì? Trả lời theo đuôi nghi vấn từ đó.',
'Nghe câu hỏi và câu trả lời giống y nhau đến 90% thì loại đáp án đó.',
'N4/N3/N2 muốn trả lời tốt Mondai bài 4 (bài 5 của N3/N2) thì phải học kỹ hai bài kính ngữ 49, 50 Minna.'
];
const notes = [
'Mục 27: Tài liệu gốc ghi 行って行きます (いっていきます). Đây là lỗi trong ngữ cảnh chào người ra khỏi nhà. Câu đúng mà người ở nhà sử dụng là いっていらっしゃい.',
'Mục 28: Người đi sử dụng いってきます hoặc いってまいります.',
'Mục 45: おさきにどうぞ có nghĩa là mời người khác đi trước. Khi đồng nghiệp xin phép về trước, câu đáp thông dụng là おつかれさまでした.',
'Mục 52: ごくろうさま thường được người cấp trên sử dụng với cấp dưới.',
'Mục 21: けっこうです trong tình huống từ chối lời mời có nghĩa là thôi, không cần đâu ạ.',
'Mẹo loại đáp án giống câu hỏi đến 90% là mẹo tham khảo trong tài liệu, không phải quy tắc tuyệt đối.',
'Các công thức chứa N và V phải được giữ nguyên, không tự ý tạo thêm câu ví dụ ngoài tài liệu.'
];
