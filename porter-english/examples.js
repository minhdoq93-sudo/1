// Phiên âm (Anh-Mỹ, chỉ cho từ đơn) và câu ví dụ thứ hai, dùng cho phần nghe và ôn tập.
// Mỗi dòng: cụm tiếng Anh | phiên âm | câu, cụm nằm trong [ ] | dịch câu
const addExamples = (game, text) => text.trim().split("\n").forEach(line => {
  if (!line.trim()) return;
  const [en, ipa, s, sv] = line.split("|").map(x => x.trim()), it = ITEMS[wordId(game, en)];
  if (it) Object.assign(it, { ipa, x: [s, sv] }); else console.warn("Không có cụm:", game, en);
});

addExamples("ds", `
cargo | ˈkɑːrɡoʊ | Your [cargo] is falling apart. | Hàng của bạn đang rời ra từng mảnh.
standard order | | This terminal has three new [standard orders]. | Trạm này có ba đơn hàng thường mới.
premium delivery | | I failed the [premium delivery] by one minute. | Tôi hỏng đơn giao nâng cao chỉ vì trễ một phút.
condition | kənˈdɪʃən | Keep an eye on the [condition] of your boots. | Để ý tình trạng đôi giày của bạn.
load capacity | | Better gear increases your [load capacity]. | Trang bị tốt hơn giúp tăng sức mang.
private room | | You can take a shower in the [private room]. | Bạn có thể tắm trong phòng riêng.
scan | skæn | A quick [scan] shows the lost cargo. | Quét nhanh một cái là thấy hàng thất lạc.
keep your balance | | Lean left to [keep your balance]. | Nghiêng sang trái để giữ thăng bằng.
equip | ɪˈkwɪp | You can't [equip] two weapons at once. | Bạn không thể cầm hai vũ khí cùng lúc.
dismount | dɪsˈmaʊnt | Press the button again to [dismount]. | Bấm nút lần nữa để xuống xe.
reload | ˌriːˈloʊd | Cover me while I [reload]. | Yểm trợ để tôi nạp đạn.
adjust | əˈdʒʌst | [Adjust] the straps if the bag feels loose. | Chỉnh lại dây đeo nếu thấy túi lỏng.

take on | | I'd like to [take on] a harder job today. | Hôm nay tôi muốn nhận một việc khó hơn.
recipient | rɪˈsɪpiənt | The [recipient] signed for the package an hour ago. | Người nhận đã ký nhận kiện hàng một tiếng trước.
in good condition | | Is the cargo still [in good condition]? | Hàng có còn trong tình trạng tốt không?
drop off | | I'll [drop off] the tools on my way home. | Tôi sẽ giao mấy món dụng cụ trên đường về.
urgent | ˈɝːdʒənt | We have an [urgent] request from the hospital. | Chúng tôi có một yêu cầu khẩn cấp từ bệnh viện.
make it through | | We'll [make it through] the winter somehow. | Bằng cách nào đó chúng ta sẽ qua được mùa đông.
objective | əbˈdʒektɪv | The [objective] has changed, so check your map. | Mục tiêu đã thay đổi, hãy xem lại bản đồ.
time limit | | You went over the [time limit] by two minutes. | Bạn đã quá giới hạn thời gian hai phút.
fragile | ˈfrædʒəl | Don't stack anything on top of the [fragile] boxes. | Đừng chồng gì lên những thùng dễ vỡ.
quantity | ˈkwɑːntəti | They need a large [quantity] of resin. | Họ cần một số lượng lớn nhựa.
requirement | rɪˈkwaɪərmənt | You don't meet the [requirements] for this job. | Bạn chưa đáp ứng yêu cầu của việc này.
at least | | Rest for [at least] an hour. | Hãy nghỉ ít nhất một tiếng.
misplace | ˌmɪsˈpleɪs | I think I [misplaced] my map. | Hình như tôi để bản đồ ở đâu mất rồi.
belong to | | Who does this truck [belong to]? | Chiếc xe tải này là của ai?
come across | | I [came across] an old shelter in the hills. | Tôi tình cờ thấy một hầm trú cũ trên đồi.
leave behind | | We had to [leave] the truck [behind]. | Chúng tôi đành bỏ chiếc xe tải lại.
on the way | | Pick up some metal [on the way]. | Tiện đường thì nhặt ít kim loại.
in return | | What do you want [in return]? | Anh muốn nhận lại gì?
confirm | kənˈfɝːm | Press the button to [confirm] your choice. | Bấm nút để xác nhận lựa chọn.
intact | ɪnˈtækt | The seal is still [intact]. | Niêm phong vẫn còn nguyên.
reward | rɪˈwɔːrd | She gave me new boots as a [reward]. | Cô ấy tặng tôi đôi giày mới làm phần thưởng.
ahead of schedule | | The bridge was finished [ahead of schedule]. | Cây cầu hoàn thành sớm hơn dự kiến.
rely on | | You can't [rely on] the weather here. | Ở đây không thể trông cậy vào thời tiết.
keep it up | | You're getting faster. [Keep it up]! | Bạn nhanh hơn rồi đấy. Cứ thế nhé!
terrain | təˈreɪn | This truck can handle rough [terrain]. | Xe này đi được trên địa hình gồ ghề.
steep | stiːp | The path is short but [steep]. | Lối đi ngắn nhưng dốc.
watch your step | | It's dark in here, so [watch your step]. | Trong này tối, đi cẩn thận nhé.
slip | slɪp | I [slipped] and dropped everything. | Tôi trượt chân và làm rơi hết đồ.
cliff | klɪf | The house stands at the edge of a [cliff]. | Căn nhà nằm ngay mép vách đá.
go around | | The road is blocked, so we have to [go around]. | Đường bị chặn nên chúng ta phải đi vòng.
current | ˈkɝːrənt | The [current] pulled my bag down the river. | Dòng nước kéo chiếc túi của tôi trôi xuôi sông.
shallow | ˈʃæloʊ | The lake is [shallow] near the shore. | Hồ nông ở gần bờ.
sweep away | | The flood [swept away] the old bridge. | Trận lũ đã cuốn trôi cây cầu cũ.
upstream | ˌʌpˈstriːm | We walked [upstream] for an hour. | Chúng tôi đi ngược dòng suốt một tiếng.
cross | krɔːs | It's safe to [cross] now. | Giờ băng qua được rồi, an toàn.
shortcut | ˈʃɔːrtkʌt | The [shortcut] saved us ten minutes. | Đường tắt giúp chúng tôi đỡ mất mười phút.
timefall | ˈtaɪmfɔːl | The [timefall] has stopped for now. | Mưa thời gian tạm ngừng rồi.
forecast | ˈfɔːrkæst | Check the weather [forecast] before you leave. | Xem dự báo thời tiết trước khi đi.
take shelter | | We [took shelter] in a cave. | Chúng tôi trú trong một hang động.
let up | | The wind finally [let up] around noon. | Cuối cùng gió cũng dịu đi vào tầm trưa.
visibility | ˌvɪzəˈbɪləti | Fog reduced [visibility] to a few meters. | Sương mù làm tầm nhìn chỉ còn vài mét.
expose | ɪkˈspoʊz | The broken cover [exposed] the wires. | Tấm che vỡ làm lộ dây điện.
head | hed | Where are you [heading]? | Anh đang đi đâu đấy?
nearby | ˌnɪrˈbaɪ | Is there a terminal [nearby]? | Gần đây có trạm máy nào không?
route | ruːt | This [route] is longer but safer. | Lộ trình này dài hơn nhưng an toàn hơn.
set out | | She [set out] alone with one bag. | Cô ấy lên đường một mình với một chiếc túi.
be cut off | | We [were cut off] from the outside world. | Chúng tôi bị cắt đứt với thế giới bên ngoài.
reach | riːtʃ | I couldn't [reach] the top before dark. | Tôi không lên được tới đỉnh trước khi trời tối.
gear | ɡɪr | Check your [gear] one last time. | Kiểm tra đồ nghề lần cuối đi.
wear out | | These gloves [wore out] in a week. | Đôi găng này mòn hỏng chỉ sau một tuần.
spare | sper | Do you have a [spare] battery? | Anh có pin dự phòng không?
durability | ˌdʊrəˈbɪləti | The new suit has better [durability]. | Bộ đồ mới có độ bền tốt hơn.
attach | əˈtætʃ | [Attach] the rope to the rock. | Gắn sợi dây vào tảng đá.
exceed | ɪkˈsiːd | The results [exceeded] our hopes. | Kết quả vượt quá mong đợi của chúng tôi.
fabricate | ˈfæbrɪkeɪt | You need more metal to [fabricate] this. | Cần thêm kim loại để chế tạo món này.
material | məˈtɪriəl | Recycle old gear to get [materials] back. | Tái chế đồ cũ để lấy lại vật liệu.
run out of | | We're about to [run out of] time. | Chúng ta sắp hết thời gian.
upgrade | ˌʌpˈɡreɪd | You can [upgrade] this shelter twice. | Bạn có thể nâng cấp hầm trú này hai lần.
set up | | They [set up] a camp by the river. | Họ dựng trại bên sông.
contribute | kənˈtrɪbjuːt | Everyone can [contribute] something. | Ai cũng có thể đóng góp chút gì đó.
repair | rɪˈper | Can you [repair] it before tonight? | Anh sửa nó trước tối nay được không?
rust | rʌst | Old tools [rust] quickly in this weather. | Dụng cụ cũ mau gỉ trong thời tiết này.
beyond repair | | My boots are [beyond repair]. | Đôi giày của tôi hỏng hẳn rồi.
recharge | ˌriːˈtʃɑːrdʒ | [Recharge] the bike before you go. | Sạc lại xe trước khi đi.
low on | | We're [low on] food and water. | Chúng tôi sắp hết thức ăn và nước.
prevent | prɪˈvent | Nothing could [prevent] the accident. | Không gì ngăn được vụ tai nạn.
beware of | | The sign says [beware of] the dog. | Tấm biển ghi coi chừng chó.
threat | θret | They see us as a [threat]. | Họ coi chúng ta là mối đe dọa.
detect | dɪˈtekt | We can't [detect] any signal. | Chúng tôi không phát hiện được tín hiệu nào.
avoid | əˈvɔɪd | [Avoid] running when you carry a lot. | Tránh chạy khi mang nhiều đồ.
on your own | | You don't have to do this [on your own]. | Bạn không cần phải làm chuyện này một mình.
at risk | | Don't put the cargo [at risk]. | Đừng để hàng gặp nguy hiểm.
BT | ˌbiːˈtiː | The scanner reacts when a [BT] is close. | Máy quét phản ứng khi có BT ở gần.
hold your breath | | You can only [hold your breath] for so long. | Bạn chỉ nín thở được một lúc thôi.
sneak past | | We managed to [sneak past] the guards. | Chúng tôi đã lẻn qua được đám lính canh.
sense | sens | She [sensed] danger and stopped. | Cô ấy cảm thấy nguy hiểm và dừng lại.
get caught | | I almost [got caught] near the bridge. | Suýt nữa tôi bị tóm ở gần cầu.
still | stɪl | Keep [still] while I fix this. | Giữ yên trong lúc tôi sửa cái này.
MULE | mjuːl | The [MULEs] took everything we had. | Lũ MULE lấy hết những gì chúng tôi có.
spot | spɑːt | I [spotted] a truck on the hill. | Tôi thấy một chiếc xe tải trên đồi.
steal | stiːl | Someone [stole] my bike last night. | Tối qua có người trộm xe của tôi.
knock out | | The fall [knocked] him [out]. | Cú ngã làm anh ta bất tỉnh.
territory | ˈterətɔːri | This valley is their [territory]. | Thung lũng này là địa bàn của chúng.
non-lethal | ˌnɑːnˈliːθəl | The bola gun is a [non-lethal] weapon. | Súng bắn dây là vũ khí không gây chết người.
stamina | ˈstæmənə | Take a drink to restore [stamina]. | Uống một ngụm để hồi thể lực.
exhausted | ɪɡˈzɔːstɪd | I was too [exhausted] to eat. | Tôi mệt lả đến mức không ăn nổi.
wound | wuːnd | Clean the [wound] first. | Rửa vết thương trước đã.
recover | rɪˈkʌvər | She's still [recovering] from the accident. | Cô ấy vẫn đang hồi phục sau tai nạn.
soothe | suːð | A quiet song can [soothe] the baby. | Một bài hát nhẹ có thể dỗ được đứa bé.
get some rest | | You should [get some rest] before the next order. | Anh nên nghỉ một chút trước đơn tiếp theo.
figure out | | I can't [figure out] how to open this door. | Tôi không tìm ra cách mở cánh cửa này.
hang in there | | I know it's hard, but [hang in there]. | Tôi biết là khó, nhưng cố lên nhé.
give up | | Don't [give up] now, we're almost there. | Đừng bỏ cuộc lúc này, sắp tới nơi rồi.
count on | | I'm [counting on] you to finish this. | Tôi trông vào anh để xong việc này.
turn out | | Everything [turned out] fine in the end. | Cuối cùng thì mọi chuyện đều ổn.
bring back | | Can you [bring back] some medicine? | Anh mang về ít thuốc được không?
used to | | There [used to] be a town here. | Ở đây từng có một thị trấn.
better off | | You'd be [better off] taking the bridge. | Anh đi lối cầu thì tốt hơn.
trust | trʌst | [Trust] me, I know the way. | Tin tôi đi, tôi biết đường.
bond | bɑːnd | They share a special [bond]. | Họ có một sự gắn kết đặc biệt.
regret | rɪˈɡret | You won't [regret] this. | Anh sẽ không hối tiếc đâu.
lonely | ˈloʊnli | She felt [lonely] after everyone left. | Cô ấy thấy cô đơn sau khi mọi người rời đi.
might | maɪt | You [might] want to sit down. | Có lẽ anh nên ngồi xuống.
must have | | I [must have] dropped it somewhere. | Hẳn là tôi đánh rơi nó đâu đó rồi.
should have | | We [should have] taken the other road. | Đáng lẽ chúng ta nên đi đường kia.
no matter what | | I'll be there [no matter what]. | Dù thế nào tôi cũng sẽ có mặt.
as far as I know | | [As far as I know], the road is open. | Theo tôi biết thì đường vẫn thông.
in case | | Leave the light on [in case] he comes home late. | Cứ để đèn phòng khi anh ấy về muộn.
bring together | | The festival [brought] everyone [together]. | Lễ hội đã đưa mọi người lại gần nhau.
join | dʒɔɪn | Would you like to [join] us? | Anh có muốn tham gia cùng chúng tôi không?
isolated | ˈaɪsəleɪtɪd | The storm left the village [isolated]. | Cơn bão khiến ngôi làng bị cô lập.
rebuild | ˌriːˈbɪld | We can [rebuild] the road together. | Chúng ta có thể cùng nhau xây lại con đường.
make a difference | | Your help really [made a difference]. | Sự giúp đỡ của anh thật sự có ý nghĩa.
look forward to | | I'm [looking forward to] a hot bath. | Tôi đang mong được tắm nước nóng.
end up | | If you go that way, you'll [end up] in the river. | Đi lối đó thì rốt cuộc anh sẽ rơi xuống sông.
even though | | I went out [even though] it was raining. | Tôi vẫn ra ngoài mặc dù trời mưa.
be willing to | | I'm [willing to] try. | Tôi sẵn lòng thử.
pass down | | My mother [passed down] this ring to me. | Mẹ truyền lại cho tôi chiếc nhẫn này.
go through | | I know what you're [going through]. | Tôi hiểu những gì anh đang trải qua.
worth it | | Is the extra weight [worth it]? | Mang thêm nặng như vậy có đáng không?
`);

