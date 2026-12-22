// Death Stranding: 22 buổi. Mọi câu ví dụ và bài đọc đều tự viết, không trích từ game.
// w: [cụm tiếng Anh, nghĩa, câu ví dụ (cụm nằm trong [ ]), dịch câu, ghi chú (có thể bỏ)]
// read: từng câu [tiếng Anh, tiếng Việt]; q: [câu hỏi, [đáp án đúng, sai, sai]]
// Mỗi game gọi addGame một lần. Khóa bài (k) và mã từ là thứ tiến độ người học dựa vào: đừng đổi thứ tự bài cũ hay sửa cụm tiếng Anh.
const GAMES = {}, LES = {}, ITEMS = {};
const wordId = (game, en) => (game === "ds" ? "" : game + "-") + en.toLowerCase().replace(/[^a-z]+/g, "-");
function addGame({ id, name, short, chapters, lessons }) {
  const keys = []; let n = 0, u = 0;
  lessons.forEach((l, i) => {
    const k = l.ui ? id + "-ui" + u++ : id === "ds" ? String(n++) : id + "-" + n++;   // bài ui chèn vào không làm lệch khóa bài cũ
    keys.push(k); LES[k] = Object.assign(l, { g: id, k, n: i + 1 });
    l.w = l.w.map(([en, vi, s, sv, note]) => { const w = wordId(id, en); ITEMS[w] = { id: w, en, vi, s, sv, note, l: k, g: id }; return w; });
  });
  GAMES[id] = { id, name, short, chapters, keys };
}

