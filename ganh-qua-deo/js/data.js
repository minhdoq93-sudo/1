// Dữ liệu thế giới: các bản làng, người ở đó, chuyến hàng, công trình, đồ nâng cấp.
const VILLAGES = [
  { id: 'ben',  name: 'Bến Sương',  x: -40,  z: 380,  h: 8,   npc: 'Bà Lụa',   job: 'giữ kho bến đò',   color: 0x2f6f73 },
  { id: 'che',  name: 'Bản Chè',    x: -300, z: 190,  h: 32,  npc: 'Ông Sính', job: 'sao chè',           color: 0x5b7a2e },
  { id: 'gom',  name: 'Làng Gốm',   x: 230,  z: 120,  h: 27,  npc: 'Cô Thổ',   job: 'coi lò nung',       color: 0xb5532f },
  { id: 'ho',   name: 'Xóm Hồ',     x: 330,  z: -190, h: 41,  npc: 'Chú Vạn',  job: 'chài lưới',         color: 0x3a6ea5 },
  { id: 'may',  name: 'Bản Mây',    x: -210, z: -170, h: 96,  npc: 'Mẹ Páo',   job: 'trồng lúa nương',   color: 0x8a3f7a },
  { id: 'dinh', name: 'Đỉnh Trống', x: 20,   z: -400, h: 172, npc: 'Cụ Trầm',  job: 'giữ gác trống',     color: 0xc23a2b },
];
const VBY = Object.fromEntries(VILLAGES.map(v => [v.id, v]));

// Loại hàng: hình dạng, khối lượng (kg), độ dễ vỡ (hệ số hư hại), sợ nước.
const GOODS = {
  muoi:  { name: 'Bao muối',        kg: 7,  frag: .7, wet: 1.6, shape: 'sack',  col: 0xe9e4d6 },
  che:   { name: 'Bánh chè',        kg: 3,  frag: .6, wet: 1.4, shape: 'box',   col: 0x5d6b35 },
  thuoc: { name: 'Hộp thuốc nam',   kg: 4,  frag: 1.1, wet: 1.2, shape: 'box',  col: 0x9b5b34 },
  gom:   { name: 'Chum men lam',    kg: 8,  frag: 2.1, wet: 0,  shape: 'jar',   col: 0x6f8fb8 },
  bat:   { name: 'Chồng bát',       kg: 5,  frag: 2.4, wet: 0,  shape: 'jar',   col: 0xd9d6c8 },
  ca:    { name: 'Cá khô',          kg: 5,  frag: .5, wet: 1.5, shape: 'sack',  col: 0xb79a6a },
  mam:   { name: 'Hũ mắm',          kg: 6,  frag: 1.6, wet: 0,  shape: 'jar',   col: 0x7b4a2c },
  nep:   { name: 'Bao nếp nương',   kg: 9,  frag: .5, wet: 1.3, shape: 'sack',  col: 0xd8bf7c },
  dong:  { name: 'Thỏi đồng',       kg: 11, frag: .2, wet: 0,  shape: 'box',    col: 0xb87333 },
  vai:   { name: 'Vải chàm',        kg: 3,  frag: .3, wet: 1.1, shape: 'box',   col: 0x2c3a78 },
  den:   { name: 'Đèn giấy',        kg: 2,  frag: 1.9, wet: 2.2, shape: 'lamp', col: 0xd8352a },
  trong: { name: 'Trống đồng',      kg: 18, frag: .8, wet: 0,  shape: 'drum',   col: 0x9a7a3a },
  doi:   { name: 'Đá đối trọng',    kg: 9,  frag: 0,  wet: 0,  shape: 'box',    col: 0x77747c },
};