addExamples("hunter", `
need zone | | Wait near a [need zone] at sunrise. | Đợi gần chỗ thú hay đến vào lúc mặt trời mọc.
hunting pressure | | Move to another area to let the [hunting pressure] drop. | Chuyển sang khu khác để áp lực săn giảm xuống.
trophy rating | | This one has a gold [trophy rating]. | Con này được xếp hạng chiến tích vàng.
harvest check | | Hit the lungs and you'll pass the [harvest check]. | Bắn trúng phổi là bạn qua được phần chấm.
quick kill | | One shot to the heart is a [quick kill]. | Một phát vào tim là hạ gục nhanh.
taxidermize | ˈtæksɪdɝːmaɪz | I want to [taxidermize] this bear. | Tôi muốn nhồi con gấu này để trưng bày.
identify | aɪˈdentɪfaɪ | Can you [identify] that call? | Bạn có nhận ra tiếng kêu đó không?
fresh | freʃ | The blood is still [fresh]. | Máu vẫn còn mới.
wounded | ˈwuːndɪd | The [wounded] stag ran into the woods. | Con hươu bị thương chạy vào rừng.
display | dɪˈspleɪ | The screen [displays] the wind direction. | Màn hình hiển thị hướng gió.
session | ˈseʃən | You earned a lot in this [session]. | Bạn kiếm được nhiều trong phiên chơi này.
consecutive | kənˈsekjətɪv | It rained for three [consecutive] days. | Trời mưa ba ngày liên tiếp.

track | træk | He [tracked] the bear for two days. | Anh ấy lần theo con gấu suốt hai ngày.
droppings | ˈdrɑːpɪŋz | I found some [droppings] near the water. | Tôi thấy ít phân thú gần chỗ nước.
lead to | | Follow the path that [leads to] the cabin. | Đi theo lối dẫn đến căn nhà gỗ.
herd | hɝːd | The whole [herd] is resting in the shade. | Cả đàn đang nghỉ trong bóng râm.
recent | ˈriːsənt | There are no [recent] signs here. | Ở đây không có dấu nào mới.
lose track of | | It's easy to [lose track of] time out here. | Ở ngoài này rất dễ quên mất thời gian.
crouch | kraʊtʃ | He [crouched] and waited for the deer. | Anh ấy cúi thấp và đợi con nai.
prone | proʊn | You can't move fast while [prone]. | Khi nằm sấp bạn không di chuyển nhanh được.
binoculars | bɪˈnɑːkjələrz | I forgot my [binoculars] in the tent. | Tôi để quên ống nhòm trong lều.
stalk | stɔːk | It takes patience to [stalk] a bear. | Rình một con gấu cần kiên nhẫn.
cover | ˈkʌvər | Stay in [cover] until it turns away. | Cứ nấp đến khi nó quay đi.
get closer | | I need to [get closer] for a clean shot. | Tôi cần đến gần hơn để bắn cho gọn.
scent | sent | Deer have a strong sense of [scent]. | Hươu nai nhận mùi rất giỏi.
wind direction | | The [wind direction] just changed. | Hướng gió vừa đổi.
spook | spuːk | Don't run, or you'll [spook] them. | Đừng chạy, không là chúng hoảng đấy.
flee | fliː | They always [flee] toward the forest. | Chúng luôn chạy trốn về phía rừng.
alert | əˈlɝːt | The noise made the herd [alert]. | Tiếng động làm cả đàn cảnh giác.
calm down | | Give them a few minutes to [calm down]. | Cho chúng vài phút để bình tĩnh lại.
rifle | ˈraɪfəl | Clean your [rifle] after every hunt. | Lau súng sau mỗi lần đi săn.
ammunition | ˌæmjəˈnɪʃən | I'm almost out of [ammunition]. | Tôi gần hết đạn rồi.
penetration | ˌpenəˈtreɪʃən | Low [penetration] won't stop a bison. | Độ xuyên thấp không hạ nổi bò rừng.
recoil | ˈriːkɔɪl | A heavier gun has less [recoil]. | Súng nặng hơn thì ít giật hơn.
suitable for | | Is this bow [suitable for] deer? | Cây cung này có hợp để săn hươu nai không?
range | reɪndʒ | This rifle has a [range] of 300 meters. | Khẩu này có tầm bắn 300 mét.
aim for | | Beginners should [aim for] the chest. | Người mới nên ngắm vào ngực.
vital organ | | The lungs are the largest [vital organ]. | Phổi là nội tạng trọng yếu lớn nhất.
scope | skoʊp | The [scope] fogged up in the cold. | Ống ngắm bị mờ hơi nước vì lạnh.
steady | ˈstedi | Rest the gun on a rock to keep it [steady]. | Tì súng lên đá để giữ cho vững.
broadside | ˈbrɔːdsaɪd | It turned [broadside], and I took the shot. | Nó quay ngang thân và tôi nổ súng.
miss | mɪs | If you [miss], don't fire again right away. | Nếu trượt, đừng bắn tiếp ngay.
bleed | bliːd | It stopped [bleeding] after a while. | Một lúc sau nó thôi chảy máu.
blood trail | | The rain washed away the [blood trail]. | Mưa đã rửa trôi vệt máu.
harvest | ˈhɑːrvɪst | I [harvested] three ducks this morning. | Sáng nay tôi thu hoạch được ba con vịt.
trophy | ˈtroʊfi | He hung the [trophy] on the wall. | Ông ấy treo chiến tích lên tường.
fur | fɝː | A fox has thick [fur] in winter. | Mùa đông cáo có bộ lông dày.
antlers | ˈæntlərz | Stags fight with their [antlers]. | Hươu đực đánh nhau bằng gạc.
reserve | rɪˈzɝːv | The [reserve] closes at midnight. | Khu bảo tồn đóng cửa lúc nửa đêm.
outpost | ˈaʊtpoʊst | We can rest at the next [outpost]. | Chúng ta có thể nghỉ ở tiền đồn kế tiếp.
lookout | ˈlʊkaʊt | You can see the whole valley from the [lookout]. | Từ điểm quan sát thấy được cả thung lũng.
landmark | ˈlændmɑːrk | Use the tower as a [landmark]. | Lấy ngọn tháp làm mốc.
waypoint | ˈweɪpɔɪnt | The [waypoint] is two kilometers away. | Điểm đánh dấu cách đây hai cây số.
explore | ɪkˈsplɔːr | We spent the day [exploring] the hills. | Chúng tôi dành cả ngày khám phá mấy ngọn đồi.
feed | fiːd | Rabbits [feed] mostly at night. | Thỏ chủ yếu kiếm ăn ban đêm.
species | ˈspiːʃiːz | How many [species] live here? | Có bao nhiêu loài sống ở đây?
at dusk | | The gate closes [at dusk]. | Cổng đóng lúc chạng vạng.
male | meɪl | Only the [males] have antlers. | Chỉ con đực mới có gạc.
predator | ˈpredətər | Rabbits hide from [predators]. | Thỏ lẩn trốn thú săn mồi.
tend to | | Beginners [tend to] shoot too early. | Người mới thường hay bắn quá sớm.
lure | lʊr | They used corn to [lure] the boar. | Họ dùng ngô để dụ lợn rừng.
caller | ˈkɔːlər | This [caller] only works on foxes. | Dụng cụ giả tiếng này chỉ có tác dụng với cáo.
blend in | | The fox [blends in] with the snow. | Con cáo hòa lẫn vào tuyết.
patient | ˈpeɪʃənt | A good hunter is quiet and [patient]. | Thợ săn giỏi thì im lặng và kiên nhẫn.
attract | əˈtrækt | Water [attracts] all kinds of animals. | Nước thu hút đủ loại thú.
within | wɪˈðɪn | Come back [within] an hour. | Hãy quay lại trong vòng một tiếng.
warden | ˈwɔːrdən | The [warden] has a new task for you. | Kiểm lâm có việc mới cho bạn.
population | ˌpɑːpjəˈleɪʃən | The wolf [population] is falling. | Số lượng sói đang giảm.
investigate | ɪnˈvestɪɡeɪt | Someone should [investigate] that smoke. | Phải có người đi xem đám khói đó.
take a photo of | | I [took a photo of] a white deer. | Tôi đã chụp ảnh một con hươu trắng.
keep an eye on | | [Keep an eye on] the time. | Nhớ để ý giờ giấc.
report back | | She never [reported back] to the office. | Cô ấy không hề quay lại báo cáo văn phòng.
unlock | ʌnˈlɑːk | This key [unlocks] the gun case. | Chìa này mở được tủ súng.
skill | skɪl | Tracking is a [skill] you learn slowly. | Lần dấu là kỹ năng phải học từ từ.
increase | ɪnˈkriːs | The price [increased] last week. | Giá đã tăng vào tuần trước.
reduce | rɪˈduːs | Walk slowly to [reduce] noise. | Đi chậm để giảm tiếng động.
afford | əˈfɔːrd | Can you [afford] a new tent? | Bạn có đủ tiền mua lều mới không?
earn | ɝːn | He [earns] a little money selling fur. | Ông ấy kiếm được ít tiền nhờ bán lông thú.
hunt down | | The police [hunted down] the thief. | Cảnh sát đã truy lùng được tên trộm.
wilderness | ˈwɪldərnəs | They live alone in the [wilderness]. | Họ sống một mình nơi hoang dã.
get lost | | Take a map so you don't [get lost]. | Mang bản đồ để khỏi bị lạc.
all of a sudden | | [All of a sudden], it started to snow. | Đột nhiên tuyết bắt đầu rơi.
let go | | Don't [let go] of the rope! | Đừng buông dây ra!
respect | rɪˈspekt | Hunters [respect] the rules of the reserve. | Thợ săn tôn trọng quy định của khu bảo tồn.
`);