addGame({ id: "ds", name: "Death Stranding", short: "Death Stranding", chapters: [
  { t: "Chữ trên màn hình", n: 2 },
  { t: "Nhận và giao hàng", n: 4 },
  { t: "Đường đi và thời tiết", n: 4 },
  { t: "Trang bị và sửa chữa", n: 3 },
  { t: "Nguy hiểm", n: 4 },
  { t: "Hội thoại và email", n: 5 },
], lessons: [
{ ui: 1, t: "Trạm máy và đơn hàng", w: [
  ["cargo", "hàng hóa mang theo", "Open the [cargo] menu before you leave.", "Mở menu hàng hóa trước khi đi."],
  ["standard order", "đơn hàng thường, làm thêm tùy thích", "[Standard orders] don't move the story forward.", "Đơn hàng thường không đẩy cốt truyện đi tiếp."],
  ["premium delivery", "giao hàng nâng cao: khó hơn, thưởng nhiều hơn", "[Premium delivery] adds an extra challenge.", "Giao hàng nâng cao có thêm thử thách."],
  ["condition", "tình trạng", "The [condition] of the cargo affects your score.", "Tình trạng hàng ảnh hưởng đến điểm của bạn.", "Nghĩa khác: điều kiện."],
  ["load capacity", "sức mang tối đa", "Your [load capacity] is almost full.", "Sức mang của bạn gần đầy rồi."],
  ["private room", "phòng riêng để nghỉ", "Rest in your [private room] to recover.", "Nghỉ trong phòng riêng để hồi phục."]],
  kind: "Màn hình trạm máy", read: [
  ["Standard orders are optional, but they earn you more likes.", "Đơn hàng thường không bắt buộc, nhưng giúp bạn có thêm lượt thích."],
  ["Choose premium delivery if you want a harder job and a better reward.", "Chọn giao hàng nâng cao nếu muốn việc khó hơn và thưởng tốt hơn."],
  ["Check the condition of your cargo before you confirm.", "Kiểm tra tình trạng hàng trước khi xác nhận."],
  ["If your load capacity is full, store something in your private locker first.", "Nếu đã đầy sức mang, hãy cất bớt đồ vào tủ riêng trước."]],
  q: [["Chọn premium delivery thì sao?", ["Khó hơn, thưởng nhiều hơn", "Dễ hơn, thưởng ít hơn", "Không được nhận thưởng"]],
      ["Đơn hàng thường có bắt buộc không?", ["Không bắt buộc", "Bắt buộc phải làm hết", "Chỉ bắt buộc đơn đầu tiên"]]],
  tip: "optional: không bắt buộc. Thấy chữ này là bạn được quyền bỏ qua.",
  quest: "Đến một trạm máy, mở menu và đọc từng dòng trước khi chọn." },

{ ui: 1, t: "Nút bấm khi di chuyển", w: [
  ["scan", "quét", "[Scan] the area before you move.", "Quét khu vực trước khi di chuyển."],
  ["keep your balance", "giữ thăng bằng", "It's hard to [keep your balance] on wet rocks.", "Thật khó giữ thăng bằng trên đá ướt."],
  ["equip", "lấy ra dùng, trang bị", "[Equip] the rope and aim at the ground.", "Lấy dây ra và ngắm xuống đất."],
  ["dismount", "xuống xe", "[Dismount] and walk the rest of the way.", "Xuống xe và đi bộ đoạn còn lại."],
  ["reload", "nạp đạn", "[Reload] while you're behind cover.", "Nạp đạn khi đang nấp."],
  ["adjust", "điều chỉnh", "[Adjust] the angle before you place it.", "Chỉnh góc trước khi đặt xuống."]],
  kind: "Gợi ý điều khiển", read: [
  ["Scan the ground ahead to see which areas are safe.", "Quét mặt đất phía trước để biết chỗ nào an toàn."],
  ["Hold both buttons to keep your balance on rough ground.", "Giữ cả hai nút để giữ thăng bằng trên nền gồ ghề."],
  ["Equip a ladder, then adjust its position before you place it.", "Lấy thang ra, rồi chỉnh vị trí trước khi đặt."],
  ["Dismount before you enter a narrow path.", "Xuống xe trước khi vào lối hẹp."]],
  q: [["Trước khi đặt thang nên làm gì?", ["Chỉnh vị trí", "Xuống xe", "Nạp đạn"]],
      ["Khi nào nên xuống xe?", ["Trước lối đi hẹp", "Sau khi quét xong", "Khi mất thăng bằng"]]],
  tip: "hold: giữ nút. press: bấm một cái. tap: bấm thật nhanh. Đọc nhầm ba từ này là làm mãi không được.",
  quest: "Để ý góc màn hình khi di chuyển và đọc tên từng nút bấm hiện ra." },

{ t: "Đơn hàng đầu tiên", w: [
  ["take on", "nhận làm (một việc, một đơn hàng)", "You can [take on] more than one order at a time.", "Bạn có thể nhận nhiều đơn hàng cùng lúc."],
  ["recipient", "người nhận", "The [recipient] is waiting at the shelter.", "Người nhận đang đợi ở hầm trú."],
  ["in good condition", "trong tình trạng tốt", "The medicine arrived [in good condition].", "Thuốc đến nơi trong tình trạng tốt."],
  ["drop off", "giao, để hàng lại một nơi", "[Drop off] the package at the front terminal.", "Để kiện hàng lại ở trạm máy phía trước."],
  ["urgent", "khẩn cấp", "This one is [urgent], so please hurry.", "Đơn này khẩn cấp, xin hãy nhanh lên."],
  ["make it through", "vượt qua được (chỗ khó, nguy hiểm)", "I didn't expect anyone to [make it through] that storm.", "Tôi không ngờ có ai vượt qua được cơn bão đó.", "Gốc là make it (làm được, tới được) + through (xuyên qua)."]],
  kind: "Email cảm ơn", read: [
  ["Thanks for taking on such an urgent order.", "Cảm ơn anh đã nhận một đơn khẩn cấp như vậy."],
  ["I honestly didn't expect anyone to make it through that rain.", "Thật lòng tôi không ngờ có ai vượt qua được cơn mưa đó."],
  ["The medicine arrived in good condition, and my wife is already recovering.", "Thuốc đến nơi còn tốt, và vợ tôi đang hồi phục rồi."],
  ["Next time, you can drop off the cargo outside and get some rest.", "Lần sau anh cứ để hàng bên ngoài rồi nghỉ ngơi đi."]],
  q: [["Vì sao người gửi ngạc nhiên?", ["Có người vượt được cơn mưa", "Thuốc bị hỏng trên đường", "Hàng đến nhầm người nhận"]],
      ["Lần sau Sam có thể làm gì?", ["Để hàng ở ngoài rồi nghỉ", "Mang hàng vào tận trong nhà", "Từ chối các đơn khẩn cấp"]]],
  tip: "didn't expect anyone to + động từ: không ngờ có ai lại làm được việc đó.",
  quest: "Mở một đơn hàng ở trạm, đọc phần mô tả và tìm xem ai là người nhận." },

{ t: "Đọc bảng đơn hàng", w: [
  ["objective", "mục tiêu, nhiệm vụ cần làm", "Your main [objective] is to reach the relay station.", "Mục tiêu chính của bạn là đến trạm trung chuyển."],
  ["time limit", "giới hạn thời gian", "There's a [time limit] on this delivery.", "Đơn giao này có giới hạn thời gian."],
  ["fragile", "dễ vỡ", "Be careful, the contents are [fragile].", "Cẩn thận, đồ bên trong dễ vỡ.", "Trong game đây cũng là tên một nhân vật."],
  ["quantity", "số lượng", "Check the [quantity] before you leave.", "Kiểm tra số lượng trước khi đi."],
  ["requirement", "yêu cầu, điều kiện", "The order has one special [requirement].", "Đơn hàng có một yêu cầu đặc biệt."],
  ["at least", "ít nhất", "Deliver [at least] three containers.", "Giao ít nhất ba thùng hàng."]],
  kind: "Mô tả đơn hàng", read: [
  ["Objective: deliver ceramic parts to the engineer.", "Mục tiêu: giao linh kiện gốm cho kỹ sư."],
  ["Quantity: four containers, of which at least two must arrive undamaged.", "Số lượng: bốn thùng, trong đó ít nhất hai thùng phải còn nguyên vẹn khi đến nơi."],
  ["The contents are fragile, so avoid falling or crossing deep water.", "Đồ bên trong dễ vỡ, nên tránh ngã hoặc băng qua chỗ nước sâu."],
  ["There is no time limit.", "Không giới hạn thời gian."]],
  q: [["Cần bao nhiêu thùng còn nguyên?", ["Ít nhất hai", "Cả bốn", "Đúng ba"]],
      ["Cách chơi hợp lý nhất cho đơn này?", ["Đi chậm, chọn đường bằng", "Chạy thật nhanh cho kịp giờ", "Bơi qua sông để đi tắt"]]],
  tip: "of which at least two: trong số đó ít nhất hai. Gặp which sau dấu phẩy thì nhìn lại danh từ ngay trước nó.",
  quest: "Xem ba đơn hàng bất kỳ và nói được đơn nào có giới hạn thời gian." },

{ t: "Hàng thất lạc", w: [
  ["misplace", "để thất lạc, để nhầm chỗ", "A porter [misplaced] this case near the river.", "Một người giao hàng để thất lạc chiếc hộp này gần sông."],
  ["belong to", "thuộc về", "This cargo [belongs to] someone in the city.", "Kiện hàng này thuộc về ai đó trong thành phố."],
  ["come across", "tình cờ gặp, bắt gặp", "If you [come across] any tools, pick them up.", "Nếu bắt gặp dụng cụ nào thì nhặt lên nhé."],
  ["leave behind", "bỏ lại", "Don't [leave] anything [behind].", "Đừng bỏ lại thứ gì.", "Tân ngữ thường nằm giữa: leave sth behind."],
  ["on the way", "trên đường đi", "I found it [on the way] here.", "Tôi tìm thấy nó trên đường đến đây."],
  ["in return", "để đáp lại", "Take these materials [in return].", "Hãy nhận chỗ vật liệu này để đáp lại."]],
  kind: "Tin nhắn", read: [
  ["I think another porter misplaced my toolbox somewhere on the way here.", "Tôi nghĩ một người giao hàng khác đã làm thất lạc hộp dụng cụ của tôi đâu đó trên đường đến đây."],
  ["It belonged to my father, so it means a lot to me.", "Nó từng là của cha tôi nên rất có ý nghĩa với tôi."],
  ["If you happen to come across it, please bring it back.", "Nếu tình cờ bắt gặp, xin hãy mang nó về."],
  ["I don't have much, but I'll give you some metal in return.", "Tôi không có nhiều, nhưng sẽ gửi lại anh ít kim loại."]],
  q: [["Vì sao hộp dụng cụ quan trọng?", ["Nó từng là của người cha", "Nó rất đắt và khó mua lại", "Nó cần cho đơn hàng sau"]],
      ["Sam được nhận gì?", ["Kim loại", "Thuốc", "Một đôi giày"]]],
  tip: "happen to + động từ: tình cờ. If you happen to see it = nếu tình cờ thấy nó.",
  quest: "Nhặt một kiện hàng thất lạc và đọc xem nó thuộc về nơi nào." },

{ t: "Báo cáo kết quả", w: [
  ["confirm", "xác nhận", "Please [confirm] the delivery at the terminal.", "Vui lòng xác nhận giao hàng tại trạm máy."],
  ["intact", "còn nguyên vẹn", "All six containers are [intact].", "Cả sáu thùng đều còn nguyên vẹn."],
  ["reward", "phần thưởng", "Your [reward] depends on the condition of the cargo.", "Phần thưởng phụ thuộc vào tình trạng hàng."],
  ["ahead of schedule", "sớm hơn dự kiến", "You finished [ahead of schedule].", "Bạn hoàn thành sớm hơn dự kiến."],
  ["rely on", "trông cậy vào", "People out here [rely on] porters like you.", "Người dân ngoài này trông cậy vào những người giao hàng như anh."],
  ["keep it up", "cứ tiếp tục phát huy", "Great work. [Keep it up]!", "Làm tốt lắm. Cứ thế phát huy nhé!"]],
  kind: "Báo cáo giao hàng", read: [
  ["Delivery confirmed: the cargo is intact and ahead of schedule.", "Đã xác nhận giao hàng: hàng nguyên vẹn và sớm hơn dự kiến."],
  ["Your reputation in this area has gone up.", "Danh tiếng của bạn trong khu vực này đã tăng."],
  ["As a reward, you now have access to new equipment.", "Phần thưởng là bạn được dùng trang bị mới."],
  ["The people here have come to rely on you, so keep it up.", "Người dân ở đây dần trông cậy vào bạn, hãy tiếp tục phát huy."]],
  q: [["Hàng đến nơi thế nào?", ["Nguyên vẹn và sớm", "Nguyên vẹn nhưng trễ", "Sớm nhưng hư hại"]],
      ["Phần thưởng là gì?", ["Được dùng trang bị mới", "Được nghỉ thêm một ngày", "Được tặng một chiếc xe"]]],
  tip: "have come to + động từ: dần dần trở nên. They have come to trust you = họ dần tin bạn.",
  quest: "Sau một lần giao hàng, đọc hết màn hình kết quả thay vì bấm bỏ qua." },

{ t: "Địa hình", w: [
  ["terrain", "địa hình", "The [terrain] gets rough past the bridge.", "Qua cây cầu thì địa hình trở nên gồ ghề."],
  ["steep", "dốc đứng", "That slope is too [steep] to climb.", "Con dốc đó quá đứng, không leo được."],
  ["watch your step", "đi cẩn thận, để ý bước chân", "[Watch your step], the rocks are wet.", "Đi cẩn thận, đá đang ướt."],
  ["slip", "trượt chân", "It's easy to [slip] on the moss.", "Rất dễ trượt chân trên rêu."],
  ["cliff", "vách đá", "Use a rope to get down the [cliff].", "Dùng dây để xuống vách đá."],
  ["go around", "đi vòng qua", "You can climb it or [go around].", "Bạn có thể leo qua hoặc đi vòng."]],
  kind: "Radio dẫn đường", read: [
  ["The terrain ahead is steep, and there's a cliff on your left.", "Địa hình phía trước dốc, và có vách đá bên trái anh."],
  ["You could climb down, but with that much weight you might slip.", "Anh có thể leo xuống, nhưng mang nặng thế thì dễ trượt."],
  ["It takes longer to go around, but it's the safer choice.", "Đi vòng thì lâu hơn, nhưng an toàn hơn."],
  ["Whatever you decide, watch your step.", "Dù anh quyết định thế nào, hãy đi cẩn thận."]],
  q: [["Vì sao leo xuống lại nguy hiểm?", ["Đang mang quá nặng", "Trời sắp tối rồi", "Có kẻ địch bên dưới"]],
      ["Người nói cho rằng cách nào an toàn hơn?", ["Đi vòng", "Leo xuống", "Quay về"]]],
  tip: "Whatever you decide: dù bạn quyết định thế nào. Tương tự: whoever, wherever, whenever.",
  quest: "Quét địa hình trước một con dốc và tự tả bằng hai từ tiếng Anh vừa học." },

{ t: "Sông và cầu", w: [
  ["current", "dòng chảy", "The [current] is stronger than it looks.", "Dòng chảy mạnh hơn vẻ ngoài.", "Cũng có nghĩa: hiện tại (current location)."],
  ["shallow", "nông", "Cross where the water is [shallow].", "Hãy băng qua chỗ nước nông."],
  ["sweep away", "cuốn trôi", "The river nearly [swept] me [away].", "Dòng sông suýt cuốn tôi đi."],
  ["upstream", "phía thượng nguồn", "There's a bridge further [upstream].", "Có một cây cầu xa hơn về phía thượng nguồn."],
  ["cross", "băng qua", "Don't try to [cross] at night.", "Đừng cố băng qua vào ban đêm."],
  ["shortcut", "đường tắt", "This ladder makes a good [shortcut].", "Cái thang này tạo thành đường tắt khá tốt."]],
  kind: "Biển báo", read: [
  ["Warning: strong current after heavy rain.", "Cảnh báo: dòng chảy mạnh sau mưa lớn."],
  ["Two porters were swept away here last month while looking for a shortcut.", "Tháng trước hai người giao hàng bị cuốn trôi ở đây khi tìm đường tắt."],
  ["The water is shallow about two hundred meters upstream.", "Nước nông ở khoảng hai trăm mét phía thượng nguồn."],
  ["Cross there, or wait until the water goes down.", "Hãy băng qua ở đó, hoặc đợi nước rút."]],
  q: [["Nên băng qua ở đâu?", ["200 m phía thượng nguồn", "200 m phía hạ nguồn", "Ngay tại chỗ có biển báo"]],
      ["Hai người kia gặp nạn khi đang làm gì?", ["Tìm đường tắt", "Sửa cầu", "Giao hàng ban đêm"]]],
  tip: "were swept away: bị cuốn trôi. be + V3 là thể bị động, game dùng rất nhiều trong cảnh báo.",
  quest: "Khi qua sông, quét rồi đọc màu: tìm chỗ nào là shallow, chỗ nào là strong current." },

{ t: "Thời tiết", w: [
  ["timefall", "mưa thời gian (thuật ngữ của game)", "[Timefall] ages everything it touches.", "Mưa thời gian làm mọi thứ nó chạm vào già đi.", "Ghép từ time + rainfall."],
  ["forecast", "dự báo", "The [forecast] says it will clear up soon.", "Dự báo nói trời sẽ sớm quang."],
  ["take shelter", "trú ẩn", "[Take shelter] until the rain stops.", "Hãy trú ẩn đến khi tạnh mưa."],
  ["let up", "ngớt, dịu đi (mưa, bão)", "The rain isn't going to [let up].", "Mưa sẽ không ngớt đâu."],
  ["visibility", "tầm nhìn", "[Visibility] is poor in the snow.", "Tầm nhìn kém khi có tuyết."],
  ["expose", "để lộ ra, phơi ra", "Don't [expose] the cargo to the rain.", "Đừng để hàng phơi ra mưa."]],
  kind: "Bản tin thời tiết", read: [
  ["The forecast shows heavy timefall in the north until evening.", "Dự báo cho thấy có mưa thời gian lớn ở phía bắc đến tối."],
  ["Visibility will be poor, especially in the mountains.", "Tầm nhìn sẽ kém, nhất là trên núi."],
  ["If your cargo is exposed for too long, the containers will start to rust.", "Nếu hàng phơi mưa quá lâu, thùng chứa sẽ bắt đầu gỉ."],
  ["Take shelter where you can and move on once the rain lets up.", "Hãy trú ẩn khi có chỗ và đi tiếp khi mưa ngớt."]],
  q: [["Chuyện gì xảy ra nếu hàng dính mưa lâu?", ["Thùng chứa bị gỉ", "Hàng nặng thêm", "Hàng bị cuốn trôi"]],
      ["Khi nào nên đi tiếp?", ["Khi mưa ngớt", "Ngay lập tức", "Sáng hôm sau"]]],
  tip: "once + mệnh đề: ngay khi, một khi. Move on once it's safe = đi tiếp khi đã an toàn.",
  quest: "Lần tới gặp mưa, để ý thùng hàng thay đổi thế nào và tìm chữ damage trên màn hình." },

{ t: "Chỉ đường trên bản đồ", w: [
  ["head", "đi về hướng", "[Head] west until you see the tower.", "Đi về hướng tây đến khi thấy ngọn tháp.", "Ở đây head là động từ, không phải cái đầu."],
  ["nearby", "gần đây", "There's a safe house [nearby].", "Có một nhà an toàn gần đây."],
  ["route", "lộ trình", "Plan your [route] before you set out.", "Lên lộ trình trước khi khởi hành."],
  ["set out", "khởi hành", "We [set out] at dawn.", "Chúng tôi khởi hành lúc bình minh."],
  ["be cut off", "bị cô lập, cắt đứt liên lạc", "The town has [been cut off] for months.", "Thị trấn đã bị cô lập nhiều tháng."],
  ["reach", "đến được", "You should [reach] the city by noon.", "Bạn sẽ đến được thành phố trước trưa."]],
  kind: "Radio nhiệm vụ", read: [
  ["Before you set out, mark your route on the map.", "Trước khi khởi hành, hãy đánh dấu lộ trình trên bản đồ."],
  ["Head east along the valley and you'll reach a small shelter.", "Đi về hướng đông dọc thung lũng, anh sẽ đến một hầm trú nhỏ."],
  ["The man living there has been cut off from everyone for years.", "Người đàn ông sống ở đó đã bị cô lập khỏi mọi người nhiều năm."],
  ["He may not trust you at first, but there's no one else nearby who can help him.", "Ban đầu có thể ông ấy không tin anh, nhưng gần đó không còn ai khác giúp được ông."]],
  q: [["Người ở hầm trú sống thế nào?", ["Bị cô lập nhiều năm", "Sống cùng một nhóm đông", "Mới chuyển đến tuần trước"]],
      ["Sam nên làm gì trước khi đi?", ["Đánh dấu lộ trình", "Gọi trước cho ông ấy", "Sửa lại chiếc xe"]]],
  tip: "has been cut off for years: hiện tại hoàn thành, việc bắt đầu từ trước và còn kéo dài đến giờ.",
  quest: "Đặt điểm đánh dấu trên bản đồ rồi tự nói lộ trình bằng câu Head + hướng." },

{ t: "Trang bị trên người", w: [
  ["gear", "đồ nghề, trang bị", "Pack your [gear] and get some sleep.", "Thu xếp đồ nghề rồi ngủ một chút đi."],
  ["wear out", "mòn, hỏng dần vì dùng nhiều", "Your boots will [wear out] over time.", "Giày của bạn sẽ mòn dần theo thời gian."],
  ["spare", "dự phòng", "Always carry a [spare] pair of boots.", "Luôn mang theo một đôi giày dự phòng."],
  ["durability", "độ bền", "[Durability] drops faster on rocky ground.", "Độ bền giảm nhanh hơn trên nền đá."],
  ["attach", "gắn vào", "You can [attach] small items to your suit.", "Bạn có thể gắn đồ nhỏ lên bộ đồ."],
  ["exceed", "vượt quá", "Don't [exceed] your weight limit.", "Đừng vượt quá giới hạn trọng lượng."]],
  kind: "Mẹo trong game", read: [
  ["Boots wear out as you walk, and their durability drops faster on rocky terrain.", "Giày mòn dần khi bạn đi, và độ bền giảm nhanh hơn trên địa hình đá."],
  ["Attach a spare pair to your backpack before long trips.", "Hãy gắn một đôi dự phòng vào ba lô trước chuyến đi dài."],
  ["If you exceed your weight limit, you will move slowly and lose your balance more often.", "Nếu vượt giới hạn trọng lượng, bạn sẽ đi chậm và mất thăng bằng thường xuyên hơn."],
  ["Leave behind any gear you don't need.", "Bỏ lại những trang bị không cần."]],
  q: [["Khi nào giày nhanh hỏng hơn?", ["Khi đi trên đá", "Khi trời mưa", "Khi đi đêm"]],
      ["Mang quá nặng thì sao?", ["Đi chậm, dễ mất thăng bằng", "Giày hỏng ngay lập tức", "Không mở được bản đồ"]]],
  tip: "as you walk: trong lúc bạn đi. as ở đây nghĩa là khi, đồng thời với.",
  quest: "Mở menu trang bị, tìm mục độ bền của giày và đọc tên tiếng Anh của nó." },

{ t: "Chế tạo và xây dựng", w: [
  ["fabricate", "chế tạo", "[Fabricate] a ladder at the terminal.", "Chế tạo một cái thang ở trạm máy."],
  ["material", "vật liệu", "We're short on building [materials].", "Chúng tôi đang thiếu vật liệu xây dựng."],
  ["run out of", "hết, cạn", "I [ran out of] rope halfway down.", "Tôi hết dây khi mới xuống nửa chừng."],
  ["upgrade", "nâng cấp", "[Upgrade] the bridge to make it last longer.", "Nâng cấp cây cầu để nó bền lâu hơn."],
  ["set up", "dựng, lắp đặt", "[Set up] a generator near the road.", "Dựng một máy phát điện gần đường."],
  ["contribute", "đóng góp", "Other porters [contributed] metal to this road.", "Những người giao hàng khác đã góp kim loại cho con đường này."]],
  kind: "Thông báo", read: [
  ["The road ahead is unfinished because we ran out of materials.", "Con đường phía trước chưa xong vì chúng tôi hết vật liệu."],
  ["Any porter can contribute metal or ceramics at the machine beside it.", "Người giao hàng nào cũng có thể góp kim loại hoặc gốm tại chiếc máy bên cạnh."],
  ["Once it's complete, everyone will be able to use it.", "Khi hoàn thành, mọi người đều dùng được."],
  ["You can also set up a generator nearby so vehicles don't lose power.", "Bạn cũng có thể dựng máy phát điện gần đó để xe không hết điện."]],
  q: [["Vì sao đường chưa xong?", ["Hết vật liệu", "Bị kẻ địch phá", "Không có thợ"]],
      ["Máy phát điện để làm gì?", ["Để xe không hết điện", "Để thắp sáng con đường", "Để máy làm việc nhanh hơn"]]],
  tip: "so (that) + mệnh đề: để cho. Set it up here so others can use it = dựng ở đây để người khác dùng.",
  quest: "Tìm một công trình của người chơi khác và đọc bảng vật liệu cần để nâng cấp." },

{ t: "Hư hại và sửa chữa", w: [
  ["repair", "sửa chữa", "This spray can [repair] containers.", "Bình xịt này sửa được thùng hàng."],
  ["rust", "gỉ sét", "The metal has started to [rust].", "Kim loại đã bắt đầu gỉ."],
  ["beyond repair", "hỏng không sửa được nữa", "The old bridge is [beyond repair].", "Cây cầu cũ hỏng đến mức không sửa được nữa."],
  ["recharge", "sạc lại", "Your battery will [recharge] here.", "Pin của bạn sẽ được sạc lại ở đây."],
  ["low on", "sắp hết", "The truck is [low on] power.", "Xe tải sắp hết điện.", "So với out of (đã hết), low on là còn rất ít."],
  ["prevent", "ngăn chặn", "A cover helps [prevent] damage.", "Tấm che giúp ngăn hư hại."]],
  kind: "Hướng dẫn thiết bị", read: [
  ["Containers rust in the rain, but the cargo inside stays safe until they break.", "Thùng bị gỉ khi gặp mưa, nhưng hàng bên trong vẫn an toàn đến khi thùng vỡ."],
  ["Use the spray early, since it can't fix a container that is beyond repair.", "Hãy xịt sớm, vì nó không cứu được thùng đã hỏng hẳn."],
  ["If your exoskeleton is low on power, stand near a generator to recharge it.", "Nếu khung trợ lực sắp hết điện, hãy đứng gần máy phát để sạc lại."],
  ["Resting indoors also prevents your gear from getting wet.", "Nghỉ trong nhà cũng giúp đồ của bạn khỏi ướt."]],
  q: [["Vì sao nên xịt sớm?", ["Thùng hỏng hẳn thì hết cứu", "Bình xịt nhanh hết hạn", "Trời mưa thì không xịt được"]],
      ["Sạc khung trợ lực bằng cách nào?", ["Đứng gần máy phát điện", "Đi bộ thật nhanh một lúc", "Thay một đôi giày mới"]]],
  tip: "prevent A from + V-ing: ngăn A khỏi việc gì.",
  quest: "Kiểm tra tình trạng thùng hàng sau một chuyến mưa và quyết định có cần repair không." },

{ t: "Cảnh báo", w: [
  ["beware of", "coi chừng", "[Beware of] falling rocks.", "Coi chừng đá rơi."],
  ["threat", "mối đe dọa", "There's no [threat] in this area.", "Khu vực này không có mối đe dọa nào."],
  ["detect", "phát hiện", "The scanner [detected] something ahead.", "Máy quét phát hiện có gì đó phía trước."],
  ["avoid", "tránh", "[Avoid] the camp if you can.", "Tránh khu trại đó nếu được."],
  ["on your own", "một mình, tự lo", "From here, you're [on your own].", "Từ đây anh phải tự lo."],
  ["at risk", "gặp nguy hiểm", "The whole city could be [at risk].", "Cả thành phố có thể gặp nguy hiểm."]],
  kind: "Radio cảnh báo", read: [
  ["We've detected several threats between you and the city.", "Chúng tôi phát hiện vài mối đe dọa giữa anh và thành phố."],
  ["Avoid the valley, even if it looks like the shortest route.", "Tránh thung lũng đó, dù trông nó là đường ngắn nhất."],
  ["We'll lose contact soon, so you'll be on your own for a while.", "Chúng ta sắp mất liên lạc, nên anh sẽ phải tự lo một lúc."],
  ["Don't put yourself at risk just to save time.", "Đừng tự đưa mình vào nguy hiểm chỉ để tiết kiệm thời gian."]],
  q: [["Vì sao Sam phải tự lo?", ["Sắp mất liên lạc", "Đồng đội bỏ đi", "Pin đã hết"]],
      ["Lời khuyên về thung lũng?", ["Tránh, dù đường đó ngắn", "Đi thật nhanh qua đó", "Ẩn nấp ở đó chờ liên lạc"]]],
  tip: "even if: ngay cả khi, dù cho. Khác với if (nếu) ở chỗ kết quả vẫn không đổi.",
  quest: "Khi radio kêu, thử nghe trước rồi mới đọc phụ đề để kiểm tra lại." },

{ t: "Vùng có BT", w: [
  ["BT", "sinh thể vô hình trong vùng mưa (viết tắt của Beached Thing)", "There are [BTs] in the area, so go slowly.", "Trong khu vực có BT, hãy đi chậm.", "Đọc từng chữ: bi-ti."],
  ["hold your breath", "nín thở", "[Hold your breath] when they get close.", "Nín thở khi chúng đến gần."],
  ["sneak past", "lẻn qua", "Try to [sneak past] them.", "Thử lẻn qua chúng."],
  ["sense", "cảm nhận được", "I can [sense] them, but I can't see them.", "Tôi cảm nhận được chúng nhưng không nhìn thấy."],
  ["get caught", "bị bắt, bị tóm", "Move, or you'll [get caught].", "Đi đi, không là bị tóm đấy."],
  ["still", "đứng yên, bất động", "Stay [still] until it moves away.", "Đứng yên đến khi nó đi xa.", "Nghĩa quen hơn là vẫn còn; stay still là đứng yên."]],
  kind: "Hướng dẫn sinh tồn", read: [
  ["Most people can't see BTs, but some can sense when they're close.", "Phần lớn mọi người không thấy BT, nhưng vài người cảm nhận được khi chúng ở gần."],
  ["When the scanner spins fast, stop and stay still.", "Khi máy quét quay nhanh, hãy dừng lại và đứng yên."],
  ["Hold your breath, crouch, and sneak past them.", "Nín thở, cúi người và lẻn qua chúng."],
  ["If you get caught, drop what you're carrying and run.", "Nếu bị tóm, hãy bỏ đồ đang mang và chạy."]],
  q: [["Máy quét quay nhanh thì làm gì?", ["Dừng và đứng yên", "Chạy ngay lập tức", "Bật đèn lên soi"]],
      ["Nếu bị tóm thì sao?", ["Bỏ đồ và chạy", "Nín thở lâu hơn", "Gọi radio cầu cứu"]]],
  tip: "what you're carrying: thứ bạn đang mang. what ở đây không phải câu hỏi mà nghĩa là cái mà.",
  quest: "Vào vùng BT và tự nhắc bằng tiếng Anh: stop, stay still, hold your breath." },

{ t: "Khu trại của MULE", w: [
  ["MULE", "nhóm nghiện hàng, chuyên cướp hàng", "[MULEs] have been spotted near the road.", "Người ta thấy MULE gần con đường.", "Mule nghĩa gốc là con la thồ hàng."],
  ["spot", "phát hiện, nhìn thấy", "They'll [spot] you if you stand up.", "Chúng sẽ thấy bạn nếu bạn đứng lên."],
  ["steal", "ăn cắp, cướp", "They only want to [steal] your cargo.", "Chúng chỉ muốn cướp hàng của bạn."],
  ["knock out", "đánh bất tỉnh", "You can [knock] them [out] without killing them.", "Bạn có thể đánh chúng bất tỉnh mà không giết."],
  ["territory", "lãnh thổ, địa bàn", "You're entering their [territory].", "Bạn đang vào địa bàn của chúng."],
  ["non-lethal", "không gây chết người", "Use [non-lethal] weapons on humans.", "Dùng vũ khí không gây chết người khi đấu với con người."]],
  kind: "Radio chiến thuật", read: [
  ["You're about to enter MULE territory.", "Anh sắp vào địa bàn của MULE."],
  ["They won't give up easily once they spot you.", "Một khi thấy anh, chúng sẽ không dễ bỏ cuộc."],
  ["Knock them out if you have to, but only use non-lethal weapons.", "Nếu buộc phải làm thì đánh chúng bất tỉnh, nhưng chỉ dùng vũ khí không gây chết người."],
  ["If they steal your cargo, you can usually find it in their camp.", "Nếu chúng cướp hàng, thường anh sẽ tìm lại được trong trại của chúng."]],
  q: [["Hàng bị cướp thường ở đâu?", ["Trong trại của chúng", "Ở chỗ bạn bị cướp", "Không tìm lại được nữa"]],
      ["Loại vũ khí nên dùng?", ["Không gây chết người", "Loại nào mạnh nhất cũng được", "Không được dùng vũ khí"]]],
  tip: "be about to + động từ: sắp sửa. He's about to leave = anh ấy sắp đi.",
  quest: "Quan sát một khu trại từ xa và tìm lối đi mà chúng không spot được bạn." },

{ t: "Cơ thể và hồi phục", w: [
  ["stamina", "thể lực", "Running uses up your [stamina].", "Chạy làm hao thể lực."],
  ["exhausted", "kiệt sức", "You look [exhausted]. Sit down.", "Trông anh kiệt sức rồi. Ngồi xuống đi."],
  ["wound", "vết thương", "The [wound] isn't deep.", "Vết thương không sâu.", "Đọc là wuund; khác với wound (quấn), quá khứ của wind."],
  ["recover", "hồi phục", "You'll [recover] faster if you sleep.", "Ngủ thì bạn hồi phục nhanh hơn."],
  ["soothe", "dỗ dành, làm dịu", "[Soothe] the baby when it cries.", "Dỗ đứa bé khi nó khóc."],
  ["get some rest", "nghỉ ngơi một chút", "Go home and [get some rest].", "Về nhà nghỉ ngơi một chút đi."]],
  kind: "Lời nhắn bác sĩ", read: [
  ["You've been walking for two days, so of course you're exhausted.", "Anh đi bộ hai ngày rồi, kiệt sức là phải."],
  ["The wound on your foot will heal, but only if you get some rest.", "Vết thương ở chân sẽ lành, nhưng chỉ khi anh chịu nghỉ."],
  ["Drink something to get your stamina back.", "Uống gì đó để lấy lại thể lực."],
  ["And soothe the little one, because it has been through a lot too.", "Và dỗ đứa nhỏ nữa, vì nó cũng trải qua nhiều chuyện rồi."]],
  q: [["Vết thương ở đâu?", ["Ở chân", "Ở tay", "Ở vai"]],
      ["Điều kiện để vết thương lành?", ["Phải nghỉ ngơi", "Phải mổ", "Phải uống thuốc"]]],
  tip: "have been + V-ing: đã làm liên tục đến giờ. been through a lot: đã trải qua nhiều chuyện.",
  quest: "Vào phòng riêng và đọc hết các lựa chọn hiện ra khi nhìn từng đồ vật." },

{ t: "Cụm động từ hay gặp", w: [
  ["figure out", "tìm ra, hiểu ra", "We'll [figure out] a way across.", "Chúng ta sẽ tìm ra cách qua đó."],
  ["hang in there", "cố lên, cố trụ", "[Hang in there], help is coming.", "Cố lên, sắp có người đến giúp rồi."],
  ["give up", "bỏ cuộc", "She never [gave up] on him.", "Cô ấy chưa bao giờ từ bỏ anh ta."],
  ["count on", "tin cậy, trông vào", "You can [count on] me.", "Bạn có thể tin ở tôi."],
  ["turn out", "hóa ra", "It [turned out] to be a trap.", "Hóa ra đó là một cái bẫy."],
  ["bring back", "mang về, gợi lại", "This song [brings back] memories.", "Bài hát này gợi lại kỷ niệm."]],
  kind: "Hội thoại radio", read: [
  ["It took us hours to figure out what caused the blackout.", "Chúng tôi mất hàng giờ mới tìm ra điều gì gây mất điện."],
  ["It turned out the old generator had been broken for weeks.", "Hóa ra máy phát cũ đã hỏng nhiều tuần rồi."],
  ["Could you bring back a new part from the city?", "Anh mang một linh kiện mới từ thành phố về được không?"],
  ["We'll hang in there until then. I know we can count on you.", "Chúng tôi sẽ cố trụ đến lúc đó. Tôi biết là tin được anh."]],
  q: [["Máy phát cũ bị gì?", ["Đã hỏng nhiều tuần", "Mới bị trộm hôm qua", "Vừa được sửa xong"]],
      ["Họ nhờ Sam làm gì?", ["Mang linh kiện mới về", "Sửa máy phát cũ", "Ở lại cùng họ"]]],
  tip: "Cụm động từ khó đoán từ từng chữ. Hãy nhớ cả cụm như một từ duy nhất.",
  quest: "Trong một đoạn cắt cảnh, bắt được ít nhất một cụm động từ và ghi vào Sổ tay." },

{ t: "Cảm xúc và quan hệ", w: [
  ["used to", "đã từng (giờ không còn)", "I [used to] live in a big city.", "Tôi từng sống ở một thành phố lớn."],
  ["better off", "ổn hơn, tốt hơn", "We're [better off] together.", "Chúng ta ở cùng nhau thì tốt hơn."],
  ["trust", "tin tưởng", "It's hard to [trust] strangers.", "Thật khó tin người lạ."],
  ["bond", "sợi dây gắn kết", "The [bond] between them is strong.", "Sợi dây gắn kết giữa họ rất bền chặt."],
  ["regret", "hối tiếc", "I [regret] not calling her.", "Tôi hối tiếc vì đã không gọi cho cô ấy."],
  ["lonely", "cô đơn", "It gets [lonely] out here.", "Ở ngoài này nhiều lúc cô đơn."]],
  kind: "Email tâm sự", read: [
  ["I used to think we were better off on our own.", "Tôi từng nghĩ ai sống phần nấy thì tốt hơn."],
  ["After my brother left, I stopped trusting people.", "Sau khi em trai tôi bỏ đi, tôi thôi tin người khác."],
  ["It got lonely, though I never admitted it.", "Cô đơn lắm, dù tôi chưa bao giờ thừa nhận."],
  ["Seeing you at my door every week made me regret shutting everyone out.", "Thấy anh trước cửa mỗi tuần khiến tôi hối tiếc vì đã khép lòng với mọi người."]],
  q: [["Suy nghĩ của người gửi thay đổi thế nào?", ["Từng muốn ở một mình, nay hối tiếc", "Từng ghét Sam, nay muốn đi theo", "Từng cô đơn, nay thích ở một mình"]],
      ["Vì sao họ mất niềm tin?", ["Em trai bỏ đi", "Bị cướp hàng", "Thành phố sụp đổ"]]],
  tip: "used to + động từ: đã từng, nay không còn. Đừng nhầm với be used to + V-ing: đã quen với.",
  quest: "Đọc một email trong game và tìm câu nào cho biết người viết đang vui hay buồn." },

{ t: "Suy đoán và khả năng", w: [
  ["might", "có thể, có lẽ", "It [might] be too late.", "Có thể đã quá muộn."],
  ["must have", "hẳn là đã", "He [must have] left in a hurry.", "Hẳn là anh ta đã rời đi vội vàng."],
  ["should have", "đáng lẽ nên", "I [should have] told you earlier.", "Đáng lẽ tôi nên nói với anh sớm hơn."],
  ["no matter what", "dù thế nào đi nữa", "Keep moving, [no matter what].", "Cứ đi tiếp, dù thế nào đi nữa."],
  ["as far as I know", "theo tôi biết", "[As far as I know], she's still alive.", "Theo tôi biết, cô ấy vẫn còn sống."],
  ["in case", "phòng khi", "Take a ladder [in case] you need one.", "Mang theo thang phòng khi cần."]],
  kind: "Nhật ký", read: [
  ["The door was open, so he must have left in a hurry.", "Cửa mở, vậy hẳn là ông ấy đã rời đi vội vàng."],
  ["As far as I know, nobody has seen him since the storm.", "Theo tôi biết, không ai thấy ông ấy từ sau cơn bão."],
  ["I should have come sooner.", "Đáng lẽ tôi nên đến sớm hơn."],
  ["I left some food on the table in case he comes back.", "Tôi để ít đồ ăn trên bàn phòng khi ông ấy quay lại."]],
  q: [["Người viết có chắc ông ấy rời đi vội không?", ["Đoán vậy vì thấy cửa mở", "Chắc chắn vì đã nhìn thấy", "Nghe người khác kể lại"]],
      ["Vì sao để lại đồ ăn?", ["Phòng khi ông ấy quay lại", "Vì mang theo thì quá nặng", "Để đổi lấy thuốc cho người khác"]]],
  tip: "should have + V3: tiếc việc đã không làm. must have + V3: đoán khá chắc việc đã xảy ra.",
  quest: "Nghe hội thoại và đếm xem có bao nhiêu lần bạn bắt được might, must hoặc should." },

{ t: "Kết nối mọi người", w: [
  ["bring together", "gắn kết, đưa lại gần nhau", "This network will [bring] people [together].", "Mạng lưới này sẽ gắn kết mọi người."],
  ["join", "tham gia", "They finally agreed to [join] the network.", "Cuối cùng họ đồng ý tham gia mạng lưới."],
  ["isolated", "biệt lập", "Many families live in [isolated] shelters.", "Nhiều gia đình sống trong những hầm trú biệt lập."],
  ["rebuild", "xây dựng lại", "It will take years to [rebuild].", "Sẽ mất nhiều năm để xây dựng lại."],
  ["make a difference", "tạo ra thay đổi, có tác động", "Even one delivery can [make a difference].", "Chỉ một lần giao hàng cũng có thể tạo ra thay đổi."],
  ["look forward to", "mong chờ", "I [look forward to] your next visit.", "Tôi mong chờ lần ghé tới của anh."]],
  kind: "Email", read: [
  ["We've decided to join the network after all.", "Rốt cuộc chúng tôi đã quyết định tham gia mạng lưới."],
  ["Living in an isolated shelter felt safe, but it wasn't really living.", "Sống trong hầm trú biệt lập thì thấy an toàn, nhưng đó không thật sự là sống."],
  ["You brought us together with people we had never met.", "Anh đã gắn kết chúng tôi với những người chưa từng gặp."],
  ["It may take years to rebuild, but you've already made a difference.", "Có thể mất nhiều năm để xây dựng lại, nhưng anh đã tạo ra thay đổi rồi."]],
  q: [["Họ quyết định điều gì?", ["Tham gia mạng lưới", "Rời khỏi hầm trú", "Ngừng nhận thêm hàng"]],
      ["Họ nghĩ gì về cuộc sống cũ?", ["An toàn nhưng không phải sống", "Vui vẻ và đầy đủ mọi thứ", "Nguy hiểm từng ngày"]]],
  tip: "after all: rốt cuộc, sau tất cả (thường ngược với dự định ban đầu). look forward to đi với danh từ hoặc V-ing.",
  quest: "Đọc email của một người vừa tham gia mạng lưới và tìm lý do họ đồng ý." },

{ t: "Đọc trọn một câu chuyện", w: [
  ["end up", "rốt cuộc thì", "We [ended up] walking all night.", "Rốt cuộc chúng tôi đi bộ suốt đêm."],
  ["even though", "mặc dù", "He helped us [even though] he was hurt.", "Anh ấy giúp chúng tôi mặc dù đang bị thương."],
  ["be willing to", "sẵn lòng", "Few people [are willing to] go out there.", "Ít người sẵn lòng ra ngoài đó."],
  ["pass down", "truyền lại (qua các thế hệ)", "This story was [passed down] in my family.", "Câu chuyện này được truyền lại trong gia đình tôi."],
  ["go through", "trải qua (chuyện khó khăn)", "You've [gone through] so much.", "Bạn đã trải qua quá nhiều chuyện."],
  ["worth it", "đáng công, xứng đáng", "It was a long trip, but it was [worth it].", "Chuyến đi dài, nhưng xứng đáng."]],
  kind: "Phỏng vấn", read: [
  ["My grandfather was one of the few people willing to deliver mail after the disaster.", "Ông tôi là một trong số ít người sẵn lòng đưa thư sau thảm họa."],
  ["Even though the roads were gone, he went out every morning.", "Mặc dù đường sá không còn, sáng nào ông cũng ra đi."],
  ["He went through more than he ever told us, and he ended up losing a leg.", "Ông đã trải qua nhiều hơn những gì từng kể, và rốt cuộc mất một chân."],
  ["When I asked if it was worth it, he just handed me his old map.", "Khi tôi hỏi có đáng không, ông chỉ đưa tôi tấm bản đồ cũ."],
  ["That map has been passed down to my daughter now.", "Giờ tấm bản đồ ấy đã được truyền lại cho con gái tôi."]],
  q: [["Người ông trả lời câu hỏi có đáng không thế nào?", ["Chỉ đưa tấm bản đồ cũ", "Nói rằng không đáng", "Kể lại cả câu chuyện"]],
      ["Điều gì xảy ra với người ông?", ["Mất một chân", "Bị lạc nhiều năm", "Trở thành thị trưởng"]]],
  tip: "Bạn vừa đọc một đoạn dài bằng phần Interviews trong game. Từ giờ hãy đọc cả đoạn trước, tra từ sau.",
  quest: "Chọn một bài Interview trong game, đọc hết một lượt không tra từ, rồi kể lại ý chính bằng tiếng Việt." },
] });
