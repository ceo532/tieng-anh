import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Send,
  UserCheck,
  XCircle,
} from 'lucide-react';

interface QuestionItem {
  cau: number;
  phan: string;
  doan?: string;
  hoi: string;
  dapAn: [string, string, string, string];
  giaiThich: string;
}

interface SessionQuestion extends QuestionItem {
  shuffledOptions: string[];
}

type ScreenState = 'start' | 'quiz' | 'result';

const SUBMIT_URL =
  'https://script.google.com/macros/s/AKfycbw00EtPyhylfx8ZUg3o7CFvc5g44RK17byvTJqy8kMY6grcfIVpTAT7Enu9NenGnBFR/exec';

const STUDENT_OPTIONS = [
  'Trịnh Đông',
  'Khánh Ngọc',
  'Hoàng Quân',
  'Bảo Khuê',
  'Duy Sang',
  'Như Quỳnh',
  'Đức Nam',
  'Khôi Nguyên',
  'Minh Chi',
  'Hải Phương',
  'Tuấn Khang',
  'Support',
  'Bạn khác',
] as const;

const SECTION_ORDER = [
  'Tìm lỗi sai',
  'Dạng từ',
  'Giới từ và cụm động từ',
  'Collocation và thành ngữ',
  'Câu điều kiện, câu ước, bị động, tường thuật',
  'Từ đồng nghĩa / trái nghĩa',
  'Biển báo và thông báo ngắn',
  'Bài đọc dài',
] as const;

const READING_PASSAGE = `<p class="mb-3">In many crowded cities, empty rooftops are turning into bright green spaces. Instead of leaving flat roofs unused, schools and families are planting rooftop gardens filled with vegetables, herbs, and small flowers. Although city life often feels rushed and noisy, these quiet green spaces are becoming more popular every year. These high-above-the-street gardens offer several practical benefits for both people and the urban environment.</p>
<p class="mb-3">First, rooftop plants help cool down buildings during hot summer months. Soil and leaves absorb sunlight that would otherwise heat up concrete roofs. As a result, classrooms and apartments underneath stay noticeably cooler, which reduces the amount of electricity needed for air conditioning. Second, plants capture rainwater, helping slow down water runoff during heavy storms and preventing street flooding.</p>
<p class="mb-3">Beyond protecting the environment, rooftop gardens bring neighbors and students together. At Greenwood Community School, learners spend thirty minutes twice a week watering tomatoes, pulling weeds, and observing insects. Working outdoors gives them a refreshing break from screens and textbooks. Students also learn patience as they watch tiny seeds grow into healthy plants over several weeks. Moreover, the fresh vegetables they harvest are used in the school cafeteria, teaching everyone where healthy meals come from.</p>
<p>Starting a rooftop garden does not require expensive equipment. Simple wooden boxes or recycled plastic containers work well as long as the roof is strong enough to hold wet soil. With a little planning, sunlight, and regular care, an ordinary gray rooftop can become a lively garden that supports nature and brings joy to the whole community.</p>`;