addExamples("ets2", `
quick job | | I took a [quick job] to Vienna. | Tôi nhận một chuyến nhanh đến Vienna.
cargo market | | He found a better offer on the [cargo market]. | Anh ấy tìm được đơn tốt hơn trên chợ hàng.
garage | ɡəˈrɑːʒ | Your [garage] has room for five trucks. | Ga-ra của bạn chứa được năm xe.
recruitment agency | | The [recruitment agency] has three new drivers. | Trung tâm tuyển dụng có ba tài xế mới.
truck dealer | | The [truck dealer] offered me a discount. | Đại lý xe giảm giá cho tôi.
route advisor | | Look at the [route advisor] for the next turn. | Nhìn bảng chỉ đường để biết chỗ rẽ kế tiếp.
high-value cargo | | You need more experience for [high-value cargo]. | Bạn cần thêm kinh nghiệm để chở hàng giá trị cao.
hazardous | ˈhæzərdəs | The road is [hazardous] in winter. | Con đường này nguy hiểm vào mùa đông.
just-in-time | | The factory depends on [just-in-time] deliveries. | Nhà máy phụ thuộc vào các chuyến giao sát giờ.
offence | əˈfens | Using your phone while driving is an [offence]. | Dùng điện thoại khi lái xe là vi phạm.
the wrong way | | We went [the wrong way] at the roundabout. | Chúng tôi đi sai hướng ở vòng xuyến.
cruise control | | Set the [cruise control] to eighty. | Đặt chế độ giữ tốc độ ở mức tám mươi.

freight | freɪt | Most [freight] in Europe moves by road. | Phần lớn hàng hóa ở châu Âu đi bằng đường bộ.
haul | hɔːl | This truck can [haul] forty tons. | Xe này chở được bốn mươi tấn.
deadline | ˈdedlaɪn | We can still make the [deadline]. | Chúng ta vẫn kịp hạn chót.
distance | ˈdɪstəns | Keep a safe [distance] from the car ahead. | Giữ khoảng cách an toàn với xe phía trước.
income | ˈɪnkʌm | Most of my [income] goes to repairs. | Phần lớn thu nhập của tôi đổ vào sửa xe.
pick up | | I'll [pick up] the cargo at six. | Tôi sẽ đến lấy hàng lúc sáu giờ.
trailer | ˈtreɪlər | The [trailer] is longer than the truck. | Rơ-moóc dài hơn đầu xe.
back up | | Can you [back up] a little? | Anh lùi lại một chút được không?
line up | | [Line up] your wheels with the white lines. | Căn bánh xe thẳng với vạch trắng.
detach | dɪˈtætʃ | You can't [detach] it on a slope. | Không thể tháo nó ra khi đang ở trên dốc.
parking brake | | Pull the [parking brake] on a hill. | Đỗ trên dốc thì kéo phanh tay.
load | loʊd | They're [loading] the truck right now. | Họ đang chất hàng lên xe.
loading dock | | The [loading dock] is behind the store. | Cửa bốc dỡ hàng nằm sau cửa hàng.
unload | ʌnˈloʊd | We [unloaded] the boxes by hand. | Chúng tôi dỡ các thùng bằng tay.
reverse | rɪˈvɝːs | [Reverse] into the space on your left. | Lùi vào chỗ trống bên trái.
tight | taɪt | That's a [tight] turn for a big truck. | Khúc cua đó hẹp với xe lớn.
skip | skɪp | Let's [skip] lunch and keep driving. | Bỏ bữa trưa và chạy tiếp đi.
warehouse | ˈwerhaʊs | The [warehouse] opens at six in the morning. | Nhà kho mở cửa lúc sáu giờ sáng.
lane | leɪn | Trucks can't use the left [lane] here. | Ở đây xe tải không được đi làn trái.
overtake | ˌoʊvərˈteɪk | He [overtook] three cars at once. | Anh ta vượt ba xe một lúc.
roundabout | ˈraʊndəbaʊt | The [roundabout] has five exits. | Vòng xuyến này có năm lối ra.
give way | | You must [give way] at this sign. | Gặp biển này bạn phải nhường đường.
merge | mɝːdʒ | Two lanes [merge] into one ahead. | Phía trước hai làn nhập thành một.
exit | ˈeksɪt | We took the wrong [exit]. | Chúng tôi đi nhầm lối ra.
fine | faɪn | He paid the [fine] the same day. | Anh ấy nộp phạt ngay trong ngày.
speed limit | | What's the [speed limit] on this road? | Đường này giới hạn tốc độ bao nhiêu?
speeding | ˈspiːdɪŋ | [Speeding] burns more fuel. | Chạy quá tốc độ tốn nhiều nhiên liệu hơn.
headlights | ˈhedlaɪts | One of your [headlights] is broken. | Một bên đèn pha của bạn bị hỏng.
traffic light | | The [traffic light] just turned green. | Đèn giao thông vừa chuyển xanh.
be charged | | I [was charged] twice by mistake. | Tôi bị tính tiền hai lần do nhầm lẫn.
refuel | ˌriːˈfjuːəl | It takes five minutes to [refuel]. | Đổ nhiên liệu mất năm phút.
fuel consumption | | Empty trucks have lower [fuel consumption]. | Xe không chở hàng thì tốn ít nhiên liệu hơn.
rest stop | | I slept at a [rest stop] last night. | Tối qua tôi ngủ ở trạm nghỉ.
drowsy | ˈdraʊzi | This medicine makes me [drowsy]. | Thuốc này làm tôi buồn ngủ.
pull over | | The police told him to [pull over]. | Cảnh sát bảo anh ta tấp vào lề.
last | læst | How long does the trip [last]? | Chuyến đi kéo dài bao lâu?
break down | | What if we [break down] at night? | Lỡ xe chết máy giữa đêm thì sao?
tow | toʊ | Can you [tow] me to the next town? | Anh kéo xe tôi tới thị trấn kế tiếp được không?
detour | ˈdiːtʊr | The [detour] added an hour to the trip. | Đường vòng làm chuyến đi dài thêm một tiếng.
roadworks | ˈroʊdwɝːks | The [roadworks] will finish in May. | Công trình sửa đường sẽ xong vào tháng Năm.
traffic jam | | Leave early to avoid the [traffic jam]. | Đi sớm để tránh tắc đường.
running late | | We're [running late], so skip the break. | Mình đang trễ, bỏ giờ nghỉ đi.
horsepower | ˈhɔːrspaʊər | More [horsepower] helps on steep roads. | Nhiều mã lực hơn thì đỡ vất vả khi leo dốc.
transmission | trænzˈmɪʃən | The [transmission] makes a strange noise. | Hộp số kêu nghe lạ lắm.
cab | kæb | He sleeps in the [cab] to save money. | Anh ấy ngủ trong buồng lái cho đỡ tốn tiền.
axle | ˈæksəl | One [axle] was damaged in the crash. | Một trục bánh bị hỏng trong vụ va chạm.
tank | tæŋk | Fill up the [tank], please. | Làm ơn đổ đầy bình.
performance | pərˈfɔːrməns | Cold weather affects engine [performance]. | Trời lạnh ảnh hưởng đến hiệu suất động cơ.
maintenance | ˈmeɪntənəns | The truck is in for [maintenance]. | Chiếc xe đang được bảo dưỡng.
tire | ˈtaɪər | I got a flat [tire] near Lyon. | Tôi bị xẹp lốp ở gần Lyon.
replace | rɪˈpleɪs | They [replaced] the engine for free. | Họ thay động cơ miễn phí.
customize | ˈkʌstəmaɪz | He spent a fortune to [customize] his cab. | Anh ấy tốn cả đống tiền để độ buồng lái.
workshop | ˈwɝːkʃɑːp | The [workshop] is closed on Sundays. | Xưởng sửa xe đóng cửa Chủ nhật.
affect | əˈfekt | Heavy rain can [affect] your brakes. | Mưa lớn có thể ảnh hưởng đến phanh.
hire | ˈhaɪər | We're looking to [hire] a night driver. | Chúng tôi đang muốn thuê một tài xế chạy đêm.
loan | loʊn | The bank refused his [loan]. | Ngân hàng từ chối khoản vay của anh ấy.
pay off | | All that hard work finally [paid off]. | Bao công sức cuối cùng cũng được đền đáp.
profit | ˈprɑːfɪt | Fuel costs are eating our [profit]. | Tiền nhiên liệu đang ăn hết lợi nhuận.
expand | ɪkˈspænd | The company [expanded] too fast. | Công ty mở rộng quá nhanh.
employee | ɪmˈplɔɪiː | She was their first [employee]. | Cô ấy là nhân viên đầu tiên của họ.
go straight | | [Go straight] and you'll see the port. | Đi thẳng là thấy cảng.
turn around | | There's no room to [turn around] here. | Ở đây không có chỗ quay đầu.
keep left | | [Keep left] until you pass the bridge. | Cứ đi bên trái đến khi qua cầu.
junction | ˈdʒʌŋkʃən | There was an accident at the [junction]. | Có tai nạn ở chỗ nút giao.
ramp | ræmp | The [ramp] is closed for repairs. | Đường dẫn đang đóng để sửa.
toll | toʊl | The [toll] is twelve euros for trucks. | Phí đường bộ cho xe tải là mười hai euro.
for a living | | What do you do [for a living]? | Anh làm nghề gì để sống?
be used to | | She isn't [used to] driving on the left. | Cô ấy chưa quen lái xe bên trái.
miss home | | I [miss home] when it rains. | Trời mưa là tôi nhớ nhà.
behind the wheel | | He fell asleep [behind the wheel]. | Anh ta ngủ gật khi đang lái.
keep in touch | | We [kept in touch] for years. | Chúng tôi giữ liên lạc nhiều năm.
take a break | | Let's [take a break] at the next station. | Đến trạm tới mình nghỉ một chút nhé.
`);