// Bảy chặng của cốt truyện.
const STORY = [
  { from: 'ben', to: 'che', goods: ['muoi', 'muoi'], pay: 40, title: 'Muối cho mùa lạnh',
    ask: 'Núi lở cả tháng nay, sáu bản không ai sang được với ai. Còn mười ngày nữa là Tết. Cháu gánh hai bao muối này lên Bản Chè giúp bà. Cứ bám đường mòn mà đi, thấy gánh nghiêng thì đẩy vai lại.',
    thanks: 'Muối! Nửa tháng nay cả bản ăn nhạt. Cháu tên Mây à? Vai chắc đấy. Uống bát chè nóng rồi hẵng đi.' },
  { from: 'che', to: 'gom', goods: ['che', 'thuoc', 'thuoc', 'che'], pay: 60, title: 'Bên kia sông',
    ask: 'Thợ lò ở Làng Gốm ho khói đã lâu, cần thuốc và chè. Cầu cũ trôi rồi. Cháu chặt ít tre dọc đường, đủ sáu cây là bắc được một nhịp cầu. Hoặc tìm chỗ nước cạn mà lội.',
    thanks: 'Có người qua được sông rồi! Để cây cầu ấy lại nhé, người khác còn đi nhờ.' },
  { from: 'gom', to: 'ho', goods: ['gom', 'bat', 'gom'], pay: 90, title: 'Men lam dễ vỡ',
    ask: 'Xóm Hồ đặt chum muối cá, nung xong từ tháng trước mà chưa ai dám gánh. Đồ gốm ngã một lần là nứt. Trên đường có đàn trâu hoang, chạy ồn là chúng húc. Cầm lấy cây sáo này, thổi lên thì trâu dịu lại.', gift: 'flute',
    thanks: 'Chum còn kêu coong coong, lành lặn! Chú có con ngựa thồ không ai cưỡi. Cháu dắt nó đi, dốc quá thì nó không chịu bước đâu.' , giftEnd: 'horse' },
  { from: 'ho', to: 'may', goods: ['ca', 'mam', 'ca', 'mam'], pay: 110, title: 'Lên ruộng bậc thang',
    ask: 'Bản Mây ở trên cao, cả năm mới được bữa cá. Đường qua sống núi gió quật mạnh lắm. Nghe gió rít thì hạ người xuống mà giữ gánh. Chỗ nào dốc trơn thì đóng cọc căng dây.',
    thanks: 'Mùi cá hồ! Bọn trẻ chạy ra hết rồi kìa. Nghỉ lại một đêm, sáng ra mây dâng tới bậc cửa, đẹp lắm.' },
  { from: 'may', to: 'ben', goods: ['nep', 'nep', 'vai', 'nep', 'vai'], pay: 130, title: 'Nếp xuống núi',
    ask: 'Dưới bến không có nếp thì lấy gì gói bánh. Gánh này nặng, xuống dốc đừng chạy, đà nó kéo ngã đấy. Có ngựa thì để ngựa đỡ cho.',
    thanks: 'Nếp nương thơm quá. Thế là bến có bánh chưng rồi. Còn một việc nữa, cháu ngồi xuống đây nghe bà kể.' },
  { from: 'ben', to: 'gom', goods: ['dong', 'dong', 'den', 'den'], pay: 130, title: 'Đồng đúc lại',
    ask: 'Trống trên đỉnh nứt từ trận lở đầu tiên. Trống không kêu thì các bản chẳng biết lúc nào giao thừa. Bà gom được ít đồng, cháu mang sang cho cô Thổ đúc lại.',
    thanks: 'Đủ đồng rồi. Lò cháy cả đêm nay. Cháu chợp mắt đi, sáng mai trống nguội là gánh được.' },
  { from: 'gom', to: 'dinh', goods: ['trong', 'doi', 'doi'], pay: 200, title: 'Trống giao thừa', storm: true,
    ask: 'Trống đây, còn ấm. Một đầu trống, một đầu đá cho cân. Trời đang chuyển, trên đèo sẽ có mưa gió. Cả sáu bản đều chờ tiếng trống của cháu đêm nay.',
    thanks: 'Cụ giữ gác này năm mươi năm, chưa thấy ai gánh trống qua đèo giữa mưa. Dùi đây, cháu đánh đi. Tiếng đầu tiên là của cháu.' },
];

const BUILDS = [
  { id: 'bridge', name: 'Cầu tre',      cost: 6, hint: 'Đứng sát bờ, quay mặt sang bên kia. Dài tối đa 30 m.' },
  { id: 'rope',   name: 'Dây leo dốc',  cost: 4, hint: 'Căng 30 m theo hướng nhìn. Đi dọc dây không bị trượt.' },
  { id: 'hut',    name: 'Chòi nghỉ',    cost: 8, hint: 'Nghỉ lại sức, chờ trời tạnh, buộc lại hàng.' },
];

const UPGRADES = [
  { id: 'pole',  name: 'Đòn gánh tre già', max: 3, price: [50, 90, 150],  desc: 'Gánh ít chòng chành hơn.' },
  { id: 'shoes', name: 'Dép đế xơ dừa',    max: 3, price: [40, 80, 140],  desc: 'Bám dốc tốt hơn, nhất là khi mưa.' },
  { id: 'lungs', name: 'Trà gừng mật ong', max: 3, price: [40, 80, 140],  desc: 'Tăng sức bền.' },
  { id: 'cover', name: 'Áo tơi phủ thúng', max: 2, price: [60, 120],      desc: 'Hàng ít ướt và ít hỏng khi ngã.' },
];

const BAMBOO_MAX = 14;