const RAW_QUESTIONS: QuestionItem[] = [
  // 1. Tìm lỗi sai (10 câu)
  {
    cau: 1,
    phan: 'Tìm lỗi sai',
    hoi: 'My younger sister <u>enjoy</u> <u>drawing</u> colorful pictures <u>in</u> her <u>free time</u>.',
    dapAn: ['enjoy', 'drawing', 'in', 'free time'],
    giaiThich:
      'Chủ ngữ số ít nên động từ chia ở thì hiện tại đơn phải thêm s: My younger sister enjoys drawing colorful pictures in her free time.',
  },
  {
    cau: 2,
    phan: 'Tìm lỗi sai',
    hoi: 'Although the weather <u>was</u> cold, <u>but</u> they still <u>decided</u> to go <u>swimming</u>.',
    dapAn: ['but', 'was', 'decided', 'swimming'],
    giaiThich:
      'Không dùng "but" trong cùng câu đã có "Although": Although the weather was cold, they still decided to go swimming.',
  },
  {
    cau: 3,
    phan: 'Tìm lỗi sai',
    hoi: 'Last weekend, our class <u>visited</u> <u>a</u> art museum <u>near</u> the city <u>center</u>.',
    dapAn: ['a', 'visited', 'near', 'center'],
    giaiThich:
      'Trước danh từ bắt đầu bằng nguyên âm "art" dùng mạo từ "an": Last weekend, our class visited an art museum near the city center.',
  },
  {
    cau: 4,
    phan: 'Tìm lỗi sai',
    hoi: 'There <u>are</u> <u>much</u> interesting books <u>on</u> the top <u>shelf</u>.',
    dapAn: ['much', 'are', 'on', 'shelf'],
    giaiThich:
      'Danh từ đếm được số nhiều "books" đi với "many": There are many interesting books on the top shelf.',
  },
  {
    cau: 5,
    phan: 'Tìm lỗi sai',
    hoi: 'She <u>has lived</u> in this quiet <u>neighborhood</u> <u>since</u> more than five <u>years</u>.',
    dapAn: ['since', 'has lived', 'neighborhood', 'years'],
    giaiThich:
      'Dùng "for" trước khoảng thời gian: She has lived in this quiet neighborhood for more than five years.',
  },
  {
    cau: 6,
    phan: 'Tìm lỗi sai',
    hoi: 'He <u>runs</u> <u>much</u> <u>more fast</u> than his older <u>brother</u>.',
    dapAn: ['more fast', 'runs', 'much', 'brother'],
    giaiThich:
      'So sánh hơn của trạng từ ngắn "fast" là "faster": He runs much faster than his older brother.',
  },
  {
    cau: 7,
    phan: 'Tìm lỗi sai',
    hoi: 'The teacher asked <u>the students</u> <u>not talk</u> loudly <u>during</u> the science <u>experiment</u>.',
    dapAn: ['not talk', 'the students', 'during', 'experiment'],
    giaiThich:
      'Cấu trúc "ask somebody not to V": The teacher asked the students not to talk loudly during the science experiment.',
  },
  {
    cau: 8,
    phan: 'Tìm lỗi sai',
    hoi: 'Everyone in our club <u>were</u> <u>excited</u> about the <u>upcoming</u> camping <u>trip</u>.',
    dapAn: ['were', 'excited', 'upcoming', 'trip'],
    giaiThich:
      'Đại từ bất định "Everyone" luôn đi với động từ số ít: Everyone in our club was excited about the upcoming camping trip.',
  },
  {
    cau: 9,
    phan: 'Tìm lỗi sai',
    hoi: 'This is the <u>cozy</u> café <u>where</u> we <u>usually</u> meet <u>in</u> Sunday mornings.',
    dapAn: ['in', 'cozy', 'where', 'usually'],
    giaiThich:
      'Trước thứ hoặc buổi của một ngày cụ thể dùng giới từ "on": This is the cozy café where we usually meet on Sunday mornings.',
  },
  {
    cau: 10,
    phan: 'Tìm lỗi sai',
    hoi: 'I <u>am</u> looking forward <u>to</u> <u>hear</u> from you <u>soon</u>.',
    dapAn: ['hear', 'am', 'to', 'soon'],
    giaiThich:
      'Sau cụm "look forward to" dùng động từ đuôi -ing: I am looking forward to hearing from you soon.',
  },

  // 2. Dạng từ (8 câu)
  {
    cau: 11,
    phan: 'Dạng từ',
    hoi: 'Please drive ____ when the road is wet and slippery. (CARE)',
    dapAn: ['carefully', 'careful', 'care', 'carefulness'],
    giaiThich:
      'Cần một trạng từ để bổ nghĩa cho động từ "drive", nên chọn "carefully".',
  },
  {
    cau: 12,
    phan: 'Dạng từ',
    hoi: 'The school library has a large ____ of books on history and nature. (COLLECT)',
    dapAn: ['collection', 'collect', 'collective', 'collecting'],
    giaiThich:
      'Sau tính từ "large" và trước giới từ "of" cần một danh từ chỉ bộ sưu tập là "collection".',
  },
  {
    cau: 13,
    phan: 'Dạng từ',
    hoi: 'Reading stories before bedtime helps children become more ____. (CREATE)',
    dapAn: ['creative', 'creation', 'creatively', 'creator'],
    giaiThich:
      'Sau động từ "become" và từ "more" cần một tính từ mô tả đặc điểm là "creative".',
  },
  {
    cau: 14,
    phan: 'Dạng từ',
    hoi: 'Wearing a helmet is important for your ____ when riding a bicycle. (SAFE)',
    dapAn: ['safety', 'safe', 'safely', 'unsafe'],
    giaiThich:
      'Sau tính từ sở hữu "your" cần một danh từ, nên chọn "safety".',
  },
  {
    cau: 15,
    phan: 'Dạng từ',
    hoi: 'The instructions on this new washing machine were very ____, so nobody knew how to start it. (CLEAR)',
    dapAn: ['unclear', 'clear', 'clearly', 'clarity'],
    giaiThich:
      'Cần tính từ mang nghĩa phủ định phù hợp với vế sau "không ai biết cách bật máy", nên chọn "unclear".',
  },
  {
    cau: 16,
    phan: 'Dạng từ',
    hoi: 'Our science team worked together and achieved great ____ in the competition. (SUCCEED)',
    dapAn: ['success', 'successful', 'successfully', 'succeed'],
    giaiThich:
      'Sau ngoại động từ "achieved" và tính từ "great" cần một danh từ là "success".',
  },
  {
    cau: 17,
    phan: 'Dạng từ',
    hoi: 'Solar energy is an ____ friendly source of power for modern homes. (ENVIRONMENT)',
    dapAn: ['environmentally', 'environment', 'environmental', 'environments'],
    giaiThich:
      'Trước tính từ "friendly" cần một trạng từ bổ nghĩa, nên chọn "environmentally".',
  },
  {
    cau: 18,
    phan: 'Dạng từ',
    hoi: 'Seeing her old friends again brought her great ____. (HAPPY)',
    dapAn: ['happiness', 'happy', 'happily', 'unhappy'],
    giaiThich:
      'Sau tính từ "great" cần một danh từ, nên chọn "happiness".',
  },

  // 3. Giới từ và cụm động từ (8 câu)
  {
    cau: 19,
    phan: 'Giới từ và cụm động từ',
    hoi: 'My aunt asked me to ____ her cat while she was away on a business trip.',
    dapAn: ['look after', 'look for', 'look up', 'look at'],
    giaiThich:
      'Cụm động từ "look after" có nghĩa là chăm sóc, trông nom.',
  },
  {
    cau: 20,
    phan: 'Giới từ và cụm động từ',
    hoi: 'Whether we can go on a picnic tomorrow will ____ the weather forecast.',
    dapAn: ['depend on', 'listen to', 'belong to', 'agree with'],
    giaiThich:
      'Động từ "depend" đi với giới từ "on" mang nghĩa phụ thuộc vào.',
  },
  {
    cau: 21,
    phan: 'Giới từ và cụm động từ',
    hoi: 'Remember to ____ all the lights before you leave the classroom.',
    dapAn: ['turn off', 'turn on', 'turn up', 'turn into'],
    giaiThich:
      'Cụm động từ "turn off" có nghĩa là tắt thiết bị điện trước khi rời phòng.',
  },
  {
    cau: 22,
    phan: 'Giới từ và cụm động từ',
    hoi: 'Tom is very keen ____ learning how to play the acoustic guitar.',
    dapAn: ['on', 'in', 'at', 'with'],
    giaiThich:
      'Cụm tính từ "be keen on" có nghĩa là rất thích hoặc say mê điều gì.',
  },
  {
    cau: 23,
    phan: 'Giới từ và cụm động từ',
    hoi: 'Because of the heavy storm, the football match had to be ____ until next Saturday.',
    dapAn: ['put off', 'put on', 'put out', 'put up'],
    giaiThich:
      'Cụm động từ "put off" có nghĩa là trì hoãn sang một thời điểm sau.',
  },
  {
    cau: 24,
    phan: 'Giới từ và cụm động từ',
    hoi: 'Ms. Lan is in charge ____ organizing the school’s annual book fair.',
    dapAn: ['of', 'for', 'with', 'about'],
    giaiThich:
      'Cấu trúc "in charge of + V-ing/N" có nghĩa là chịu trách nhiệm về việc gì.',
  },
  {
    cau: 25,
    phan: 'Giới từ và cụm động từ',
    hoi: 'Oh no, we have ____ milk! Could you buy a carton on your way home?',
    dapAn: ['run out of', 'kept up with', 'got over', 'given up'],
    giaiThich:
      'Cụm động từ "run out of" có nghĩa là dùng hết, không còn nữa.',
  },
  {
    cau: 26,
    phan: 'Giới từ và cụm động từ',
    hoi: 'Even after failing twice, David never ____ his dream of becoming a chef.',
    dapAn: ['gave up', 'took off', 'went on', 'set up'],
    giaiThich:
      'Cụm động từ "give up" có nghĩa là từ bỏ.',
  },

  // 4. Collocation và thành ngữ (8 câu)
  {
    cau: 27,
    phan: 'Collocation và thành ngữ',
    hoi: 'We couldn’t go hiking in the mountains because of the ____ rain yesterday.',
    dapAn: ['heavy', 'strong', 'big', 'large'],
    giaiThich:
      'Trong tiếng Anh, mưa to đi với tính từ "heavy" tạo thành cụm cố định "heavy rain".',
  },
  {
    cau: 28,
    phan: 'Collocation và thành ngữ',
    hoi: 'Before going to bed, Anna always tries to ____ a shower to relax.',
    dapAn: ['take', 'make', 'do', 'give'],
    giaiThich:
      'Cụm từ cố định chỉ việc tắm vòi sen là "take a shower" (hoặc "have a shower").',
  },
  {
    cau: 29,
    phan: 'Collocation và thành ngữ',
    hoi: 'The quiz was ____ for Minh because he had reviewed all the vocabulary carefully.',
    dapAn: [
      'a piece of cake',
      'a cup of tea',
      'a drop in the ocean',
      'a blessing in disguise',
    ],
    giaiThich:
      'Thành ngữ "a piece of cake" mang nghĩa là việc gì đó thật nhẹ nhàng, làm được ngay.',
  },
  {
    cau: 30,
    phan: 'Collocation và thành ngữ',
    hoi: 'Playing a quick group game helped the new students ____ and start talking comfortably.',
    dapAn: [
      'break the ice',
      'hit the road',
      'miss the boat',
      'spill the beans',
    ],
    giaiThich:
      'Thành ngữ "break the ice" có nghĩa là xóa tan sự ngại ngùng ban đầu để mọi người cởi mở hơn.',
  },
  {
    cau: 31,
    phan: 'Collocation và thành ngữ',
    hoi: 'Please ____ attention to the safety rules while using the chemistry lab.',
    dapAn: ['pay', 'make', 'do', 'take'],
    giaiThich:
      'Cụm từ cố định "pay attention to" có nghĩa là chú ý đến điều gì.',
  },
  {
    cau: 32,
    phan: 'Collocation và thành ngữ',
    hoi: 'I have to ____ a decision about which summer club to join by Friday.',
    dapAn: ['make', 'do', 'bring', 'put'],
    giaiThich:
      'Động từ đi với "a decision" để chỉ việc đưa ra quyết định là "make".',
  },
  {
    cau: 33,
    phan: 'Collocation và thành ngữ',
    hoi: 'Liam didn’t come to football practice today because he was feeling a bit ____.',
    dapAn: [
      'under the weather',
      'over the moon',
      'on cloud nine',
      'out of the blue',
    ],
    giaiThich:
      'Thành ngữ "under the weather" dùng để diễn tả cảm giác hơi mệt hoặc không khỏe.',
  },
  {
    cau: 34,
    phan: 'Collocation và thành ngữ',
    hoi: 'Even though my best friend moved to another city, we still ____ in touch by video call.',
    dapAn: ['keep', 'hold', 'take', 'catch'],
    giaiThich:
      'Cụm từ cố định "keep in touch" có nghĩa là giữ liên lạc với ai đó.',
  },

  // 5. Câu điều kiện, câu ước, bị động, tường thuật (8 câu)
  {
    cau: 35,
    phan: 'Câu điều kiện, câu ước, bị động, tường thuật',
    hoi: 'If we plant more trees along the streets, the city air ____ much fresher.',
    dapAn: ['will become', 'would become', 'became', 'had become'],
    giaiThich:
      'Câu điều kiện loại 1 diễn tả điều có thể xảy ra ở hiện tại hoặc tương lai: If + S + V(hiện tại), S + will + V.',
  },
  {
    cau: 36,
    phan: 'Câu điều kiện, câu ước, bị động, tường thuật',
    hoi: 'If I ____ more free time, I would learn how to bake bread.',
    dapAn: ['had', 'have', 'will have', 'would have'],
    giaiThich:
      'Câu điều kiện loại 2 giả định điều không có thật ở hiện tại dùng thì quá khứ đơn ở mệnh đề "If".',
  },
  {
    cau: 37,
    phan: 'Câu điều kiện, câu ước, bị động, tường thuật',
    hoi: 'I wish my house ____ closer to the public library so I could walk there every day.',
    dapAn: ['were', 'is', 'will be', 'has been'],
    giaiThich:
      'Câu ước cho điều không có thật ở hiện tại dùng động từ ở quá khứ giả định ("were").',
  },
  {
    cau: 38,
    phan: 'Câu điều kiện, câu ước, bị động, tường thuật',
    hoi: 'Nam wishes he ____ speak Japanese fluently when he visits Tokyo next month.',
    dapAn: ['could', 'can', 'will', 'may'],
    giaiThich:
      'Câu ước về khả năng dùng dạng quá khứ "could" sau động từ "wish".',
  },
  {
    cau: 39,
    phan: 'Câu điều kiện, câu ước, bị động, tường thuật',
    hoi: 'This historic wooden bridge ____ by local builders more than a hundred years ago.',
    dapAn: ['was built', 'built', 'is built', 'was building'],
    giaiThich:
      'Câu bị động ở thì quá khứ đơn với dấu hiệu "ago" có cấu trúc "was/were + V3/ed".',
  },
  {
    cau: 40,
    phan: 'Câu điều kiện, câu ước, bị động, tường thuật',
    hoi: 'All glass bottles should ____ in the green recycling bin.',
    dapAn: ['be placed', 'place', 'be placing', 'placed'],
    giaiThich:
      'Câu bị động với động từ khuyết thiếu "should" có cấu trúc "should + be + V3/ed".',
  },
  {
    cau: 41,
    phan: 'Câu điều kiện, câu ước, bị động, tường thuật',
    hoi: 'Mai said that she ____ a new science project with her classmates the next day.',
    dapAn: ['would start', 'will start', 'starts', 'is starting'],
    giaiThich:
      'Trong câu tường thuật với động từ dẫn ở quá khứ ("said"), "will" lùi thì thành "would".',
  },
  {
    cau: 42,
    phan: 'Câu điều kiện, câu ước, bị động, tường thuật',
    hoi: 'My neighbor asked me where ____ my bicycle.',
    dapAn: ['I had bought', 'had I bought', 'did I buy', 'I buy'],
    giaiThich:
      'Câu hỏi gián tiếp giữ trật tự chủ ngữ trước động từ (S + V) và lùi thì, không đảo ngữ.',
  },

  // 6. Từ đồng nghĩa / trái nghĩa (6 câu)
  {
    cau: 43,
    phan: 'Từ đồng nghĩa / trái nghĩa',
    hoi: 'Choose the word CLOSEST in meaning to the bold word: Eating plenty of fresh vegetables is <strong>beneficial</strong> for your health.',
    dapAn: ['helpful', 'harmful', 'boring', 'expensive'],
    giaiThich:
      '"Beneficial" có nghĩa là có ích, có lợi, đồng nghĩa với "helpful".',
  },
  {
    cau: 44,
    phan: 'Từ đồng nghĩa / trái nghĩa',
    hoi: 'Choose the word CLOSEST in meaning to the bold word: The small village looks very <strong>peaceful</strong> early in the morning.',
    dapAn: ['calm', 'noisy', 'crowded', 'dangerous'],
    giaiThich:
      '"Peaceful" có nghĩa là yên bình, đồng nghĩa với "calm".',
  },
  {
    cau: 45,
    phan: 'Từ đồng nghĩa / trái nghĩa',
    hoi: 'Choose the word CLOSEST in meaning to the bold word: We need to <strong>preserve</strong> clean water for future generations.',
    dapAn: ['protect', 'waste', 'pollute', 'ignore'],
    giaiThich:
      '"Preserve" có nghĩa là gìn giữ, bảo tồn, gần nghĩa với "protect".',
  },
  {
    cau: 46,
    phan: 'Từ đồng nghĩa / trái nghĩa',
    hoi: 'Choose the word OPPOSITE in meaning to the bold word: Our neighbor is very <strong>generous</strong> and always shares fruit from his garden.',
    dapAn: ['selfish', 'kind', 'friendly', 'cheerful'],
    giaiThich:
      '"Generous" nghĩa là hào phóng, rộng lượng; trái nghĩa với "selfish" (ích kỷ).',
  },
  {
    cau: 47,
    phan: 'Từ đồng nghĩa / trái nghĩa',
    hoi: 'Choose the word OPPOSITE in meaning to the bold word: Many tourists enjoy visiting the <strong>ancient</strong> temples in this town.',
    dapAn: ['modern', 'old', 'famous', 'wooden'],
    giaiThich:
      '"Ancient" nghĩa là cổ xưa; trái nghĩa với "modern" (hiện đại).',
  },
  {
    cau: 48,
    phan: 'Từ đồng nghĩa / trái nghĩa',
    hoi: 'Choose the word OPPOSITE in meaning to the bold word: The speaker gave a <strong>brief</strong> introduction before showing the short film.',
    dapAn: ['long', 'short', 'clear', 'quick'],
    giaiThich:
      '"Brief" nghĩa là ngắn gọn; trái nghĩa với "long" (dài).',
  },

  // 7. Biển báo và thông báo ngắn (4 câu)
  {
    cau: 49,
    phan: 'Biển báo và thông báo ngắn',
    doan: 'LIBRARY NOTICE: Please switch your mobile phones to silent mode before entering the reading area. Food and drinks are not allowed inside.',
    hoi: 'What does this notice tell visitors to do?',
    dapAn: [
      'Keep their phones quiet and avoid bringing snacks inside.',
      'Leave their phones at the front desk when borrowing books.',
      'Turn off all computers before leaving the reading room.',
      'Eat and drink only near the library entrance.',
    ],
    giaiThich:
      'Thông báo yêu cầu chuyển điện thoại sang chế độ im lặng và không mang đồ ăn thức uống vào khu vực đọc sách.',
  },
  {
    cau: 50,
    phan: 'Biển báo và thông báo ngắn',
    doan: 'SPORTS CENTER: The swimming pool will be closed for cleaning this Thursday morning. It will reopen to all members at 1:00 PM.',
    hoi: 'What is true about the swimming pool on Thursday?',
    dapAn: [
      'Members can swim there in the afternoon.',
      'It will stay closed for the whole day.',
      'Only swimming club members may use it in the morning.',
      'Visitors must clean the pool before 1:00 PM.',
    ],
    giaiThich:
      'Hồ bơi đóng cửa vào sáng thứ Năm để vệ sinh và mở lại lúc 1 giờ chiều cho tất cả thành viên.',
  },
  {
    cau: 51,
    phan: 'Biển báo và thông báo ngắn',
    doan: 'COMMUNITY PARK SIGN: Cyclists must stay on the green bike lane. Walking paths are for pedestrians only. Please keep dogs on a leash.',
    hoi: 'Which statement matches the park rules?',
    dapAn: [
      'People riding bicycles should use the marked green path.',
      'Pedestrians are allowed to walk in the green bike lane.',
      'Dogs can run freely anywhere inside the park.',
      'Bicycles are not allowed anywhere in the community park.',
    ],
    giaiThich:
      'Biển báo quy định người đi xe đạp phải đi đúng làn đường màu xanh dành riêng cho xe đạp.',
  },
  {
    cau: 52,
    phan: 'Biển báo và thông báo ngắn',
    doan: 'SCHOOL BUS UPDATE: Starting Monday, Bus 4 will stop at Oak Street instead of Pine Street due to road repairs near the bridge.',
    hoi: 'Why is Bus 4 changing its stop?',
    dapAn: [
      'Workers are fixing the road near the bridge.',
      'Pine Street is now closed to all school buses permanently.',
      'More students live on Pine Street than on Oak Street.',
      'Bus 4 will stop running starting this Monday.',
    ],
    giaiThich:
      'Thông báo cho biết xe buýt đổi điểm dừng vì đường gần cây cầu đang được sửa chữa.',
  },

  // 8. Bài đọc dài (8 câu)
  {
    cau: 53,
    phan: 'Bài đọc dài',
    doan: READING_PASSAGE,
    hoi: 'What is the main idea of the passage?',
    dapAn: [
      'Rooftop gardens bring environmental and community benefits to cities.',
      'Air conditioning uses too much electricity in crowded cities.',
      'Every school should replace textbooks with outdoor gardening.',
      'Growing tomatoes is more expensive than buying vegetables.',
    ],
    giaiThich:
      'Toàn bài đọc nói về những lợi ích của vườn trên mái đối với môi trường đô thị và cộng đồng.',
  },
  {
    cau: 54,
    phan: 'Bài đọc dài',
    doan: READING_PASSAGE,
    hoi: 'According to paragraph 2, how do rooftop plants help lower electricity use?',
    dapAn: [
      'They keep the rooms below cooler by absorbing sunlight.',
      'They block cold winds during the winter season.',
      'They produce solar power for school classrooms.',
      'They replace air conditioners in new apartments.',
    ],
    giaiThich:
      'Đoạn 2 nêu rõ đất và lá cây hấp thụ ánh nắng giúp phòng bên dưới mát hơn, từ đó giảm lượng điện cho điều hòa.',
  },
  {
    cau: 55,
    phan: 'Bài đọc dài',
    doan: READING_PASSAGE,
    hoi: 'How do rooftop gardens help cities during heavy storms?',
    dapAn: [
      'They hold rainwater and help prevent street flooding.',
      'They clean dirty water for drinking.',
      'They keep rooftops completely dry all year.',
      'They protect windows from strong winds.',
    ],
    giaiThich:
      'Đoạn 2 cho biết cây trồng giữ nước mưa, làm chậm dòng chảy và giúp ngăn ngập lụt đường phố.',
  },
  {
    cau: 56,
    phan: 'Bài đọc dài',
    doan: READING_PASSAGE,
    hoi: 'How often do students at Greenwood Community School work in the garden?',
    dapAn: [
      'Two times a week',
      'Every morning before class',
      'Once a month',
      'Only on weekends',
    ],
    giaiThich:
      'Đoạn 3 ghi rõ học sinh dành ba mươi phút hai lần mỗi tuần ("twice a week") để chăm sóc vườn.',
  },
  {
    cau: 57,
    phan: 'Bài đọc dài',
    doan: READING_PASSAGE,
    hoi: 'What does the word “them” in paragraph 3 refer to?',
    dapAn: ['Learners', 'Insects', 'Tomatoes', 'Neighbors'],
    giaiThich:
      'Đại từ "them" thay thế cho danh từ số nhiều đứng trước là "learners" (những học sinh làm vườn).',
  },
  {
    cau: 58,
    phan: 'Bài đọc dài',
    doan: READING_PASSAGE,
    hoi: 'The word “ordinary” in the last paragraph is closest in meaning to ____.',
    dapAn: ['common', 'special', 'expensive', 'dangerous'],
    giaiThich:
      'Trong ngữ cảnh câu, "ordinary" có nghĩa là bình thường, thông thường, gần nghĩa với "common".',
  },
  {
    cau: 59,
    phan: 'Bài đọc dài',
    doan: READING_PASSAGE,
    hoi: 'What is important to check before building a rooftop garden?',
    dapAn: [
      'Whether the roof can support the weight of wet soil',
      'Whether the school sells vegetables to local supermarkets',
      'Whether expensive wooden boxes are available nearby',
      'Whether the building has at least ten floors',
    ],
    giaiThich:
      'Đoạn cuối nhắc cần đảm bảo mái nhà đủ chắc để chịu được sức nặng của đất ẩm.',
  },
  {
    cau: 60,
    phan: 'Bài đọc dài',
    doan: READING_PASSAGE,
    hoi: 'What is the author’s main purpose in writing this passage?',
    dapAn: [
      'To explain why rooftop gardens are useful and practical',
      'To warn families against growing vegetables at home',
      'To advertise a company that builds wooden garden boxes',
      'To compare different types of insects found in cities',
    ],
    giaiThich:
      'Mục đích chính của tác giả là giới thiệu lợi ích thiết thực và cách làm vườn trên mái một cách hợp lý.',
  },
];

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuizSession(): SessionQuestion[] {
  const ordered: QuestionItem[] = [];

  for (const section of SECTION_ORDER) {
    const sectionItems = RAW_QUESTIONS.filter((q) => q.phan === section);
    const hasPassageItems = sectionItems.some((q) => Boolean(q.doan));

    if (hasPassageItems) {
      // Keep original order for questions that have "doan"
      ordered.push(...sectionItems);
    } else {
      // Shuffle questions within the same section
      ordered.push(...shuffleArray(sectionItems));
    }
  }

  return ordered.map((q) => ({
    ...q,
    shuffledOptions: shuffleArray(q.dapAn),
  }));
}

function getEncouragement(score: number): string {
  if (score >= 50) {
    return 'Tuyệt vời! Em đã hoàn thành bài luyện tập thật tập trung và vững vàng.';
  }
  if (score >= 36) {
    return 'Làm tốt lắm! Em đã nắm được nhiều điểm ngữ pháp và từ vựng quan trọng.';
  }
  if (score >= 20) {
    return 'Hoan hô tinh thần cố gắng của em! Hãy xem lại các câu cần lưu ý bên dưới để nhớ lâu hơn nhé.';
  }
  return 'Cảm ơn em đã hoàn thành trọn vẹn 60 câu! Xem lại phần giải thích bên dưới sẽ giúp em tự tin hơn mỗi ngày.';
}

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('start');
  const [selectedName, setSelectedName] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');

  const [sessionQuestions, setSessionQuestions] = useState<SessionQuestion[]>(() =>
    buildQuizSession()
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [expandedPassages, setExpandedPassages] = useState<Record<number, boolean>>({});

  const hasSubmittedRef = useRef<boolean>(false);

  const isOtherName = selectedName === 'Bạn khác';
  const effectiveName = useMemo(() => {
    if (!selectedName) return '';
    if (isOtherName) return customName.trim();
    return selectedName;
  }, [selectedName, isOtherName, customName]);

  const canStart = effectiveName.length > 0 && effectiveName.length <= 30;

  const startQuiz = () => {
    if (!canStart) return;
    hasSubmittedRef.current = false;
    setSessionQuestions(buildQuizSession());
    setCurrentIndex(0);
    setAnswers({});
    setExpandedPassages({});
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restartSameStudent = () => {
    hasSubmittedRef.current = false;
    setSessionQuestions(buildQuizSession());
    setCurrentIndex(0);
    setAnswers({});
    setExpandedPassages({});
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const chooseAnotherName = () => {
    hasSubmittedRef.current = false;
    setSelectedName('');
    setCustomName('');
    setAnswers({});
    setExpandedPassages({});
    setCurrentIndex(0);
    setScreen('start');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentQuestion = sessionQuestions[currentIndex];
  const currentSelectedOption = currentQuestion
    ? answers[currentQuestion.cau]
    : undefined;
  const isLastQuestion = currentIndex === sessionQuestions.length - 1;

  const handleSelectOption = (optionText: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.cau]: optionText,
    }));
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextOrSubmit = () => {
    if (!currentSelectedOption) return;

    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Submit quiz (once per attempt)
    const rawScore = sessionQuestions.reduce((acc, q) => {
      return answers[q.cau] === q.dapAn[0] ? acc + 1 : acc;
    }, 0);

    if (!hasSubmittedRef.current) {
      hasSubmittedRef.current = true;
      const payload =
        selectedName === 'Trịnh Đông'
          ? {
              ten: 'Trịnh Đông',
              lop: '',
              diem: rawScore,
              tongCau: 60,
              url: window.location.href,
            }
          : {
              ten: effectiveName,
              lop: '',
              diem: rawScore,
              tongCau: 60,
              url: window.location.href,
              chiTelegram: true,
            };

      try {
        fetch(SUBMIT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
          keepalive: true,
        }).catch((err) => {
          console.error('Lỗi khi gửi kết quả:', err);
        });
      } catch (err) {
        console.error('Lỗi khi gửi kết quả:', err);
      }
    }

    setScreen('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const evaluation = useMemo(() => {
    let correctCount = 0;
    const correctIndices: number[] = [];
    const wrongItems: Array<{
      displayOrder: number;
      question: SessionQuestion;
      chosen: string;
      correct: string;
    }> = [];

    sessionQuestions.forEach((q, idx) => {
      const chosen = answers[q.cau] ?? '';
      const correct = q.dapAn[0];
      if (chosen === correct) {
        correctCount += 1;
        correctIndices.push(idx + 1);
      } else {
        wrongItems.push({
          displayOrder: idx + 1,
          question: q,
          chosen,
          correct,
        });
      }
    });

    return { correctCount, correctIndices, wrongItems };
  }, [sessionQuestions, answers]);

  const progressPercent = ((currentIndex + 1) / sessionQuestions.length) * 100;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </span>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
              Thử thách tiếng Anh – 60 câu
            </h1>
          </div>

          {screen !== 'start' && (
            <div className="flex items-center gap-3 shrink-0 text-sm text-slate-600">
              <span className="hidden sm:inline font-medium text-slate-800 truncate max-w-[160px]">
                {effectiveName}
              </span>
              {screen === 'quiz' && (
                <>
                  <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-semibold text-sky-700 tabular-nums whitespace-nowrap">
                    Câu {currentIndex + 1} / 60
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {screen === 'quiz' && (
          <div className="w-full h-1.5 bg-slate-100">
            <div
              className="h-full bg-sky-600 transition-all duration-200 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* SCREEN 1: NAME SELECTION */}
        {screen === 'start' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <div className="mb-6">
                <p className="text-sm font-semibold text-sky-700 mb-2">
                  Bài luyện tập tổng hợp · 60 câu trắc nghiệm
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  Thử thách tiếng Anh – 60 câu
                </h2>
                <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
                  Chào em! Hãy chọn tên của mình để bắt đầu bài luyện tập. Em có thể xem lại và đổi đáp án trước khi nộp bài nhé.
                </p>
              </div>

              {/* Clean section overview */}
              <div className="mb-7 rounded-xl bg-sky-50/70 border border-sky-100 p-4 sm:p-5">
                <p className="text-sm font-semibold text-slate-800 mb-2.5">
                  Nội dung gồm 8 phần quen thuộc:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:text-base text-slate-700">
                  <div>1. Tìm lỗi sai (10 câu)</div>
                  <div>2. Dạng từ (8 câu)</div>
                  <div>3. Giới từ & cụm động từ (8 câu)</div>
                  <div>4. Collocation & thành ngữ (8 câu)</div>
                  <div>5. Điều kiện, ước, bị động, tường thuật (8 câu)</div>
                  <div>6. Đồng nghĩa / trái nghĩa (6 câu)</div>
                  <div>7. Biển báo & thông báo (4 câu)</div>
                  <div>8. Bài đọc hiểu (8 câu)</div>
                </div>
              </div>

              {/* Name Selection Form */}
              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="student-select"
                    className="block text-base font-bold text-slate-900 mb-2"
                  >
                    Chọn tên của em
                  </label>
                  <select
                    id="student-select"
                    value={selectedName}
                    onChange={(e) => setSelectedName(e.target.value)}
                    className="w-full min-h-[52px] px-4 py-3 text-base sm:text-lg font-medium text-slate-900 bg-white border-2 border-slate-300 rounded-xl focus:outline-none focus:border-sky-600 focus:ring-4 focus:ring-sky-600/15 transition-colors"
                  >
                    <option value="">-- Chọn tên của em --</option>
                    {STUDENT_OPTIONS.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                {isOtherName && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="custom-name-input"
                        className="block text-base font-bold text-slate-900"
                      >
                        Tên của em
                      </label>
                      <span className="text-sm text-slate-500 tabular-nums">
                        {customName.length} / 30
                      </span>
                    </div>
                    <input
                      id="custom-name-input"
                      type="text"
                      maxLength={30}
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Nhập tên của em (tối đa 30 ký tự)"
                      className="w-full min-h-[52px] px-4 py-3 text-base sm:text-lg text-slate-900 bg-white border-2 border-slate-300 rounded-xl focus:outline-none focus:border-sky-600 focus:ring-4 focus:ring-sky-600/15 transition-colors"
                    />
                  </div>
                )}

                <button
                  type="button"
                  disabled={!canStart}
                  onClick={startQuiz}
                  className="w-full min-h-[54px] px-6 py-3.5 rounded-xl text-base sm:text-lg font-bold text-white bg-sky-600 hover:bg-sky-700 active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Bắt đầu làm bài</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 2: QUIZ */}
        {screen === 'quiz' && currentQuestion && (
          <div className="pb-24 sm:pb-8">
            {/* Mobile compact student & progress line */}
            <div className="flex sm:hidden items-center justify-between text-sm text-slate-600 mb-3">
              <span className="font-medium text-slate-800 truncate">
                {effectiveName}
              </span>
              <span className="font-semibold text-sky-700 tabular-nums">
                Câu {currentIndex + 1} / 60
              </span>
            </div>

            <div
              className={
                currentQuestion.doan
                  ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start'
                  : 'max-w-3xl mx-auto'
              }
            >
              {/* Passage / Notice block (when "doan" is present) */}
              {currentQuestion.doan && (
                <section className="lg:col-span-5 lg:sticky lg:top-6 bg-amber-50/70 border border-amber-200 rounded-2xl p-5 sm:p-6">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2.5">
                    {currentQuestion.phan === 'Biển báo và thông báo ngắn'
                      ? 'Thông báo / Biển báo'
                      : 'Bài đọc'}
                  </div>
                  <div
                    className="text-base sm:text-[17px] leading-relaxed text-slate-800 quiz-prose"
                    style={{ fontFamily: 'var(--font-reading)' }}
                    dangerouslySetInnerHTML={{ __html: currentQuestion.doan }}
                  />
                </section>
              )}

              {/* Question Card */}
              <section
                className={
                  currentQuestion.doan
                    ? 'lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7'
                    : 'bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-8'
                }
              >
                {/* Unboxed metadata kicker */}
                <div className="flex items-center justify-between gap-3 text-sm font-semibold text-sky-700 mb-3">
                  <span>{currentQuestion.phan}</span>
                  <span className="text-slate-400 font-medium tabular-nums">
                    {currentIndex + 1} / 60
                  </span>
                </div>

                {/* Question text */}
                <div
                  className="text-lg sm:text-xl leading-relaxed font-semibold text-slate-900 mb-6 quiz-prose"
                  style={{ fontFamily: 'var(--font-reading)' }}
                  dangerouslySetInnerHTML={{ __html: currentQuestion.hoi }}
                />

                {/* 4 Options (no A/B/C/D) */}
                <div className="space-y-3" role="radiogroup" aria-label="Các lựa chọn trả lời">
                  {currentQuestion.shuffledOptions.map((optionText, optIdx) => {
                    const isSelected = currentSelectedOption === optionText;
                    return (
                      <button
                        key={`${currentQuestion.cau}-${optIdx}`}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectOption(optionText)}
                        className={`w-full min-h-[56px] px-4 py-3.5 rounded-xl border-2 text-left flex items-center gap-3.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-600/20 ${
                          isSelected
                            ? 'border-sky-600 bg-sky-50 text-slate-950 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'border-sky-600 bg-sky-600'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </span>
                        <span
                          className="text-base sm:text-lg leading-snug font-medium quiz-prose"
                          dangerouslySetInnerHTML={{ __html: optionText }}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Desktop navigation buttons inside card */}
                <div className="hidden sm:flex items-center justify-between gap-4 mt-8 pt-6 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-base hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Câu trước</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextOrSubmit}
                    disabled={!currentSelectedOption}
                    className={`min-h-[48px] px-6 py-2.5 rounded-xl font-bold text-base text-white transition-all flex items-center gap-2 whitespace-nowrap shrink-0 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed ${
                      isLastQuestion
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-sky-600 hover:bg-sky-700'
                    }`}
                  >
                    <span>{isLastQuestion ? 'Nộp bài' : 'Câu tiếp theo'}</span>
                    {isLastQuestion ? (
                      <Send className="w-4 h-4" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </section>
            </div>

            {/* Mobile thumb-zone sticky navigation bar (<= 10% viewport height) */}
            <div className="sm:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-base disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Câu trước</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextOrSubmit}
                  disabled={!currentSelectedOption}
                  className={`flex-1 min-h-[46px] px-4 py-2 rounded-xl font-bold text-base text-white transition-colors flex items-center justify-center gap-2 whitespace-nowrap disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed ${
                    isLastQuestion
                      ? 'bg-emerald-600 active:bg-emerald-700'
                      : 'bg-sky-600 active:bg-sky-700'
                  }`}
                >
                  <span>{isLastQuestion ? 'Nộp bài' : 'Câu tiếp theo'}</span>
                  {isLastQuestion ? (
                    <Send className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 3: RESULT */}
        {screen === 'result' && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Score Hero Card */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center">
              <p className="text-sm font-semibold text-sky-700 mb-1">
                Kết quả bài làm · {effectiveName}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight tabular-nums mt-1">
                Em đúng {evaluation.correctCount} / 60 câu
              </h2>
              <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
                {getEncouragement(evaluation.correctCount)}
              </p>

              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={restartSameStudent}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-base transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Làm lại từ đầu</span>
                </button>
                <button
                  type="button"
                  onClick={chooseAnotherName}
                  className="min-h-[48px] px-6 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-base transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Chọn tên khác</span>
                </button>
              </div>
            </section>

            {/* Compact Green Checkmarks for Correct Questions */}
            {evaluation.correctIndices.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-3.5 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span className="tabular-nums">
                    Các câu làm đúng ({evaluation.correctIndices.length} câu)
                  </span>
                </h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-2">
                  {evaluation.correctIndices.map((num) => (
                    <div
                      key={num}
                      className="flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold tabular-nums"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{num}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Wrong Questions Detailed Review */}
            {evaluation.wrongItems.length > 0 && (
              <section className="space-y-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 px-1 tabular-nums">
                  Xem lại các câu chưa đúng ({evaluation.wrongItems.length} câu)
                </h3>

                {evaluation.wrongItems.map(
                  ({ displayOrder, question, chosen, correct }) => {
                    const isLongPassage =
                      question.phan === 'Bài đọc dài' && Boolean(question.doan);
                    const isExpanded = Boolean(expandedPassages[question.cau]);

                    return (
                      <article
                        key={question.cau}
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-500">
                          <span className="text-sky-700 tabular-nums">
                            Câu {displayOrder} · {question.phan}
                          </span>
                        </div>

                        {question.doan && !isLongPassage && (
                          <div
                            className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 text-sm sm:text-base text-slate-800 leading-relaxed quiz-prose"
                            dangerouslySetInnerHTML={{ __html: question.doan }}
                          />
                        )}

                        {isLongPassage && question.doan && (
                          <div>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPassages((prev) => ({
                                  ...prev,
                                  [question.cau]: !prev[question.cau],
                                }))
                              }
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 py-1"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="w-4 h-4" />
                                  <span>Ẩn bài đọc</span>
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-4 h-4" />
                                  <span>Xem lại bài đọc</span>
                                </>
                              )}
                            </button>
                            {isExpanded && (
                              <div
                                className="mt-2 rounded-xl bg-amber-50/70 border border-amber-200 p-4 text-sm sm:text-base text-slate-800 leading-relaxed quiz-prose"
                                dangerouslySetInnerHTML={{ __html: question.doan }}
                              />
                            )}
                          </div>
                        )}

                        <div
                          className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed quiz-prose"
                          dangerouslySetInnerHTML={{ __html: question.hoi }}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 mb-1">
                              <XCircle className="w-4 h-4 shrink-0" />
                              <span>Em chọn</span>
                            </div>
                            <div
                              className="text-base font-medium text-rose-950 quiz-prose"
                              dangerouslySetInnerHTML={{ __html: chosen }}
                            />
                          </div>

                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-1">
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>Đáp án đúng</span>
                            </div>
                            <div
                              className="text-base font-semibold text-emerald-950 quiz-prose"
                              dangerouslySetInnerHTML={{ __html: correct }}
                            />
                          </div>
                        </div>

                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm sm:text-base text-slate-700 leading-relaxed">
                          <span className="font-bold text-slate-900">Giải thích: </span>
                          <span>{question.giaiThich}</span>
                        </div>
                      </article>
                    );
                  }
                )}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
