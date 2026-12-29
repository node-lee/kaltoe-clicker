/* ==========================================================================
   월요일 생존 클리커: 퇴근까지 (Monday Survival Clicker) — game.js
   외부 네트워크·이미지·오디오 파일 없이 100% 동작 (Web Audio 합성)
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- helpers */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Math.floor(n).toLocaleString('en-US');
  const fmtTime = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };
  const fmtCps = (n) => (n >= 100 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n * 10) / 10));

  /* ---------------------------------------------------------------- 업그레이드 정의 */
  const FINAL_ID = 'leave';
  const CHAOS_TOTAL = 16;
  const BASE_UPGRADES = [
    { id: 'card', icon: '💳', bg: '#eef2ff', cost: 10, cps: 1,
      name: { ko: '튕기는 법인카드', en: 'Bouncing Corporate Card' },
      desc: { ko: '튕길 때마다 +1 · 코너는 10배!', en: 'Bounces for +1, corners ×10!' } },
    { id: 'title', icon: '📑', bg: '#f1f5f9', cost: 15, cps: 0.8,
      name: { ko: '탭 제목 바꾸기', en: 'Change the Tab Title' },
      desc: { ko: '제목 없음 → 월요일 생존 클리커', en: 'Untitled → Monday Survival Clicker' } },
    { id: 'popup', icon: '🎯', bg: '#fff1f0', cost: 25, cps: 1.1,
      name: { ko: '클릭 팝업 & 크리티컬', en: 'Click Popups & Crits' },
      desc: { ko: '15% 확률로 월요병 터짐 ×7!', en: '15% chance of Monday Meltdown ×7!' } },
    { id: 'cps', icon: '⏱️', bg: '#ecfdf5', cost: 40, cps: 1.5,
      name: { ko: '초당 멍 표시', en: 'Zoned-Out-per-Second' },
      desc: { ko: '초당 멍 수치를 보여줘요', en: 'Show your daze per second' } },
    { id: 'coffee', icon: '☕', bg: '#f5ebe0', cost: 65, cps: 2,
      name: { ko: '아이스 아메리카노 수혈', en: 'Iced Americano IV' },
      desc: { ko: '버튼 커짐 · 클릭 ×2 · 진동', en: 'Bigger button, click ×2, buzz' } },
    { id: 'news', icon: '📰', bg: '#fee2e2', cost: 100, cps: 3,
      name: { ko: '뉴스 속보 티커', en: 'Breaking News Ticker' },
      desc: { ko: '웃긴 속보가 계속 흘러요', en: 'Satirical headlines keep scrolling' } },
    { id: 'kakao', icon: '💬', bg: '#fef9c3', cost: 155, cps: 4.5,
      name: { ko: '카톡 단톡방 폭주', en: 'KakaoTalk Chat Flood' },
      desc: { ko: "팀장님 '잠깐만요' 폭주", en: "Boss keeps saying 'one sec'" } },
    { id: 'carrot', icon: '🥕', bg: '#ffedd5', cost: 240, cps: 7,
      name: { ko: '당근 알림', en: 'Karrot Notifications' },
      desc: { ko: '동네 이웃 알림이 쏟아져요', en: 'Neighbors keep pinging you' } },
    { id: 'roulette', icon: '🍚', bg: '#fce7f3', cost: 370, cps: 10,
      name: { ko: '점심 메뉴 룰렛', en: 'Lunch Menu Roulette' },
      desc: { ko: '제육? 국밥? 계속 돌아감', en: 'Spins every lunch option' } },
    { id: 'lofi', icon: '🎧', bg: '#e0e7ff', cost: 570, cps: 16,
      name: { ko: '로파이 노동요', en: 'Lo-fi Work Beats' },
      desc: { ko: '빗소리 + 로파이 비트', en: 'Rain + lo-fi beats' } },
    { id: 'stock', icon: '📈', bg: '#dbeafe', cost: 880, cps: 24,
      name: { ko: 'K-주식·코인 차트', en: 'K-Stock & Coin Chart' },
      desc: { ko: '차트 보고 매수·매도 도박!', en: 'Buy & sell for a dopamine gamble' } },
    { id: 'security', icon: '🛡️', bg: '#e5e7eb', cost: 1350, cps: 38,
      name: { ko: '보안 프로그램 팝업', en: 'Security Popups' },
      desc: { ko: '동의하시겠습니까? 로봇 퀴즈', en: 'Cookie consent & robot quiz' } },
    { id: 'meditate', icon: '🧘', bg: '#e0f2fe', cost: 2100, cps: 56,
      name: { ko: '명상 2배속', en: '2× Meditation' },
      desc: { ko: '숨을 깊게… 빠르게… ×2', en: 'Breathe deep… faster… click ×2' } },
    { id: 'shredder', icon: '📄', bg: '#f3f4f6', cost: 3200, cps: 84,
      name: { ko: '문서 파쇄기', en: 'Paper Shredder' },
      desc: { ko: '보고서 갈아서 대량 획득', en: 'Shreds reports for big bursts' } },
    { id: 'lucky', icon: '🎁', bg: '#fef3c7', cost: 4900, cps: 130,
      name: { ko: '성과급 럭키박스', en: 'Bonus Lucky Box' },
      desc: { ko: '떠다니는 박스 누르면 대박', en: 'Tap the floating box for a jackpot' } },
    { id: 'overtime', icon: '🚨', bg: '#fee2e2', cost: 7500, cps: 420,
      name: { ko: '야근 경보', en: 'Overtime Alert' },
      desc: { ko: '퇴근이 다가온다… 화면 번쩍', en: 'Clock-out nears. Screen glows…' } },
    { id: FINAL_ID, icon: '🏃', bg: '#dcfce7', cost: 25000, cps: 0, final: true,
      name: { ko: '칼퇴 버튼 (18:00)', en: 'Clock-Out Button (18:00)' },
      desc: { ko: '눌러서 정시 퇴근하기!', en: 'Tap to leave right on time!' } }
  ];

  /* ---------------------------------------------------------------- 공통 문구 사전 */
  const STR = {
    tabUntitled: { ko: '칼퇴 클리커: 월화수목금토', en: 'Clock-Out Clicker: Mon–Sat' },
    tabChange: { ko: '탭 제목 변경! {title}', en: 'Tab title changed! {title}' },
    notEnough: { ko: '멍이 부족해요!', en: 'Not enough daze!' },
    dopamine: { ko: '멍', en: 'DAZE' },
    cpsText: { ko: '초당 +{n}', en: '+{n}/s' },
    dockTitle: { ko: '업그레이드', en: 'Upgrades' },
    dockCount: { ko: '혼돈 {n} / {t}', en: 'Chaos {n} / {t}' },
    upFab: { ko: '강화', en: 'Shop' },
    upFabAria: { ko: '강화 열기', en: 'Open upgrades' },
    upFabAriaN: { ko: '강화 열기 · 구매 가능 {n}개', en: 'Open upgrades · {n} available' },
    dockCloseAria: { ko: '강화 창 닫기', en: 'Close upgrades' },
    costUnit: { ko: '멍', en: 'daze' },
    unlocked: { ko: '새 혼돈: {name}', en: 'New chaos: {name}' },
    corner10: { ko: '10배! +10', en: '×10! +10' },
    newsBadge: { ko: '속보', en: 'BREAKING' },
    roulettePop: { ko: '룰렛! +{n}', en: 'Roulette! +{n}' },
    breaths: { ko: '호흡 {n}회', en: 'Breaths {n}' },
    endingTitleLabel: { ko: '오늘의 칭호', en: "TODAY'S TITLE" },
    statTime: { ko: '걸린 시간', en: 'TIME' },
    statClicks: { ko: '멍 때린 총 횟수', en: 'TOTAL DAZES' },
    statChaos: { ko: '수집한 자극', en: 'STIM COLLECTED' },
    statClicksVal: { ko: '{n}번', en: '{n}' },
    statChaosVal: { ko: '{n}개', en: '{n}' },
    best: { ko: '최고 기록 {t}', en: 'Best {t}' },
    newBest: { ko: '🏆 신기록!', en: '🏆 New best!' },
    share: { ko: '기록 공유하기', en: 'Share my record' },
    restart: { ko: '다시하기', en: 'Play again' },
    home: { ko: '월요일로 돌아가기', en: 'Back to Monday' },
    copied: { ko: '기록이 복사됐어요! 친구에게 자랑해 보세요 🏃', en: 'Copied! Go brag to a friend 🏃' },
    shareDone: { ko: '공유 완료!', en: 'Shared!' },
    shareFail: { ko: '복사에 실패했어요. 기록을 직접 적어 주세요.', en: 'Copy failed. Please note it down.' },
    muteAria: { ko: '소리 끄기', en: 'Mute sound' },
    unmuteAria: { ko: '소리 켜기', en: 'Unmute sound' },
    hapticsOnAria: { ko: '진동 끄기', en: 'Turn vibration off' },
    hapticsOffAria: { ko: '진동 켜기', en: 'Turn vibration on' },
    hapticsTitle: { ko: '진동', en: 'Vibration' },
    hapticsOnToast: { ko: '진동 켜짐 📳', en: 'Vibration on 📳' },
    hapticsOffToast: { ko: '진동 꺼짐', en: 'Vibration off' },
    hapticsUnsupported: { ko: '이 기기에서는 진동을 지원하지 않아요', en: 'Vibration is not supported on this device' },
    dayBadgeAria: { ko: '요일 선택 열기', en: 'Open day select' },
    overlayTitle: { ko: '요일 선택', en: 'Choose a day' },
    overlaySub: { ko: '클리어한 요일로 바로 출근할 수 있어요', en: 'Jump straight to any day you have cleared' },
    overlayClose: { ko: '닫기', en: 'Close' },
    overlayLegend: { ko: '🔒 잠김 · ✅ 클리어 · ⭐ 빠른 클리어', en: '🔒 Locked · ✅ Cleared · ⭐ Fast clear' },
    overlayLocked: { ko: '앞 요일 클리어 후', en: 'Clear prior day' },
    overlayNow: { ko: '지금', en: 'NOW' },
    overlayBest: { ko: '최고 {t}', en: 'Best {t}' },
    overlayClear: { ko: '아직 클리어 전', en: 'Not cleared yet' },
    overlayStageN: { ko: '{n}탄', en: 'Day {n}' },
    nextPrefix: { ko: '{day} 출근하기 →', en: 'Go to {day} →' },
    hiddenBossName: { ko: '히든 보스 ???', en: 'Hidden Boss ???' }
  };

  /* ---------------------------------------------------------------- 6개 스테이지 (월~금 + 히든 보스 토) */
  const STAGES = [
    /* ======================= 1탄 · 월요일 ======================= */
    {
      id: 1, key: 'mon', letter: 'M', glyph: { ko: '월', en: 'MON' }, dayName: { ko: '월요일', en: 'Monday' },
      short: { ko: '칼퇴하기', en: 'Clock Out' },
      range: '09:00 → 18:00',
      startMin: 9 * 60, endMin: 18 * 60, clockTotalSec: 168, withSeconds: false,
      startText: '09:00', endText: '18:00',
      goal: 25000, accent: '#ff5a1f', accentSoft: '#fff1e8', themeColor: '#fbfbf8',
      endingTheme: 'sunset',
      clockWarn: { ko: '야근 경보', en: 'OT ALERT' },
      clockDayEnd: { ko: '퇴근', en: 'OUT' },
      work: { ko: '일하기', en: 'Work' }, workSub: { ko: 'click', en: 'click' },
      leave: { ko: '칼퇴하기', en: 'Clock Out' }, leaveSub: { ko: '18:00 · go home', en: '18:00 · go home' },
      critPop: { ko: '월요병 터짐! ×7', en: 'Monday Meltdown! ×7' },
      cup2: { ko: '커피 2잔째… 손이 벌써 떨린다', en: 'Second cup… hands already shaking' },
      cup3: { ko: '커피 3잔째! 혈관에 원두 흐름 ☕', en: 'Third cup! Espresso runs in your veins ☕' },
      tabTitle: { ko: '칼퇴 클리커: 월화수목금토', en: 'Clock-Out Clicker: Mon–Sat' },
      tabEnding: { ko: '칼퇴 완료! · 칼퇴 클리커: 월화수목금토', en: 'Clocked Out! · Clock-Out Clicker' },
      endingFoot: { ko: '칼퇴 클리커: 월화수목금토', en: 'Clock-Out Clicker: Mon–Sat' },
      shareTitle: { ko: '칼퇴 클리커: 월화수목금토', en: 'Clock-Out Clicker: Mon–Sat' },
      shareLead: { ko: '🏃 칼퇴 클리커(월) — {time} 만에 칼퇴 성공!', en: '🏃 Clock-Out Clicker (Mon) — clocked out in {time}!' },
      leaveReady: { ko: '18:00 칼퇴 타임! 초록 버튼을 눌러 퇴근하세요', en: '18:00 — Clock-out time! Tap the green button' },
      cardName: { ko: '법인카드', en: 'CORP CARD' }, cardBrand: 'MONDAY CORP.',
      finalName: { ko: '칼퇴 버튼 (18:00)', en: 'Clock-Out Button (18:00)' },
      finalDesc: { ko: '눌러서 정시 퇴근하기!', en: 'Tap to leave right on time!' },
      news: {
        ko: [
          '속보: 내일도 화요일… 전문가 "흐름상 수요일은 없다"',
          '연구원: 커피 3잔째부터 혈관에 원두 흐름',
          '속보: 옆자리 동기 이미 퇴근… 사무실 충격',
          '기상청: 오늘 퇴근길 전국적 칼퇴 바람 예상',
          '속보: "잠깐만요" 한마디에 회의 2시간 연장',
          '카톡 미확인 99개 돌파… 스마트폰 발열 주의',
          '전문가: 월요일은 주말과 화요일 사이에 있다',
          '속보: 점심 메뉴 30분째 미확정… 배고픔 경보',
          "인기 검색어 1위 '칼퇴' · 2위 '칼퇴하는 법'",
          '속보: 오늘 오후 6시 전국 직장인 동시 이탈 예정'
        ],
        en: [
          'BREAKING: Tomorrow is Tuesday too… "Wednesday is a rumor"',
          'Study: Third coffee turns your blood into espresso',
          'BREAKING: Coworker already left — office in shock',
          'Weather: Nationwide clock-out breeze forecast for 6 PM',
          '"Just one sec" extends meeting by two hours',
          'Unread KakaoTalk messages pass 99',
          'Expert: Monday sits between Sunday and Tuesday',
          'Lunch still undecided after 30 minutes — hunger alert',
          'Top search: "clock out" · #2: "how to clock out"',
          'BREAKING: Every worker to vanish at 18:00 sharp'
        ]
      },
      chatTitle: { ko: '법인카드팀 단톡방', en: 'Card Team Group Chat' },
      chat: {
        ko: [
          { n: '팀장님', t: '잠깐만요', c: '#b45309', i: '팀' },
          { n: '동기', t: '오늘 점심 뭐?', c: '#0f766e', i: '동' },
          { n: '엄마', t: '밥 먹었니', c: '#be185d', i: '엄' },
          { n: '팀장님', t: '이거 오늘까지죠?', c: '#b45309', i: '팀' },
          { n: '후배', t: '선배 이거 어떻게 해요?', c: '#1d4ed8', i: '후' },
          { n: '총무', t: '법인카드 영수증 언제 내세요?', c: '#6d28d9', i: '총' },
          { n: '엄마', t: '오늘은 일찍 끝나?', c: '#be185d', i: '엄' },
          { n: '동기', t: '회의실 예약됐어요?', c: '#0f766e', i: '동' },
          { n: '팀장님', t: '잠깐만요', c: '#b45309', i: '팀' },
          { n: '동기', t: '커피 뽑아드릴까요?', c: '#0f766e', i: '동' },
          { n: '엄마', t: '주말에 밥 먹으러 와', c: '#be185d', i: '엄' },
          { n: '후배', t: 'ㅋㅋㅋㅋ 확인했습니다', c: '#1d4ed8', i: '후' },
          { n: '팀장님', t: '5분만 회의해요', c: '#b45309', i: '팀' },
          { n: '동기', t: '칼퇴… 가능해요?', c: '#0f766e', i: '동' }
        ],
        en: [
          { n: 'Boss', t: 'One sec', c: '#b45309', i: 'B' },
          { n: 'Coworker', t: 'Lunch?', c: '#0f766e', i: 'C' },
          { n: 'Mom', t: 'Did you eat?', c: '#be185d', i: 'M' },
          { n: 'Boss', t: 'This is due today, right?', c: '#b45309', i: 'B' },
          { n: 'Intern', t: 'How do I do this?', c: '#1d4ed8', i: 'I' },
          { n: 'Admin', t: "Where's the card receipt?", c: '#6d28d9', i: 'A' },
          { n: 'Mom', t: 'Home early today?', c: '#be185d', i: 'M' },
          { n: 'Coworker', t: 'Booked the meeting room?', c: '#0f766e', i: 'C' },
          { n: 'Boss', t: 'One sec', c: '#b45309', i: 'B' },
          { n: 'Coworker', t: 'Coffee refill?', c: '#0f766e', i: 'C' },
          { n: 'Mom', t: 'Come for dinner this weekend', c: '#be185d', i: 'M' },
          { n: 'Intern', t: 'lol confirmed', c: '#1d4ed8', i: 'I' },
          { n: 'Boss', t: 'Quick 5-min meeting', c: '#b45309', i: 'B' },
          { n: 'Coworker', t: 'Can you… clock out?', c: '#0f766e', i: 'C' }
        ]
      },
      toast: {
        icon: '🥕', title: { ko: '당근!', en: 'Karrot!' },
        msgs: {
          ko: ['옆 동네 나눔이 올라왔어요', '이웃이 내 물건을 찜했어요', '동네 소식 3건이 도착했어요', '당신 근처 새 채팅이 와요', '안 쓰는 물건, 오늘 팔아보세요'],
          en: ['A neighbor liked your listing', 'New giveaway 500m away', '3 new neighborhood posts', "Someone's messaging about your item", "Sell what you don't use today"]
        },
        pop: { ko: '당근! +{n}', en: 'Karrot! +{n}' }
      },
      roulette: {
        hub: '🍚',
        aria: { ko: '점심 메뉴 룰렛 (눌러서 돌리기)', en: 'Lunch menu roulette (tap to spin)' },
        result: { ko: '오늘 점심: {m}!', en: "Today's lunch: {m}!" },
        items: {
          ko: [
            { short: '제육', full: '제육볶음', color: '#ffd166' }, { short: '국밥', full: '국밥', color: '#f4978e' },
            { short: '돈까스', full: '돈까스', color: '#a0c4ff' }, { short: '마라탕', full: '마라탕', color: '#bdb2ff' },
            { short: '김찌', full: '김치찌개', color: '#caffbf' }, { short: '샐러드', full: '샐러드', color: '#fdffb6' }
          ],
          en: [
            { short: 'Pork', full: 'Spicy pork', color: '#ffd166' }, { short: 'Gukbap', full: 'Gukbap', color: '#f4978e' },
            { short: 'Cutlet', full: 'Pork cutlet', color: '#a0c4ff' }, { short: 'Malatang', full: 'Malatang', color: '#bdb2ff' },
            { short: 'Kimchi', full: 'Kimchi stew', color: '#caffbf' }, { short: 'Salad', full: 'Salad', color: '#fdffb6' }
          ]
        }
      },
      stock: {
        name: { ko: '월요전자', en: 'MON Electronics' }, unit: { ko: '원', en: 'KRW' },
        start: 73400, min: 800, buy: { ko: '매수', en: 'Buy' }, sell: { ko: '매도', en: 'Sell' },
        good: { ko: ['떡상! +{n}', '익절! +{n}', '존버 성공! +{n}', '고점 매도! +{n}'], en: ['Moonshot! +{n}', 'Sold high! +{n}', 'Diamond hands! +{n}', 'Top tick! +{n}'] },
        bad: { ko: ['손절… +{n}', '물타기 +{n}', '반등 실패… +{n}'], en: ['Cut losses… +{n}', 'Averaging down +{n}', 'No rebound… +{n}'] }
      },
      shred: {
        docs: { ko: ['주간보고.docx', '최종보고.docx', '회의록.docx', '진짜최종.hwp'], en: ['Weekly.docx', 'Monthly.docx', 'Final_v7.hwp', 'Minutes.docx'] },
        count: { ko: '오늘 {n}장 파쇄', en: '{n} shredded today' }, pop: { ko: '드르륵! +{n}', en: 'RRRRIP! +{n}' }
      },
      lofi: { ko: 'Lo-fi 노동요', en: 'Lo-fi beats' },
      lucky: { tag: { ko: '성과급', en: 'BONUS' }, aria: { ko: '성과급 럭키박스 열기', en: 'Open bonus lucky box' },
        texts: { ko: ['성과급 떴다! +{n}', '로또 3등! +{n}', '연말 보너스! +{n}'], en: ['Bonus unlocked! +{n}', 'Lotto 3rd prize! +{n}', 'Surprise bonus! +{n}'] } },
      endings: {
        badge: { ko: '18:00 · 정시 퇴근', en: '18:00 · Sharp clock-out' },
        h1: { ko: '칼퇴 성공!', en: 'Clocked Out!' },
        sub: { ko: '오늘도 월요일을 이겨냈습니다', en: 'You survived Monday. Again.' },
        titles: [
          { ko: '칼퇴 요정', en: 'Clock-Out Fairy', dko: '18:00:00에 이미 회사 밖', den: 'Out the door before the second hand' },
          { ko: '월요병 생존자', en: 'Monday Survivor', dko: '월요일을 이겨낸 진정한 승리자', den: 'Beat Monday and lived to tell' },
          { ko: '멍때림 마스터', en: 'Master of Zoning Out', dko: '아무 생각 없이 퇴근에 성공한 자', den: 'You zoned out straight to freedom' }
        ]
      },
      up: {},
      kakaoEvery: [1500, 2900], toastEvery: [3400, 5500], security: null
    },

    /* ======================= 2탄 · 화요일 (야근 폭격 & 회의만 4시간) ======================= */
    {
      id: 2, key: 'tue', letter: 'T', glyph: { ko: '화', en: 'TUE' }, dayName: { ko: '화요일', en: 'Tuesday' },
      short: { ko: '야근 폭격', en: 'OT Barrage' },
      range: '09:00 → 20:00',
      startMin: 9 * 60, endMin: 20 * 60, clockTotalSec: 185, withSeconds: false,
      startText: '09:00', endText: '20:00',
      goal: 40000, accent: '#3b5bdb', accentSoft: '#eef1ff', themeColor: '#f6f7fc',
      endingTheme: 'night',
      clockWarn: { ko: '야근 경보', en: 'OT ALERT' },
      clockDayEnd: { ko: '야근', en: 'OT' },
      work: { ko: '일하기', en: 'Work' }, workSub: { ko: 'click', en: 'click' },
      leave: { ko: '퇴근하기', en: 'Wrap Up' }, leaveSub: { ko: '20:00 · 드디어', en: '20:00 · finally' },
      critPop: { ko: '화요일 멘붕! ×7', en: 'Tuesday Meltdown! ×7' },
      cup2: { ko: '커피 2잔째… 회의가 2교시다', en: 'Second cup… meeting hour two' },
      cup3: { ko: '커피 3잔째! 야근 확정 각 ☕', en: 'Third cup! Overtime locked in ☕' },
      tabTitle: { ko: '화요일 생존 클리커', en: 'Tuesday Survival Clicker' },
      tabEnding: { ko: '야근 탈출! · 화요일 생존 클리커', en: 'Overtime Escaped! · Tuesday Survival Clicker' },
      endingFoot: { ko: '화요일 생존 클리커: 야근까지', en: 'Tuesday Survival Clicker: Until 20:00' },
      shareTitle: { ko: '화요일 생존 클리커: 야근까지', en: 'Tuesday Survival Clicker' },
      shareLead: { ko: '🏃 화요일 생존 클리커 — {time} 만에 야근 탈출!', en: '🏃 Tuesday Survival Clicker — escaped overtime in {time}!' },
      leaveReady: { ko: '20:00 야근 종료! 초록 버튼을 눌러 퇴근하세요', en: '20:00 — Overtime over! Tap the green button' },
      cardName: { ko: '법인카드', en: 'CORP CARD' }, cardBrand: 'TUESDAY CORP.',
      finalName: { ko: '퇴근 버튼 (20:00)', en: 'Clock-Out Button (20:00)' },
      finalDesc: { ko: '눌러서 야근 끝내기!', en: 'Tap to end overtime!' },
      news: {
        ko: [
          '속보: 오전 회의 결론 → 오후에 다시 회의',
          '속보: "5분만요" 회의가 4시간째 진행 중',
          '연구원: 회의 자료 만드는 회의가 신설됐다',
          '속보: 화요일 저녁 8시 전국 사무실 불 켜짐',
          '기상청: 오늘 밤 퇴근길 야근 바람 강하게 분다',
          '속보: 회의 중 점심 메뉴 결정… 식어서 도착',
          '"이건 정리만 해서 다시 회의하죠" 4회 반복',
          "인기 검색어 1위 '20시 퇴근' · 2위 '회의 줄이는 법'",
          '속보: 팀장님 "오늘은 일찍 끝내요" 이후 3시간 경과',
          "카톡 미확인 140개… '긴급 회의' 3건 대기"
        ],
        en: [
          'BREAKING: Morning meeting conclusion → another meeting in the afternoon',
          'BREAKING: "Just five minutes" — meeting now in hour four',
          'Study: New meeting created to prepare meeting slides',
          'BREAKING: Office lights stay on past 8 PM nationwide',
          "Weather: Strong overtime winds on tonight's commute",
          'Lunch decided mid-meeting… arrives cold',
          '"Let\'s just recap and meet again" repeated 4 times',
          'Top search: "leave at 8" · #2: "fewer meetings"',
          'BREAKING: Three hours since boss said "we\'ll wrap up early"',
          'Unread KakaoTalk at 140… 3 "urgent meetings" waiting'
        ]
      },
      chatTitle: { ko: '회의실 단톡방', en: 'Meeting Room Chat' },
      chat: {
        ko: [
          { n: '팀장님', t: '잠깐만요', c: '#b45309', i: '팀' },
          { n: '팀장님', t: '회의 하나만 더', c: '#b45309', i: '팀' },
          { n: '동기', t: '오늘 몇 시에 끝나요?', c: '#0f766e', i: '동' },
          { n: '팀장님', t: '이거 오늘까지죠?', c: '#b45309', i: '팀' },
          { n: '후배', t: '회의실 예약됐어요', c: '#1d4ed8', i: '후' },
          { n: '총무', t: '회의록 언제 올리세요?', c: '#6d28d9', i: '총' },
          { n: '동기', t: '저녁 뭐 먹어요?', c: '#0f766e', i: '동' },
          { n: '팀장님', t: '5분만 회의해요', c: '#b45309', i: '팀' },
          { n: '엄마', t: '오늘 몇 시에 와', c: '#be185d', i: '엄' },
          { n: '팀장님', t: '야근 다들 가능하죠?', c: '#b45309', i: '팀' },
          { n: '후배', t: '이거 회의 안건인가요?', c: '#1d4ed8', i: '후' },
          { n: '동기', t: '커피 한 잔 더 뽑아드릴까요?', c: '#0f766e', i: '동' }
        ],
        en: [
          { n: 'Boss', t: 'One sec', c: '#b45309', i: 'B' },
          { n: 'Boss', t: 'Just one more meeting', c: '#b45309', i: 'B' },
          { n: 'Coworker', t: 'What time do we finish today?', c: '#0f766e', i: 'C' },
          { n: 'Boss', t: 'This is due today, right?', c: '#b45309', i: 'B' },
          { n: 'Intern', t: "Meeting room's booked", c: '#1d4ed8', i: 'I' },
          { n: 'Admin', t: 'When are you posting the minutes?', c: '#6d28d9', i: 'A' },
          { n: 'Coworker', t: "What's for dinner?", c: '#0f766e', i: 'C' },
          { n: 'Boss', t: 'Quick 5-min meeting', c: '#b45309', i: 'B' },
          { n: 'Mom', t: 'What time are you home tonight?', c: '#be185d', i: 'M' },
          { n: 'Boss', t: "Everyone's okay with overtime, right?", c: '#b45309', i: 'B' },
          { n: 'Intern', t: 'Is this on the agenda?', c: '#1d4ed8', i: 'I' },
          { n: 'Coworker', t: 'Another coffee refill?', c: '#0f766e', i: 'C' }
        ]
      },
      toast: {
        icon: '🍱', title: { ko: '야근 배달', en: 'OT Delivery' },
        msgs: {
          ko: ['저녁 배달이 도착했어요', '치킨 할인 알림이 왔어요', '배달 기사님이 곧 도착해요', '동료가 저녁을 시켰어요', '편의점 도시락 세일 중'],
          en: ['Dinner delivery has arrived', 'Chicken discount alert', 'Courier is arriving soon', 'A teammate ordered dinner', 'Convenience store lunchbox sale']
        },
        pop: { ko: '배달! +{n}', en: 'Delivery! +{n}' }
      },
      roulette: {
        hub: '🍜',
        aria: { ko: '야근 메뉴 룰렛 (눌러서 돌리기)', en: 'Overtime menu roulette (tap to spin)' },
        result: { ko: '오늘 야근 메뉴: {m}!', en: 'Tonight\'s overtime menu: {m}!' },
        items: {
          ko: [
            { short: '컵라면', full: '컵라면', color: '#ffd166' }, { short: '김밥', full: '김밥', color: '#f4978e' },
            { short: '치킨', full: '치킨', color: '#a0c4ff' }, { short: '편의점', full: '편의점 도시락', color: '#bdb2ff' },
            { short: '족발', full: '족발', color: '#caffbf' }, { short: '라면', full: '라면', color: '#fdffb6' }
          ],
          en: [
            { short: 'Noodle', full: 'Cup ramen', color: '#ffd166' }, { short: 'Kimbap', full: 'Kimbap', color: '#f4978e' },
            { short: 'Chicken', full: 'Fried chicken', color: '#a0c4ff' }, { short: 'Mart box', full: 'Convenience lunchbox', color: '#bdb2ff' },
            { short: 'Jokbal', full: 'Jokbal', color: '#caffbf' }, { short: 'Ramen', full: 'Ramen', color: '#fdffb6' }
          ]
        }
      },
      stock: {
        name: { ko: '화요전자', en: 'TUE Electronics' }, unit: { ko: '원', en: 'KRW' },
        start: 73400, min: 800, buy: { ko: '매수', en: 'Buy' }, sell: { ko: '매도', en: 'Sell' },
        good: { ko: ['야근수당! +{n}', '떡상! +{n}', '익절! +{n}', '고점 매도! +{n}'], en: ['OT pay! +{n}', 'Moonshot! +{n}', 'Sold high! +{n}', 'Top tick! +{n}'] },
        bad: { ko: ['손절… +{n}', '물타기 +{n}', '반등 실패… +{n}'], en: ['Cut losses… +{n}', 'Averaging down +{n}', 'No rebound… +{n}'] }
      },
      shred: {
        docs: { ko: ['회의록_오전.docx', '회의록_오후.docx', '회의록_긴급.hwp', '회의록_최종_v9.pptx'], en: ['Minutes_AM.docx', 'Minutes_PM.docx', 'Minutes_Urgent.hwp', 'Minutes_Final_v9.pptx'] },
        count: { ko: '오늘 {n}장 파쇄', en: '{n} shredded today' }, pop: { ko: '드르륵! +{n}', en: 'RRRRIP! +{n}' }
      },
      lofi: { ko: 'Lo-fi 노동요', en: 'Lo-fi beats' },
      lucky: { tag: { ko: '야근수당', en: 'OT PAY' }, aria: { ko: '야근수당 럭키박스 열기', en: 'Open overtime pay lucky box' },
        texts: { ko: ['야근수당 떴다! +{n}', '야식 쿠폰! +{n}', '택시비 지원! +{n}'], en: ['Overtime pay! +{n}', 'Late-night snack coupon! +{n}', 'Taxi voucher! +{n}'] } },
      endings: {
        badge: { ko: '20:00 · 야근 종료', en: '20:00 · Overtime over' },
        h1: { ko: '야근 탈출!', en: 'Overtime Escaped!' },
        sub: { ko: '회의 4시간을 뚫고 드디어 퇴근', en: "Four hours of meetings and you're finally free" },
        titles: [
          { ko: '회의실 생존왕', en: 'Meeting Survivor', dko: '회의가 길어질수록 강해진다', den: 'Stronger with every extra meeting' },
          { ko: '야근 전사', en: 'Overtime Warrior', dko: '20시의 도시를 지켜낸 자', den: 'Held the fort until 20:00' },
          { ko: '회의 중 독서가', en: 'Meeting Zombie', dko: '회의는 끝나지 않았다…', den: 'The meeting never ended…' }
        ]
      },
      up: {
        title: { desc: { ko: '제목 없음 → 화요일 생존 클리커', en: 'Untitled → Tuesday Survival Clicker' } },
        popup: { desc: { ko: '15% 확률로 화요일 멘붕 ×7!', en: '15% chance of Tuesday Meltdown ×7!' } },
        news: { name: { ko: '회의 속보 티커', en: 'Meeting News Ticker' }, desc: { ko: '회의가 끝나도 회의가 시작돼요', en: 'When one meeting ends, another begins' } },
        kakao: { name: { ko: '회의 소집 단톡방', en: 'Meeting Summons Chat' }, desc: { ko: '"잠깐만요" 회의 소집 폭주', en: '"One sec" meeting summons flood' } },
        carrot: { name: { ko: '야근 배달 알림', en: 'Overtime Delivery Alerts' }, desc: { ko: '저녁 배달 알림이 쏟아져요', en: 'Dinner delivery pings pour in' } },
        roulette: { name: { ko: '야근 메뉴 룰렛', en: 'Overtime Menu Roulette' }, desc: { ko: '컵라면? 치킨? 계속 돌아감', en: 'Cup ramen? Chicken? It keeps spinning' } },
        stock: { name: { ko: 'K-주식·코인 차트', en: 'K-Stock & Coin Chart' }, desc: { ko: '차트 보고 매수·매도 도박!', en: 'Buy & sell for a dopamine gamble' } },
        shredder: { name: { ko: '회의록 파쇄기', en: 'Meeting Minutes Shredder' }, desc: { ko: '회의록 갈아서 대량 획득', en: 'Shreds minutes for big bursts' } },
        lucky: { name: { ko: '야근수당 럭키박스', en: 'Overtime Pay Lucky Box' }, desc: { ko: '떠다니는 박스 누르면 대박', en: 'Tap the floating box for a jackpot' } },
        overtime: { name: { ko: '야근 경보', en: 'Overtime Alert' }, desc: { ko: '퇴근이 다가온다… 화면 번쩍', en: 'Clock-out nears. Screen glows…' } }
      },
      kakaoEvery: [950, 1700], toastEvery: [3000, 4800], security: null
    },

    /* ======================= 3탄 · 수요일 (반차 사수 작전) ======================= */
    {
      id: 3, key: 'wed', letter: 'W', glyph: { ko: '수', en: 'WED' }, dayName: { ko: '수요일', en: 'Wednesday' },
      short: { ko: '반차 사수', en: 'Save Half-Day' },
      range: '09:00 → 13:00',
      startMin: 9 * 60, endMin: 13 * 60, clockTotalSec: 150, withSeconds: false,
      startText: '09:00', endText: '13:00',
      goal: 32000, accent: '#0ca678', accentSoft: '#e8faf3', themeColor: '#f5fbf8',
      endingTheme: 'noon',
      clockWarn: { ko: '반차 경보', en: 'HALF-DAY ALERT' },
      clockDayEnd: { ko: '반차', en: 'HALF' },
      work: { ko: '일하기', en: 'Work' }, workSub: { ko: 'click', en: 'click' },
      leave: { ko: '반차 사수', en: 'Half-Day' }, leaveSub: { ko: '13:00 · dash', en: '13:00 · dash' },
      critPop: { ko: '반차 날아갈 뻔! ×7', en: 'Half-Day Ruined! ×7' },
      cup2: { ko: '커피 2잔째… 점심 전에 끝내야 한다', en: 'Second cup… must finish before lunch' },
      cup3: { ko: '커피 3잔째! 반차가 걸린 한 잔 ☕', en: 'Third cup! The half-day is on the line ☕' },
      tabTitle: { ko: '수요일 생존 클리커', en: 'Wednesday Survival Clicker' },
      tabEnding: { ko: '반차 성공! · 수요일 생존 클리커', en: 'Half-Day Secured! · Wednesday Survival Clicker' },
      endingFoot: { ko: '수요일 생존 클리커: 반차까지', en: 'Wednesday Survival Clicker: Half-Day' },
      shareTitle: { ko: '수요일 생존 클리커: 반차까지', en: 'Wednesday Survival Clicker' },
      shareLead: { ko: '🏃 수요일 생존 클리커 — {time} 만에 반차 성공!', en: '🏃 Wednesday Survival Clicker — half-day secured in {time}!' },
      leaveReady: { ko: '13:00 반차 타임! 초록 버튼을 눌러 나가세요', en: '13:00 — Half-day time! Tap the green button' },
      cardName: { ko: '법인카드', en: 'CORP CARD' }, cardBrand: 'WEDNESDAY CORP.',
      finalName: { ko: '반차 버튼 (13:00)', en: 'Half-Day Button (13:00)' },
      finalDesc: { ko: '눌러서 반차 지키기!', en: 'Tap to save your half-day!' },
      news: {
        ko: [
          '속보: 오전 결재 서류 14건 한꺼번에 도착',
          '메일함: "급한 건 하나만" 3건 대기 중',
          '속보: 반차 승인은 13시 정각에…',
          '기안자: "점심 전까지만 부탁드려요"',
          '속보: 반차 사수 담당자 회의 소집령 발동',
          '"이것만 하고 가면 되죠?" 7연타 관측',
          "인기 검색어 1위 '반차 사수' · 2위 '반차 이유'",
          '속보: 13시 정각 전국 반차러 동시 퇴근',
          '회의 요청 알림 5분마다 1건씩…',
          '속보: 오후 일정 전부 "오전으로 당김" 요청'
        ],
        en: [
          'BREAKING: 14 approvals land at once this morning',
          'Inbox: "Just one urgent thing" — 3 waiting',
          'BREAKING: Half-day approval expected at 13:00 sharp',
          'Requester: "Just before lunch, please"',
          'BREAKING: Meeting summons issued to half-day holder',
          '"Just this one then you can go" hit 7 times in a row',
          'Top search: "save my half-day" · #2: "excuse for half-day"',
          'BREAKING: Half-day workers flee at 13:00 sharp',
          'New meeting invite every 5 minutes…',
          'BREAKING: All afternoon meetings moved to "this morning"'
        ]
      },
      chatTitle: { ko: '반차 사수 단톡방', en: 'Half-Day Squad Chat' },
      chat: {
        ko: [
          { n: '팀장님', t: '반차인데 이것만 하고 가요', c: '#b45309', i: '팀' },
          { n: '팀장님', t: '이거 오늘까지죠?', c: '#b45309', i: '팀' },
          { n: '총무', t: '결재 하나만 올려주세요', c: '#6d28d9', i: '총' },
          { n: '후배', t: '이거 5분만 봐주세요', c: '#1d4ed8', i: '후' },
          { n: '동기', t: '반차라며…', c: '#0f766e', i: '동' },
          { n: '팀장님', t: '잠깐만요', c: '#b45309', i: '팀' },
          { n: '엄마', t: '오늘은 일찍 끝나?', c: '#be185d', i: '엄' },
          { n: '동기', t: '점심 먹고 가요?', c: '#0f766e', i: '동' },
          { n: '총무', t: '메일 확인 부탁드려요', c: '#6d28d9', i: '총' },
          { n: '팀장님', t: '반차인데 이것만', c: '#b45309', i: '팀' },
          { n: '후배', t: '회의록만 써주세요', c: '#1d4ed8', i: '후' },
          { n: '엄마', t: '오후에 병원 같이 가자', c: '#be185d', i: '엄' }
        ],
        en: [
          { n: 'Boss', t: "I know it's your half-day, just this one", c: '#b45309', i: 'B' },
          { n: 'Boss', t: 'This is due today, right?', c: '#b45309', i: 'B' },
          { n: 'Admin', t: 'Please submit one approval', c: '#6d28d9', i: 'A' },
          { n: 'Intern', t: 'Can you look at this for 5 min?', c: '#1d4ed8', i: 'I' },
          { n: 'Coworker', t: "Isn't today your half-day…?", c: '#0f766e', i: 'C' },
          { n: 'Boss', t: 'One sec', c: '#b45309', i: 'B' },
          { n: 'Mom', t: 'Home early today?', c: '#be185d', i: 'M' },
          { n: 'Coworker', t: 'Lunch before you go?', c: '#0f766e', i: 'C' },
          { n: 'Admin', t: 'Please check your email', c: '#6d28d9', i: 'A' },
          { n: 'Boss', t: 'Just this one, then you can go', c: '#b45309', i: 'B' },
          { n: 'Intern', t: 'Just write the minutes', c: '#1d4ed8', i: 'I' },
          { n: 'Mom', t: "Let's go to the clinic this afternoon", c: '#be185d', i: 'M' }
        ]
      },
      toast: {
        icon: '📨', title: { ko: '메일 알림', en: 'New Mail' },
        msgs: {
          ko: ['새 메일 3건이 도착했어요', '급한 메일이 왔어요', '결재 요청이 도착했어요', '메일함이 87% 찼어요', '참조된 메일이 도착했어요'],
          en: ['3 new emails arrived', 'An urgent email just came in', 'Approval request received', 'Inbox is 87% full', "You were CC'd on an email"]
        },
        pop: { ko: '메일! +{n}', en: 'Mail! +{n}' }
      },
      roulette: {
        hub: '🥪',
        aria: { ko: '반차 점심 룰렛 (눌러서 돌리기)', en: 'Half-day lunch roulette (tap to spin)' },
        result: { ko: '반차 점심: {m}!', en: 'Half-day lunch: {m}!' },
        items: {
          ko: [
            { short: '김밥', full: '김밥', color: '#ffd166' }, { short: '샌드위치', full: '샌드위치', color: '#f4978e' },
            { short: '파스타', full: '파스타', color: '#a0c4ff' }, { short: '초밥', full: '초밥', color: '#bdb2ff' },
            { short: '버거', full: '수제버거', color: '#caffbf' }, { short: '샐러드', full: '샐러드', color: '#fdffb6' }
          ],
          en: [
            { short: 'Kimbap', full: 'Kimbap', color: '#ffd166' }, { short: 'Sandwich', full: 'Sandwich', color: '#f4978e' },
            { short: 'Pasta', full: 'Pasta', color: '#a0c4ff' }, { short: 'Sushi', full: 'Sushi', color: '#bdb2ff' },
            { short: 'Burger', full: 'Handmade burger', color: '#caffbf' }, { short: 'Salad', full: 'Salad', color: '#fdffb6' }
          ]
        }
      },
      stock: {
        name: { ko: '반차코인', en: 'HALFDAY Coin' }, unit: { ko: '원', en: 'KRW' },
        start: 73400, min: 800, buy: { ko: '매수', en: 'Buy' }, sell: { ko: '매도', en: 'Sell' },
        good: { ko: ['반차 수익! +{n}', '떡상! +{n}', '익절! +{n}', '고점 매도! +{n}'], en: ['Half-day gain! +{n}', 'Moonshot! +{n}', 'Sold high! +{n}', 'Top tick! +{n}'] },
        bad: { ko: ['손절… +{n}', '물타기 +{n}', '반등 실패… +{n}'], en: ['Cut losses… +{n}', 'Averaging down +{n}', 'No rebound… +{n}'] }
      },
      shred: {
        docs: { ko: ['반차신청서.docx', '결재문서_긴급.hwp', '메일백업.eml', '회의록_오전.docx'], en: ['HalfDay_Form.docx', 'Urgent_Approval.hwp', 'Mail_Backup.eml', 'Morning_Minutes.docx'] },
        count: { ko: '오늘 {n}장 파쇄', en: '{n} shredded today' }, pop: { ko: '드르륵! +{n}', en: 'RRRRIP! +{n}' }
      },
      lofi: { ko: 'Lo-fi 노동요', en: 'Lo-fi beats' },
      lucky: { tag: { ko: '반차 보너스', en: 'HALF BONUS' }, aria: { ko: '반차 보너스 럭키박스 열기', en: 'Open half-day bonus lucky box' },
        texts: { ko: ['반차 보너스! +{n}', '카페 쿠폰! +{n}', '점심 지원금! +{n}'], en: ['Half-day bonus! +{n}', 'Cafe coupon! +{n}', 'Lunch stipend! +{n}'] } },
      endings: {
        badge: { ko: '13:00 · 반차 사수 완료', en: '13:00 · Half-day secured' },
        h1: { ko: '반차 성공!', en: 'Half-Day Secured!' },
        sub: { ko: '오후 1시, 당당히 회사 밖', en: "1 PM and you're out the door" },
        titles: [
          { ko: '반차 사수 요정', en: 'Half-Day Fairy', dko: '09:00 출근, 13:00 퇴근 완벽한 반차', den: 'In at 9, out at 1 — flawless half-day' },
          { ko: '결재 방어대장', en: 'Approval Defender', dko: '밀려오는 결재를 다 막아냈다', den: 'Held back the flood of approvals' },
          { ko: '오후 반차는 다음에', en: 'Maybe Next Month', dko: '반차는 지켜졌지만 피곤하다', den: 'Half-day saved, but you are exhausted' }
        ]
      },
      up: {
        title: { desc: { ko: '제목 없음 → 수요일 생존 클리커', en: 'Untitled → Wednesday Survival Clicker' } },
        popup: { desc: { ko: '15% 확률로 반차 위기 ×7!', en: '15% chance of Half-Day Crisis ×7!' } },
        news: { name: { ko: '결재·메일 속보 티커', en: 'Approval & Mail News Ticker' }, desc: { ko: '결재·메일 속보가 계속 흘러요', en: 'Approval headlines keep scrolling' } },
        kakao: { name: { ko: '반차 사수 단톡방', en: 'Half-Day Squad Chat' }, desc: { ko: '"이것만" 폭주', en: '"Just this one" flood' } },
        carrot: { name: { ko: '메일·결재 알림', en: 'Mail & Approval Alerts' }, desc: { ko: '결재 요청이 쏟아져요', en: 'Approvals keep pouring in' } },
        roulette: { name: { ko: '반차 점심 룰렛', en: 'Half-Day Lunch Roulette' }, desc: { ko: '반차 점심도 못 정했다', en: 'Half-day lunch still undecided' } },
        shredder: { name: { ko: '결재 서류 파쇄기', en: 'Approval Shredder' }, desc: { ko: '결재 서류 갈아서 대량 획득', en: 'Shreds approvals for big bursts' } },
        lucky: { name: { ko: '반차 보너스 럭키박스', en: 'Half-Day Bonus Lucky Box' }, desc: { ko: '떠다니는 박스 누르면 대박', en: 'Tap the floating box for a jackpot' } },
        overtime: { name: { ko: '반차 경보', en: 'Half-Day Alert' }, desc: { ko: '반차가 위험하다… 화면 번쩍', en: 'Half-day in danger. Screen glows…' } }
      },
      kakaoEvery: [1250, 2300], toastEvery: [2900, 4600], security: null
    },

    /* ======================= 4탄 · 목요일 (주간보고 + 회식 핑계 찾기) ======================= */
    {
      id: 4, key: 'thu', letter: 'T', glyph: { ko: '목', en: 'THU' }, dayName: { ko: '목요일', en: 'Thursday' },
      short: { ko: '회식 핑계', en: 'Dinner Excuse' },
      range: '09:00 → 18:30',
      startMin: 9 * 60, endMin: 18 * 60 + 30, clockTotalSec: 190, withSeconds: false,
      startText: '09:00', endText: '18:30',
      goal: 48000, accent: '#d97706', accentSoft: '#fff6e5', themeColor: '#fdf9f1',
      endingTheme: 'dusk',
      clockWarn: { ko: '회식 경보', en: 'DINNER ALERT' },
      clockDayEnd: { ko: '퇴근', en: 'OUT' },
      work: { ko: '일하기', en: 'Work' }, workSub: { ko: 'click', en: 'click' },
      leave: { ko: '회식 탈출', en: 'Skip Dinner' }, leaveSub: { ko: '18:30 · go home', en: '18:30 · go home' },
      critPop: { ko: '회식 끌려갈 뻔! ×7', en: 'Dinner Trap! ×7' },
      cup2: { ko: '커피 2잔째… 핑계를 준비하자', en: 'Second cup… time to prepare an excuse' },
      cup3: { ko: '커피 3잔째! 핑계는 완벽하다 ☕', en: 'Third cup! The excuse is flawless ☕' },
      tabTitle: { ko: '목요일 생존 클리커', en: 'Thursday Survival Clicker' },
      tabEnding: { ko: '회식 탈출! · 목요일 생존 클리커', en: 'Dinner Dodged! · Thursday Survival Clicker' },
      endingFoot: { ko: '목요일 생존 클리커: 퇴근까지', en: 'Thursday Survival Clicker: Home by 18:30' },
      shareTitle: { ko: '목요일 생존 클리커: 회식 탈출', en: 'Thursday Survival Clicker' },
      shareLead: { ko: '🏃 목요일 생존 클리커 — {time} 만에 회식 탈출!', en: '🏃 Thursday Survival Clicker — dodged the team dinner in {time}!' },
      leaveReady: { ko: '18:30 탈출 타임! 초록 버튼을 눌러 회식을 피하세요', en: '18:30 — Escape time! Tap the green button to skip dinner' },
      cardName: { ko: '법인카드', en: 'CORP CARD' }, cardBrand: 'THURSDAY CORP.',
      finalName: { ko: '회식 탈출 버튼 (18:30)', en: 'Dinner Escape Button (18:30)' },
      finalDesc: { ko: '눌러서 회식 뿌리치기!', en: 'Tap to dodge the team dinner!' },
      news: {
        ko: [
          '속보: 회식 취소 확률 0.4% 관측',
          '속보: 팀장님 "오늘 회식 다들 알죠?" 단톡방 전송',
          '전문가: "체한다"는 오후 3시에 미리 말해야 효과적',
          '속보: 회식 장소 2차까지 예약 완료…',
          '주간보고 양식이 오늘 오후 5시에 변경됐다',
          "인기 검색어 1위 '회식 핑계' · 2위 '회식 빼는 법'",
          '속보: "병원 예약 있어서요" 오늘의 베스트 핑계',
          '택배 예정 알림이 회식 시간과 겹친다',
          '속보: 금요일 회식으로 옮기자는 제안 부결',
          '연구원: 집안일은 회식 핑계로 87% 신뢰도'
        ],
        en: [
          'BREAKING: Dinner cancellation odds measured at 0.4%',
          'BREAKING: Boss sends "You all know about dinner tonight, right?"',
          'Expert: "I feel sick" works best when said by 3 PM',
          'BREAKING: Venue already booked for round two…',
          'Weekly report template changed at 5 PM today',
          'Top search: "dinner excuse" · #2: "how to skip team dinner"',
          'BREAKING: "I have a hospital appointment" — today\'s best excuse',
          'Your parcel delivery overlaps with dinner time',
          'BREAKING: Proposal to move dinner to Friday voted down',
          'Study: "household chores" is 87% believable as an excuse'
        ]
      },
      chatTitle: { ko: '회식 핑계 상담소', en: 'Dinner Excuse Hotline' },
      chat: {
        ko: [
          { n: '팀장님', t: '오늘 회식 다들 오시죠?', c: '#b45309', i: '팀' },
          { n: '후배', t: '핑계 뭐라고 하죠…', c: '#1d4ed8', i: '후' },
          { n: '동기', t: '나 병원 간다고 했어', c: '#0f766e', i: '동' },
          { n: '팀장님', t: '체한다는 사람 손 들어봐요', c: '#b45309', i: '팀' },
          { n: '총무', t: '회식비는 법인카드로', c: '#6d28d9', i: '총' },
          { n: '동기', t: '택배 오늘 온다고 했어', c: '#0f766e', i: '동' },
          { n: '엄마', t: '오늘 저녁 집에 와?', c: '#be185d', i: '엄' },
          { n: '후배', t: '집안일 한다고 해도 되나요', c: '#1d4ed8', i: '후' },
          { n: '팀장님', t: '2차도 있으니까 다들 비워 두세요', c: '#b45309', i: '팀' },
          { n: '동기', t: '핑계 하나만 빌려줘', c: '#0f766e', i: '동' },
          { n: '총무', t: '회식 참석 명단 받습니다', c: '#6d28d9', i: '총' },
          { n: '엄마', t: '오늘은 일찍 와', c: '#be185d', i: '엄' }
        ],
        en: [
          { n: 'Boss', t: "Everyone's coming to dinner tonight, right?", c: '#b45309', i: 'B' },
          { n: 'Intern', t: 'What should I say to get out of it…', c: '#1d4ed8', i: 'I' },
          { n: 'Coworker', t: 'I said I have a hospital visit', c: '#0f766e', i: 'C' },
          { n: 'Boss', t: 'Raise your hand if you "feel sick"', c: '#b45309', i: 'B' },
          { n: 'Admin', t: 'Dinner goes on the corporate card', c: '#6d28d9', i: 'A' },
          { n: 'Coworker', t: 'I said a parcel is arriving today', c: '#0f766e', i: 'C' },
          { n: 'Mom', t: 'Coming home for dinner tonight?', c: '#be185d', i: 'M' },
          { n: 'Intern', t: 'Is "household chores" acceptable?', c: '#1d4ed8', i: 'I' },
          { n: 'Boss', t: 'Round two too, so keep your evening open', c: '#b45309', i: 'B' },
          { n: 'Coworker', t: 'Lend me one excuse', c: '#0f766e', i: 'C' },
          { n: 'Admin', t: 'Collecting the dinner attendance list', c: '#6d28d9', i: 'A' },
          { n: 'Mom', t: 'Come home early today', c: '#be185d', i: 'M' }
        ]
      },
      toast: {
        icon: '🍻', title: { ko: '회식 알림', en: 'Dinner Alert' },
        msgs: {
          ko: ['팀장님이 회식 장소를 공유했어요', '2차 예약이 완료됐어요', '회식 참석 투표가 시작됐어요', '"오늘 한 잔?" 메시지가 왔어요', '회식 메뉴 투표 중이에요'],
          en: ['Boss shared the dinner venue', 'Round two is booked', 'Dinner attendance poll started', 'A "one drink tonight?" message arrived', 'Dinner menu vote is open']
        },
        pop: { ko: '회식! +{n}', en: 'Dinner! +{n}' }
      },
      roulette: {
        hub: '🍻',
        aria: { ko: '회식 핑계 룰렛 (눌러서 돌리기)', en: 'Dinner excuse roulette (tap to spin)' },
        result: { ko: '오늘 회식 핑계: {m}!', en: "Tonight's dinner excuse: {m}!" },
        items: {
          ko: [
            { short: '체함', full: '어제 먹고 체함', color: '#ffd166' }, { short: '병원', full: '병원 예약', color: '#f4978e' },
            { short: '집안일', full: '집안일', color: '#a0c4ff' }, { short: '택배', full: '택배 받는 날', color: '#bdb2ff' },
            { short: '약속', full: '친구 약속', color: '#caffbf' }, { short: '장보기', full: '장보기', color: '#fdffb6' }
          ],
          en: [
            { short: 'Sick', full: 'Still queasy', color: '#ffd166' }, { short: 'Clinic', full: 'Clinic appointment', color: '#f4978e' },
            { short: 'Chores', full: 'Household chores', color: '#a0c4ff' }, { short: 'Parcel', full: 'Parcel arriving', color: '#bdb2ff' },
            { short: 'Plans', full: 'Plans with a friend', color: '#caffbf' }, { short: 'Groceries', full: 'Grocery run', color: '#fdffb6' }
          ]
        }
      },
      stock: {
        name: { ko: '회식전자', en: 'DINNER Corp.' }, unit: { ko: '원', en: 'KRW' },
        start: 73400, min: 800, buy: { ko: '매수', en: 'Buy' }, sell: { ko: '매도', en: 'Sell' },
        good: { ko: ['2차 면제! +{n}', '떡상! +{n}', '익절! +{n}', '고점 매도! +{n}'], en: ['Round two skipped! +{n}', 'Moonshot! +{n}', 'Sold high! +{n}', 'Top tick! +{n}'] },
        bad: { ko: ['손절… +{n}', '물타기 +{n}', '반등 실패… +{n}'], en: ['Cut losses… +{n}', 'Averaging down +{n}', 'No rebound… +{n}'] }
      },
      shred: {
        docs: { ko: ['주간보고_초안.docx', '주간보고_최종.hwp', '회식참석명단.xlsx', '지출결의서.docx'], en: ['Weekly_Draft.docx', 'Weekly_Final.hwp', 'Dinner_List.xlsx', 'Expense_Form.docx'] },
        count: { ko: '오늘 {n}장 파쇄', en: '{n} shredded today' }, pop: { ko: '드르륵! +{n}', en: 'RRRRIP! +{n}' }
      },
      lofi: { ko: 'Lo-fi 노동요', en: 'Lo-fi beats' },
      lucky: { tag: { ko: '회식 면제권', en: 'DINNER PASS' }, aria: { ko: '회식 면제권 럭키박스 열기', en: 'Open dinner pass lucky box' },
        texts: { ko: ['회식 면제권! +{n}', '2차 면제! +{n}', '택시비 지원! +{n}'], en: ['Dinner pass! +{n}', 'Skip round two! +{n}', 'Taxi voucher! +{n}'] } },
      endings: {
        badge: { ko: '18:30 · 오늘 회식 안 감', en: '18:30 · Dinner dodged' },
        h1: { ko: '회식 탈출!', en: 'Dinner Dodged!' },
        sub: { ko: '주간보고도 냈고, 회식도 피했다', en: 'Report submitted, dinner avoided.' },
        titles: [
          { ko: '회식 핑계 장인', en: 'Excuse Master', dko: '"체해서 못 가요" 완벽한 변명', den: '"I feel sick" — flawless delivery' },
          { ko: '주간보고 완성자', en: 'Weekly Reporter', dko: '보고서와 저녁을 모두 지켰다', den: 'Saved both the report and your evening' },
          { ko: '2차 예약자', en: 'Second-Round Victim', dko: '결국 팀장님이 2차를 예약했다', den: 'Boss booked round two anyway' }
        ]
      },
      up: {
        title: { desc: { ko: '제목 없음 → 목요일 생존 클리커', en: 'Untitled → Thursday Survival Clicker' } },
        popup: { desc: { ko: '15% 확률로 회식 위기 ×7!', en: '15% chance of Dinner Trap ×7!' } },
        news: { name: { ko: '주간보고·회식 속보 티커', en: 'Report & Dinner News Ticker' }, desc: { ko: '회식 소식이 계속 흘러요', en: 'Dinner headlines keep scrolling' } },
        kakao: { name: { ko: '회식 핑계 상담소', en: 'Dinner Excuse Hotline' }, desc: { ko: '"핑계 뭐라고 하죠?" 폭주', en: '"What excuse should I use?" flood' } },
        carrot: { name: { ko: '회식 알림', en: 'Dinner Alerts' }, desc: { ko: '회식 소식이 계속 쏟아져요', en: 'Dinner pings keep coming' } },
        roulette: { name: { ko: '회식 핑계 룰렛', en: 'Dinner Excuse Roulette' }, desc: { ko: '체함? 병원? 계속 돌아감', en: 'Sick? Clinic? It keeps spinning' } },
        shredder: { name: { ko: '주간보고 파쇄기', en: 'Weekly Report Shredder' }, desc: { ko: '주간보고 갈아서 대량 획득', en: 'Shreds reports for big bursts' } },
        lucky: { name: { ko: '회식 면제권 럭키박스', en: 'Dinner Pass Lucky Box' }, desc: { ko: '떠다니는 박스 누르면 2차 면제', en: 'Tap the floating box to skip round two' } },
        overtime: { name: { ko: '회식 경보', en: 'Dinner Alert' }, desc: { ko: '회식이 다가온다… 화면 번쩍', en: 'Dinner nears. Screen glows…' } }
      },
      kakaoEvery: [1250, 2300], toastEvery: [2900, 4600], security: null
    },

    /* ======================= 5탄 · 금요일 (마의 10분 생존전) ======================= */
    {
      id: 5, key: 'fri', letter: 'F', glyph: { ko: '금', en: 'FRI' }, dayName: { ko: '금요일', en: 'Friday' },
      short: { ko: '마의 10분', en: 'Final 10 Minutes' },
      range: '17:50 → 18:00',
      startMin: 17 * 60 + 50, endMin: 18 * 60, clockTotalSec: 150, withSeconds: true,
      startText: '17:50:00', endText: '18:00:00',
      goal: 55000, accent: '#d6336c', accentSoft: '#fff0f6', themeColor: '#fdf5f9',
      endingTheme: 'weekend',
      clockWarn: { ko: '18:00 임박', en: '18:00 SOON' },
      clockDayEnd: { ko: '주말', en: 'WKD' },
      work: { ko: '일하기', en: 'Work' }, workSub: { ko: 'click', en: 'click' },
      leave: { ko: '주말 사수', en: 'Save Weekend' }, leaveSub: { ko: '18:00 · finally', en: '18:00 · finally' },
      critPop: { ko: '주말 날아갈 뻔! ×7', en: 'Weekend Ruined! ×7' },
      cup2: { ko: '커피 2잔째… 10분만 버티자', en: 'Second cup… just ten more minutes' },
      cup3: { ko: '커피 3잔째! 18시가 보인다 ☕', en: 'Third cup! 18:00 is in sight ☕' },
      tabTitle: { ko: '금요일 생존 클리커', en: 'Friday Survival Clicker' },
      tabEnding: { ko: '주말 수호 성공! · 금요일 생존 클리커', en: 'Weekend Saved! · Friday Survival Clicker' },
      endingFoot: { ko: '금요일 생존 클리커: 마의 10분', en: 'Friday Survival Clicker: Final 10 Minutes' },
      shareTitle: { ko: '금요일 생존 클리커: 마의 10분', en: 'Friday Survival Clicker' },
      shareLead: { ko: '🏃 금요일 생존 클리커 — {time} 만에 주말 수호 성공!', en: '🏃 Friday Survival Clicker — weekend saved in {time}!' },
      leaveReady: { ko: '18:00 주말 시작! 초록 버튼을 눌러 주말을 지키세요', en: '18:00 — Weekend begins! Tap the green button' },
      cardName: { ko: '법인카드', en: 'CORP CARD' }, cardBrand: 'FRIDAY CORP.',
      finalName: { ko: '주말 사수 버튼 (18:00)', en: 'Save Weekend Button (18:00)' },
      finalDesc: { ko: '눌러서 주말 지키기!', en: 'Tap to save your weekend!' },
      news: {
        ko: [
          '속보: "월요일까지 이것만 부탁해요" 17시 50분 폭격',
          '속보: 금요일 18시 직전 업무 요청 300% 급증',
          '팀장님: "주말에 잠깐만 통화 가능하죠?"',
          '속보: 18:00 정각 전국 동시 이탈 예상',
          '기상청: 주말 예보 맑음… 단, 월요일 소나기',
          '긴급: "이거 월요일에 하면 늦어요" 알림 도착',
          "인기 검색어 1위 '18시' · 2위 '금요일 퇴근'",
          '연구원: 마의 10분 생존율 12%…',
          "속보: 카톡 '월요일까지' 문구 5초마다 1건",
          '속보: 금요일 오후 6시, 전국 직장인 동시 퇴근'
        ],
        en: [
          'BREAKING: "Just this one by Monday" barrage hits at 17:50',
          'BREAKING: Work requests spike 300% just before 18:00 Friday',
          'Boss: "You can hop on a quick call this weekend, right?"',
          'BREAKING: Nationwide exodus expected at 18:00 sharp',
          'Weather: Sunny weekend ahead… light rain on Monday',
          'URGENT: "Doing this Monday will be too late" notification',
          'Top search: "6 PM" · #2: "Friday clock-out"',
          'Study: Survival rate for the last 10 minutes — 12%…',
          'BREAKING: "By Monday" KakaoTalk messages every 5 seconds',
          'BREAKING: Every worker leaves at once at 6 PM Friday'
        ]
      },
      chatTitle: { ko: '금요일 5시 단톡방', en: 'Friday 5 PM Chat' },
      chat: {
        ko: [
          { n: '팀장님', t: '월요일까지 이것만 부탁해요', c: '#b45309', i: '팀' },
          { n: '팀장님', t: '주말에 잠깐 통화 가능하죠?', c: '#b45309', i: '팀' },
          { n: '후배', t: '퇴근 5분 전에요?', c: '#1d4ed8', i: '후' },
          { n: '동기', t: '오늘은 진짜 칼퇴한다', c: '#0f766e', i: '동' },
          { n: '총무', t: '월요일 보고서 미리 올려두세요', c: '#6d28d9', i: '총' },
          { n: '팀장님', t: '이거 5분이면 돼요', c: '#b45309', i: '팀' },
          { n: '엄마', t: '주말에 밥 먹으러 와', c: '#be185d', i: '엄' },
          { n: '동기', t: '금요일 5시 50분… 힘내자', c: '#0f766e', i: '동' },
          { n: '팀장님', t: '잠깐만요', c: '#b45309', i: '팀' },
          { n: '후배', t: '주말에도 메일 보나요?', c: '#1d4ed8', i: '후' },
          { n: '동기', t: '주말 계획 뭐예요?', c: '#0f766e', i: '동' },
          { n: '팀장님', t: '월요일 아침에 보죠', c: '#b45309', i: '팀' }
        ],
        en: [
          { n: 'Boss', t: 'Just this one by Monday, please', c: '#b45309', i: 'B' },
          { n: 'Boss', t: 'Quick call this weekend is fine, right?', c: '#b45309', i: 'B' },
          { n: 'Intern', t: 'Five minutes before clock-out?', c: '#1d4ed8', i: 'I' },
          { n: 'Coworker', t: "I'm really leaving on time today", c: '#0f766e', i: 'C' },
          { n: 'Admin', t: "Upload Monday's report before you go", c: '#6d28d9', i: 'A' },
          { n: 'Boss', t: 'This will only take five minutes', c: '#b45309', i: 'B' },
          { n: 'Mom', t: 'Come over for dinner this weekend', c: '#be185d', i: 'M' },
          { n: 'Coworker', t: "It's 17:50 on Friday… stay strong", c: '#0f766e', i: 'C' },
          { n: 'Boss', t: 'One sec', c: '#b45309', i: 'B' },
          { n: 'Intern', t: 'Do you check email on weekends?', c: '#1d4ed8', i: 'I' },
          { n: 'Coworker', t: 'Any weekend plans?', c: '#0f766e', i: 'C' },
          { n: 'Boss', t: "Let's talk Monday morning", c: '#b45309', i: 'B' }
        ]
      },
      toast: {
        icon: '📩', title: { ko: '퇴근 직전 알림', en: 'Last-Minute Ping' },
        msgs: {
          ko: ['"월요일까지 이것만" 메시지가 왔어요', '주말 통화 요청이 도착했어요', '긴급 업무가 배정됐어요', '회의 초대가 왔어요', '월요일 일정이 추가됐어요'],
          en: ['A "by Monday, just this" message arrived', 'Weekend call request received', 'Urgent task assigned', 'Meeting invite received', 'Monday schedule updated']
        },
        pop: { ko: '알림! +{n}', en: 'Ping! +{n}' }
      },
      roulette: {
        hub: '🍺',
        aria: { ko: '퇴근 후 한 잔 룰렛 (눌러서 돌리기)', en: 'After-work drink roulette (tap to spin)' },
        result: { ko: '오늘 한 잔: {m}!', en: "Tonight's drink: {m}!" },
        items: {
          ko: [
            { short: '생맥주', full: '시원한 생맥주', color: '#ffd166' }, { short: '소주', full: '소주', color: '#f4978e' },
            { short: '하이볼', full: '하이볼', color: '#a0c4ff' }, { short: '칵테일', full: '칵테일', color: '#bdb2ff' },
            { short: '막걸리', full: '막걸리', color: '#caffbf' }, { short: '콜라', full: '콜라', color: '#fdffb6' }
          ],
          en: [
            { short: 'Beer', full: 'Cold draft beer', color: '#ffd166' }, { short: 'Soju', full: 'Soju', color: '#f4978e' },
            { short: 'Highball', full: 'Highball', color: '#a0c4ff' }, { short: 'Cocktail', full: 'Cocktail', color: '#bdb2ff' },
            { short: 'Makgeolli', full: 'Makgeolli', color: '#caffbf' }, { short: 'Cola', full: 'Cola', color: '#fdffb6' }
          ]
        }
      },
      stock: {
        name: { ko: '주말전자', en: 'WEEKEND Corp.' }, unit: { ko: '원', en: 'KRW' },
        start: 73400, min: 800, buy: { ko: '매수', en: 'Buy' }, sell: { ko: '매도', en: 'Sell' },
        good: { ko: ['주말 상승! +{n}', '떡상! +{n}', '익절! +{n}', '고점 매도! +{n}'], en: ['Weekend rally! +{n}', 'Moonshot! +{n}', 'Sold high! +{n}', 'Top tick! +{n}'] },
        bad: { ko: ['손절… +{n}', '물타기 +{n}', '반등 실패… +{n}'], en: ['Cut losses… +{n}', 'Averaging down +{n}', 'No rebound… +{n}'] }
      },
      shred: {
        docs: { ko: ['주말계획.docx', '월요일할일.hwp', '미완성보고서.docx', '긴급메모.txt'], en: ['Weekend_Plan.docx', 'Monday_Todo.hwp', 'Unfinished_Report.docx', 'Urgent_Note.txt'] },
        count: { ko: '오늘 {n}장 파쇄', en: '{n} shredded today' }, pop: { ko: '드르륵! +{n}', en: 'RRRRIP! +{n}' }
      },
      lofi: { ko: 'Lo-fi 노동요', en: 'Lo-fi beats' },
      lucky: { tag: { ko: '조기 퇴근권', en: 'EARLY OUT' }, aria: { ko: '조기 퇴근권 럭키박스 열기', en: 'Open early-leave pass lucky box' },
        texts: { ko: ['조기 퇴근권! +{n}', '주말 보너스! +{n}', '치맥 쿠폰! +{n}'], en: ['Early leave pass! +{n}', 'Weekend bonus! +{n}', 'Chicken & beer coupon! +{n}'] } },
      endings: {
        badge: { ko: '18:00 · 주말 시작', en: '18:00 · Weekend begins' },
        h1: { ko: '주말 수호 성공!', en: 'Weekend Saved!' },
        sub: { ko: '금요일 18:00, 마의 10분을 버텨냈다', en: 'You survived the last 10 minutes of Friday' },
        titles: [
          { ko: '마의 10분 생존왕', en: 'Final-Ten-Minutes King', dko: '17:50부터 18:00까지 완벽 방어', den: 'Defended 17:50 to 18:00 perfectly' },
          { ko: '주말 수호자', en: 'Weekend Guardian', dko: '월요일의 그림자를 물리쳤다', den: "Kept Monday's shadow at bay" },
          { ko: '금요일의 전설', en: 'Friday Legend', dko: '주말은 왔지만… 피곤하다', den: "Weekend's here… but you're wiped" }
        ]
      },
      up: {
        title: { desc: { ko: '제목 없음 → 금요일 생존 클리커', en: 'Untitled → Friday Survival Clicker' } },
        popup: { desc: { ko: '15% 확률로 주말 위기 ×7!', en: '15% chance of Weekend Crisis ×7!' } },
        news: { name: { ko: '금요일 속보 티커', en: 'Friday News Ticker' }, desc: { ko: '마의 10분 속보가 흘러요', en: 'Final-10-minutes headlines scroll by' } },
        kakao: { name: { ko: '금요일 5시 단톡방', en: 'Friday 5 PM Chat' }, desc: { ko: '"월요일까지" 폭주', en: '"By Monday" flood' } },
        carrot: { name: { ko: '퇴근 직전 알림', en: 'Last-Minute Pings' }, desc: { ko: '"이것만" 알림이 쏟아져요', en: '"Just this one" alerts flood in' } },
        roulette: { name: { ko: '퇴근 후 한 잔 룰렛', en: 'After-Work Drink Roulette' }, desc: { ko: '생맥주? 하이볼? 계속 돌아감', en: 'Draft beer? Highball? It keeps spinning' } },
        shredder: { name: { ko: '미완성 보고서 파쇄기', en: 'Unfinished Report Shredder' }, desc: { ko: '월요일로 미룰 서류 갈아서 획득', en: 'Shreds "do it Monday" paperwork' } },
        lucky: { name: { ko: '조기 퇴근권 럭키박스', en: 'Early-Leave Pass Lucky Box' }, desc: { ko: '떠다니는 박스 누르면 대박', en: 'Tap the floating box for a jackpot' } },
        overtime: { name: { ko: '18:00 임박 경보', en: '18:00 Alert' }, desc: { ko: '퇴근이 다가온다… 화면 번쩍', en: 'Clock-out nears. Screen glows…' } }
      },
      kakaoEvery: [1100, 2000], toastEvery: [1900, 3200], security: null
    },

    /* ======================= 6탄 · 히든 보스 토요일 (육아 서바이벌 — 아빠 놀아줘!) ======================= */
    {
      id: 6, key: 'sat', letter: 'S', glyph: { ko: '토', en: 'SAT' }, dayName: { ko: '토요일', en: 'Saturday' },
      short: { ko: '육아 서바이벌', en: 'Baby Boss' },
      range: '07:00 → 21:00',
      startMin: 7 * 60, endMin: 21 * 60, clockTotalSec: 215, withSeconds: false,
      startText: '07:00', endText: '21:00',
      goal: 70000, accent: '#6741d9', accentSoft: '#f0ebff', themeColor: '#fff8f1',
      endingTheme: 'moon',
      clockWarn: { ko: '잠투정 경보', en: 'CRANKY ALERT' },
      clockDayEnd: { ko: '육퇴', en: 'BED' },
      work: { ko: '놀아주기', en: 'Play' }, workSub: { ko: 'play', en: 'play' },
      leave: { ko: '육퇴하기!', en: 'Put to Bed!' }, leaveSub: { ko: '21:00 · asleep', en: '21:00 · asleep' },
      critPop: { ko: '아기 폭주! ×7', en: 'Toddler Overdrive! ×7' },
      cup2: { ko: '커피 2잔째… 아직 오전이다', en: 'Second cup… and it is still morning' },
      cup3: { ko: '커피 3잔째! 오늘은 길다 ☕', en: 'Third cup! Today is a long one ☕' },
      tabTitle: { ko: '토요일 육아 클리커', en: 'Saturday Parenting Clicker' },
      tabEnding: { ko: '육퇴 성공! · 토요일 육아 클리커', en: 'Baby Asleep! · Saturday Parenting Clicker' },
      endingFoot: { ko: '토요일 육아 클리커: 아빠 놀아줘!', en: 'Saturday Parenting Clicker: Daddy, Play!' },
      shareTitle: { ko: '토요일 육아 클리커: 아빠 놀아줘!', en: 'Saturday Parenting Clicker' },
      shareLead: { ko: '🏃 토요일 육아 클리커 — {time} 만에 육퇴 성공!', en: '🏃 Saturday Parenting Clicker — baby asleep in {time}!' },
      leaveReady: { ko: '21:00 육퇴 타임! 초록 버튼을 눌러 재우세요', en: '21:00 — Bedtime! Tap the green button' },
      cardName: { ko: '아빠 카드', en: 'DAD CARD' }, cardBrand: 'SATURDAY DAD.',
      finalName: { ko: '육퇴 버튼 (21:00)', en: 'Bedtime Button (21:00)' },
      finalDesc: { ko: '눌러서 아기 재우기!', en: 'Tap to put the baby to sleep!' },
      news: {
        ko: [
          '속보: "아빠 놀아줘" 07시 정각 1차 폭격 시작',
          '속보: 간식 바나나 1개로 30분 버티기 성공',
          '아기 컨디션 지수 오전 11시 급락… 낮잠 임박',
          '가족 단톡방: "밥 안 먹음" 긴급 보고',
          '속보: 양말 한 짝 실종… 아기가 숨긴 것으로 추정',
          '연구원: "저것만 보고"라는 말은 3개까지 유효',
          '속보: 낮잠 성공 확률 34%… 오후 일정 비상',
          '장난감 정리 5분 뒤 다시 어질러짐 (확정)',
          "인기 검색어 1위 '아빠 놀아줘' · 2위 '육퇴 시간'",
          '속보: 21시 전국 아빠들 동시 육퇴 예정'
        ],
        en: [
          'BREAKING: "Daddy, play with me!" first barrage hits at 07:00 sharp',
          'BREAKING: One banana buys 30 minutes of peace',
          'Baby mood index plunges at 11 AM… nap imminent',
          'Family chat: "Not eating" urgent report',
          'BREAKING: One sock missing… toddler suspected',
          'Study: "Just watch this one" works up to three times',
          'BREAKING: Nap success odds 34%… afternoon in danger',
          'Toys re-scattered 5 minutes after tidying (confirmed)',
          'Top search: "daddy play with me" · #2: "toddler bedtime"',
          'BREAKING: All dads nationwide to put baby to bed at 21:00'
        ]
      },
      chatTitle: { ko: '우리 가족 단톡방', en: 'Family Group Chat' },
      chat: {
        ko: [
          { n: '아내', t: '밥 안 먹음', c: '#be185d', i: '아' },
          { n: '아내', t: '어디 갔어', c: '#be185d', i: '아' },
          { n: '아기', t: '놀아줘', c: '#f59e0b', i: '레' },
          { n: '아내', t: '기저귀 갈 시간', c: '#be185d', i: '아' },
          { n: '엄마', t: '오늘 애는 좀 어때?', c: '#6d28d9', i: '엄' },
          { n: '아기', t: '또또!', c: '#f59e0b', i: '레' },
          { n: '아내', t: '낮잠 재웠어?', c: '#be185d', i: '아' },
          { n: '아기', t: '바나나!', c: '#f59e0b', i: '레' },
          { n: '아내', t: '간식은 한 개만', c: '#be185d', i: '아' },
          { n: '아내', t: '육퇴는 몇 시에?', c: '#be185d', i: '아' },
          { n: '아기', t: '아빠!', c: '#f59e0b', i: '레' },
          { n: '아내', t: '물 좀 떠줘', c: '#be185d', i: '아' }
        ],
        en: [
          { n: 'Wife', t: 'Not eating', c: '#be185d', i: 'W' },
          { n: 'Wife', t: 'Where did you go?', c: '#be185d', i: 'W' },
          { n: 'Baby', t: 'Play with me', c: '#f59e0b', i: 'B' },
          { n: 'Wife', t: 'Diaper time', c: '#be185d', i: 'W' },
          { n: 'Grandma', t: "How's the little one today?", c: '#6d28d9', i: 'G' },
          { n: 'Baby', t: 'Again!', c: '#f59e0b', i: 'B' },
          { n: 'Wife', t: 'Did you put her down for a nap?', c: '#be185d', i: 'W' },
          { n: 'Baby', t: 'Banana!', c: '#f59e0b', i: 'B' },
          { n: 'Wife', t: 'Just one snack', c: '#be185d', i: 'W' },
          { n: 'Wife', t: 'What time is bedtime?', c: '#be185d', i: 'W' },
          { n: 'Baby', t: 'Daddy!', c: '#f59e0b', i: 'B' },
          { n: 'Wife', t: 'Can you get some water?', c: '#be185d', i: 'W' }
        ]
      },
      toast: {
        icon: '🧸', title: { ko: '가족 알림', en: 'Family Ping' },
        msgs: {
          ko: ['아내: 밥 안 먹음', '아기: 어디 갔어', '아내: 간식 하나만 더?', '아기: 장난감을 던졌어요', '가족 단톡방에 새 사진 3장'],
          en: ['Wife: Not eating', 'Baby: Where did you go', 'Wife: One more snack?', 'Baby: Threw the toy', '3 new photos in the family chat']
        },
        pop: { ko: '알림! +{n}', en: 'Ping! +{n}' }
      },
      roulette: {
        hub: '🍌',
        aria: { ko: '간식 룰렛 (눌러서 돌리기)', en: 'Snack roulette (tap to spin)' },
        result: { ko: '오늘 간식: {m}!', en: "Today's snack: {m}!" },
        items: {
          ko: [
            { short: '바나나', full: '바나나', color: '#ffe066' }, { short: '요거트', full: '요거트', color: '#f8c8dc' },
            { short: '치즈', full: '치즈', color: '#ffd8a8' }, { short: '사과', full: '사과', color: '#ff8787' },
            { short: '빵', full: '빵', color: '#e6c79c' }, { short: '물', full: '물', color: '#a5d8ff' }
          ],
          en: [
            { short: 'Banana', full: 'Banana', color: '#ffe066' }, { short: 'Yogurt', full: 'Yogurt', color: '#f8c8dc' },
            { short: 'Cheese', full: 'Cheese', color: '#ffd8a8' }, { short: 'Apple', full: 'Apple', color: '#ff8787' },
            { short: 'Bread', full: 'Bread', color: '#e6c79c' }, { short: 'Water', full: 'Water', color: '#a5d8ff' }
          ]
        }
      },
      stock: {
        name: { ko: '아기 컨디션 지수', en: 'Baby Mood Index' }, unit: { ko: '점', en: 'pts' },
        start: 73.4, min: 5, buy: { ko: '달래기', en: 'Soothe' }, sell: { ko: '재우기', en: 'Nap' },
        good: { ko: ['낮잠 성공! +{n}', '웃음 폭발! +{n}', '간식 성공! +{n}', '포근! +{n}'], en: ['Nap success! +{n}', 'Giggle burst! +{n}', 'Snack win! +{n}', 'So cozy! +{n}'] },
        bad: { ko: ['떼쓰기 시작… +{n}', '기저귀 사고… +{n}', '울음 폭발… +{n}'], en: ['Tantrum start… +{n}', 'Diaper accident… +{n}', 'Tears incoming… +{n}'] }
      },
      shred: {
        docs: { ko: ['육아일기.docx', '기저귀쿠폰.png', '놀이계획서.hwp', '동화책_최종.pdf'], en: ['Baby_Diary.docx', 'Diaper_Coupon.png', 'Play_Plan.hwp', 'Bedtime_Story.pdf'] },
        count: { ko: '오늘 {n}장 처리', en: '{n} processed today' }, pop: { ko: '드르륵! +{n}', en: 'RRRRIP! +{n}' }
      },
      lofi: { ko: 'Lo-fi 자장가', en: 'Lo-fi lullaby' },
      lucky: { tag: { ko: '간식 박스', en: 'SNACK' }, aria: { ko: '간식 럭키박스 열기', en: 'Open snack lucky box' },
        texts: { ko: ['숨겨둔 간식! +{n}', '새 장난감! +{n}', '낮잠 보너스! +{n}'], en: ['Hidden snack! +{n}', 'New toy! +{n}', 'Nap bonus! +{n}'] } },
      endings: {
        badge: { ko: '21:00 · 아이 잠듦', en: '21:00 · Baby asleep' },
        h1: { ko: '육퇴 성공!', en: 'Baby Asleep!' },
        sub: { ko: '오늘도 무사히… 내일도 일요일이다', en: 'Another day survived… tomorrow is Sunday' },
        titles: [
          { ko: '놀이의 신', en: 'Playtime Legend', dko: '아기가 웃으며 잠들었다', den: 'Baby giggled all the way to sleep' },
          { ko: '육아 생존자', en: 'Parenting Survivor', dko: '07시부터 21시까지 완주', den: 'Made it from 7 AM to 9 PM' },
          { ko: '체력 방전 아빠', en: 'Battery-Drained Dad', dko: '아기는 잠들었고 아빠는 뻗었다', den: "Baby's asleep, Daddy's out cold" }
        ]
      },
      up: {
        card: { name: { ko: '아빠 카드', en: 'DAD Card' }, desc: { ko: '튕길 때마다 +1 · 코너는 10배!', en: 'Bounces for +1, corners ×10!' } },
        title: { desc: { ko: '제목 없음 → 토요일 육아 클리커', en: 'Untitled → Saturday Parenting Clicker' } },
        popup: { desc: { ko: '15% 확률로 아기 폭주 ×7!', en: '15% chance of Toddler Overdrive ×7!' } },
        coffee: { name: { ko: '아빠 커피 수혈', en: 'Dad Coffee IV' }, desc: { ko: '버튼 커짐 · 클릭 ×2 · 진동', en: 'Bigger button, click ×2, buzz' } },
        news: { name: { ko: '육아 속보 티커', en: 'Parenting News Ticker' }, desc: { ko: '육아 속보가 계속 흘러요', en: 'Parenting headlines keep scrolling' } },
        kakao: { name: { ko: '가족 단톡방 폭주', en: 'Family Chat Flood' }, desc: { ko: '"밥 안 먹음"·"어디 갔어" 폭주', en: '"Not eating" & "Where did you go" flood' } },
        carrot: { name: { ko: '가족 단톡방 알림', en: 'Family Chat Alerts' }, desc: { ko: '가족 알림이 쏟아져요', en: 'Family pings keep pouring in' } },
        roulette: { icon: '🍌', name: { ko: '간식 룰렛', en: 'Snack Roulette' }, desc: { ko: '바나나? 치즈? 계속 돌아감', en: 'Banana? Cheese? It keeps spinning' } },
        lofi: { name: { ko: '로파이 자장가', en: 'Lo-fi Lullaby' }, desc: { ko: '빗소리 + 로파이 자장가', en: 'Rain + lo-fi lullaby' } },
        stock: { name: { ko: '아기 컨디션 지수 차트', en: 'Baby Mood Index Chart' }, desc: { ko: '지수 보고 달래기·재우기 도박!', en: 'Soothe & nap for a dopamine gamble' } },
        shredder: { name: { ko: '육아 서류 파쇄기', en: 'Parenting Paper Shredder' }, desc: { ko: '육아 서류 갈아서 대량 획득', en: 'Shreds parenting paperwork for bursts' } },
        lucky: { name: { ko: '간식 럭키박스', en: 'Snack Lucky Box' }, desc: { ko: '떠다니는 박스 누르면 대박', en: 'Tap the floating box for a jackpot' } },
        overtime: { name: { ko: '잠투정 경보', en: 'Cranky Alert' }, desc: { ko: '잠이 다가온다… 화면 번쩍', en: 'Bedtime nears. Screen glows…' } }
      },
      kakaoEvery: [1000, 1800], toastEvery: [2100, 3400],
      security: {
        cookie: {
          ko: { title: '과자 주세요', body: '"한 개만!"이라고 했는데 봉지째 달라고 합니다.', agree: '한 개만', deny: '안 돼', okPop: '과자 성공! +{n}' },
          en: { title: 'Snack please', body: 'You said "just one," but now she wants the whole bag.', agree: 'Just one', deny: 'No way', okPop: 'Snack secured! +{n}' }
        },
        guard: {
          ko: { title: '태블릿 지키미', body: '영상 그만 보자고 하시겠습니까? (거절은 없습니다)', agree: '끄기', deny: '5분만', okPop: '태블릿 종료! +{n}' },
          en: { title: 'Tablet Guardian', body: 'Do you want to stop the video? (Declining is not an option)', agree: 'Turn off', deny: '5 more min', okPop: 'Tablet off! +{n}' }
        },
        robot: {
          ko: {
            title: '나는 아기가 아닙니다', body: '아래를 체크해 어른임을 인증하세요.', check: '나는 아기가 아닙니다',
            quizzes: [
              { q: '다음 중 어른은?', opts: ['커피 3잔째 아빠', '낮잠 자는 척하는 아기', '간식을 숨긴 강아지'], a: 0 },
              { q: '아침 7시에 가장 먼저 하는 말은?', opts: ['놀아줘!', '안녕하세요', '회의 시작합니다'], a: 0 },
              { q: '육퇴는 몇 시?', opts: ['21:00', '18:00', '아기가 잠들 때까지'], a: 0 }
            ],
            ok: '인증 완료! 어른이 맞네요', no: '아기인가요? 다시!', okPop: '어른 인증! +{n}'
          },
          en: {
            title: "I'm not a baby", body: "Check the box to prove you're a grown-up.", check: "I'm not a baby",
            quizzes: [
              { q: 'Which of these is a grown-up?', opts: ['A dad on his 3rd coffee', 'A baby pretending to nap', 'A dog hiding snacks'], a: 0 },
              { q: 'What is said first at 7 AM?', opts: ['Play with me!', 'Good morning', 'Starting the meeting'], a: 0 },
              { q: 'When is bedtime?', opts: ['21:00', '18:00', 'Whenever baby falls asleep'], a: 0 }
            ],
            ok: 'Verified! Definitely a grown-up', no: 'Are you a baby? Try again!', okPop: 'Grown-up verified! +{n}'
          }
        }
      }
    }
  ];

  /* ---------------------------------------------------------------- 스테이지 파생 데이터 */
  function buildStageUpgrades(st) {
    const sc = st.goal / 25000;
    const over = st.up || {};
    return BASE_UPGRADES.map((b) => {
      const o = over[b.id] || {};
      let cost = b.final ? st.goal : Math.round(b.cost * sc);
      if (!b.final && cost >= 100) cost = Math.round(cost / 5) * 5;
      const cps = b.final ? 0 : Math.round(b.cps * sc * 10) / 10;
      return {
        id: b.id, icon: b.icon, bg: b.bg, final: !!b.final, cost: cost, cps: cps,
        name: b.final ? (o.name || st.finalName || b.name) : (o.name || b.name),
        desc: b.final ? (o.desc || st.finalDesc || b.desc) : (o.desc || b.desc)
      };
    });
  }
  STAGES.forEach((st) => {
    st.idx = st.id - 1;
    st.upgradesList = buildStageUpgrades(st);
    st.titleCuts = [st.clockTotalSec - 3, Math.round(st.clockTotalSec * 1.4)];
    st.nextStage = st.id < STAGES.length ? STAGES[st.id] : null;
  });

  const GLOBAL_MED_PHRASES = {
    ko: ['숨을 깊게…', '들이마시고…', '참으세요…', '내쉬고…', '더 빠르게!', '들숨!', '날숨!', '다시 깊게…'],
    en: ['Breathe deep…', 'Breathe in…', 'Hold it…', 'Breathe out…', 'Faster now!', 'Inhale!', 'Exhale!', 'Deep again…']
  };

  const SECURITY_TEXT = {
    cookie: {
      ko: { title: '쿠키를 굽고 있어요', body: '이 사이트는 맛있는 쿠키로 당신을 추적합니다.', agree: '모두 동의', deny: '거부', okPop: '쿠키 12개 먹었다! +{n}' },
      en: { title: "We're baking cookies", body: 'This site tracks you with delicious cookies.', agree: 'Accept all', deny: 'Reject', okPop: 'Ate 12 cookies! +{n}' }
    },
    guard: {
      ko: { title: '내 PC 지키미', body: '동의하시겠습니까? (동의는 선택이 아닙니다)', agree: '동의', deny: '나중에', okPop: '설치 완료! +{n}' },
      en: { title: 'PC Guardian', body: 'Do you agree? (Agreeing is not optional)', agree: 'Agree', deny: 'Later', okPop: 'Installed! +{n}' }
    },
    robot: {
      ko: {
        title: '나는 로봇이 아닙니다', body: '아래를 체크해 사람임을 인증하세요.', check: '나는 로봇이 아닙니다',
        quizzes: [
          { q: "다음 중 '사람'은?", opts: ['커피 3잔째 직장인', '월요일을 사랑하는 AI', '회의가 즐거운 봇'], a: 0 },
          { q: '7 × 6 = ?', opts: ['40', '42', '48'], a: 1 },
          { q: '칼퇴는 몇 시?', opts: ['18:00', '21:00', '몰라요'], a: 0 }
        ],
        ok: '인증 완료! 사람이 맞네요', no: '로봇인가요? 다시!', okPop: '사람 인증! +{n}'
      },
      en: {
        title: "I'm not a robot", body: "Check the box to prove you're human.", check: "I'm not a robot",
        quizzes: [
          { q: 'Which of these is human?', opts: ['A worker on their 3rd coffee', 'An AI that loves Mondays', 'A bot that enjoys meetings'], a: 0 },
          { q: '7 × 6 = ?', opts: ['40', '42', '48'], a: 1 },
          { q: 'When is clock-out?', opts: ['18:00', '21:00', 'No idea'], a: 0 }
        ],
        ok: 'Verified! Definitely human', no: 'Robot? Try again!', okPop: 'Human verified! +{n}'
      }
    }
  };

  /* ---------------------------------------------------------------- 언어 */
  let lang = 'ko';
  function t(key) {
    const e = STR[key];
    if (!e) return key;
    return e[lang] != null ? e[lang] : e.ko;
  }
  function tf(key, vars) {
    let s = t(key);
    if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  function tpl(str, vars) {
    let s = str == null ? '' : String(str);
    if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  // 스테이지 문구({ko,en})에서 현재 언어 값 꺼내기
  function sv(obj) {
    if (!obj) return '';
    return obj[lang] != null ? obj[lang] : obj.ko;
  }

  /* ---------------------------------------------------------------- 스테이지 · 진행 상태 */
  let currentStage = STAGES[0];
  let overlayOpen = false;
  let progress = { unlockedStage: 1, best: {} };
  let urlStageAccess = 1; // ?stage=N 으로 직접 진입한 경우 이번 세션에서 그 요일까지 열어 둔다
  const STORAGE_KEY = 'mc_progress_v2';
  const MAX_STAGE = STAGES.length;

  function loadProgress() {
    const def = { unlockedStage: 1, best: {} };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          const u = Math.round(Number(o.unlockedStage));
          def.unlockedStage = clamp(isFinite(u) && u ? u : 1, 1, MAX_STAGE);
          if (o.best && typeof o.best === 'object') {
            for (let i = 1; i <= MAX_STAGE; i++) {
              const b = o.best[i] || o.best[String(i)];
              if (b && typeof b.timeMs === 'number' && b.timeMs > 0) {
                def.best[i] = { timeMs: Math.round(b.timeMs), clicks: b.clicks || 0, chaos: b.chaos || 0 };
              }
            }
          }
        }
      } else {
        // 1탄 단독 버전의 최고 기록 이전
        const legacy = localStorage.getItem('mc_best_v1');
        if (legacy) {
          const o = JSON.parse(legacy);
          if (o && typeof o.timeMs === 'number' && o.timeMs > 0) {
            def.best[1] = { timeMs: Math.round(o.timeMs), clicks: o.clicks || 0, chaos: o.chaos || 0 };
          }
        }
      }
    } catch (e) { /* noop */ }
    return def;
  }
  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) { /* noop */ }
  }
  function stageUnlocked(id) { return id <= Math.max(progress.unlockedStage, urlStageAccess); }
  function stageStarred(id) {
    const st = STAGES[id - 1];
    const b = progress.best[id];
    return !!(st && b && b.timeMs <= st.clockTotalSec * 1000);
  }
  function currentUpgrades() { return currentStage.upgradesList; }
  function upById(id) {
    const list = currentUpgrades();
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* ---------------------------------------------------------------- 상태 */
  const state = {
    phase: 'start', // start | playing | ending
    dopamine: 0,
    earned: 0,
    spent: 0,
    cps: 0,
    clickPower: 1,
    cardCount: 0,
    globalMult: 1,
    clicks: 0,
    crits: 0,
    owned: new Set(),
    elapsedMs: 0,
    lastClickAt: 0,
    combo: 0,
    leaveReady: false,
    cupsShown: 0,
    ending: null,
    session: 0
  };

  let widgets = [];
  const timeouts = new Set();
  const intervals = new Set();
  function later(fn, ms) {
    const id = setTimeout(() => { timeouts.delete(id); fn(); }, ms);
    timeouts.add(id);
    return id;
  }
  function every(fn, ms) {
    const id = setInterval(fn, ms);
    intervals.add(id);
    return id;
  }
  function clearAllTimers() {
    timeouts.forEach((id) => clearTimeout(id));
    intervals.forEach((id) => clearInterval(id));
    timeouts.clear();
    intervals.clear();
  }

  /* ---------------------------------------------------------------- DOM 캐시 */
  let els = null;
  function cacheEls() {
    const g = (id) => document.getElementById(id);
    els = {
      app: g('app'), play: g('play'), layer: g('widget-layer'), hud: g('hud'), hudLabel: g('hud-label'), dopNum: g('dopamine-num'), hudPower: g('hud-power'),
      cpsRow: g('cps-row'), cpsText: g('cps-text'), ticker: g('news-ticker'), newsBadgeText: g('news-badge-text'),
      newsTrack: g('news-track'), vignette: g('vignette'), flash: g('flash-layer'), banner: g('banner'),
      btnWrap: g('btn-wrap'), ringFg: g('ring-fg'), coffeeIv: g('coffee-iv'), workBtn: g('work-btn'),
      workBtnLabel: g('work-btn-label'), workBtnSub: g('work-btn-sub'), btnCup: g('btn-cup'),
      clickPops: g('click-pops'), tapFx: g('tap-fx'), fxLayer: g('fx-layer'), dock: g('dock'), dockTitle: g('dock-title'),
      comboBadge: g('combo-badge'), comboNum: g('combo-num'),
      dockProgress: g('dock-progress-fill'), dockCount: g('dock-count'), dockList: g('dock-list'),
      dockBackdrop: g('dock-backdrop'), dockClose: g('dock-close'),
      upFab: g('up-fab'), upFabLabel: g('up-fab-label'), upFabNew: g('up-fab-new'), upFabBadge: g('up-fab-badge'),
      ending: g('ending'), endingStars: g('ending-stars'), endingSkyline: g('ending-skyline'),
      endingBadge: g('ending-badge'), endingH1: g('ending-h1'), endingSub: g('ending-sub'),
      endingTitleLabel: g('ending-title-label'), endingTitle: g('ending-title'), endingTitleDesc: g('ending-title-desc'),
      statTimeLabel: g('stat-time-label'), statClicksLabel: g('stat-clicks-label'), statChaosLabel: g('stat-chaos-label'),
      statTime: g('stat-time'), statClicks: g('stat-clicks'), statChaos: g('stat-chaos'),
      endingBest: g('ending-best'), shareBtn: g('share-btn'), shareBtnLabel: g('share-btn-label'),
      restartBtn: g('restart-btn'), restartBtnLabel: g('restart-btn-label'), endingFoot: g('ending-foot'),
      topbar: $('.topbar'), clockChip: g('clock-chip'), clockDay: g('clock-day'), clockTime: g('clock-time'),
      clockWarn: g('clock-warn'), langBtn: g('lang-btn'), muteBtn: g('mute-btn'), hapticsBtn: g('haptics-btn'), cutFlash: g('cut-flash'),
      toast: g('toast'), themeMeta: g('theme-color-meta'), favicon: g('favicon'), rippleLayer: g('ripple-layer'),
      modalLayer: g('modal-layer'), dayBadge: g('day-badge'),
      stageOverlay: g('stage-overlay'), stageBackdrop: g('stage-backdrop'), stageGrid: g('stage-grid'),
      stageSheetTitle: g('stage-sheet-title'), stageSheetSub: g('stage-sheet-sub'), stageClose: g('stage-close'),
      stageLegend: g('stage-legend'), nextBtn: g('next-btn'), nextBtnLabel: g('next-btn-label'),
      homeBtn: g('home-btn'), homeBtnLabel: g('home-btn-label'), endingWalker: g('ending-walker')
    };
  }

  /* ---------------------------------------------------------------- 레이아웃 메트릭 */
  const metrics = { W: 0, H: 0, stageTop: 0, stageBottom: 0, dockSpace: 0, workRect: null };

  function refreshMetrics() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const topbarRect = els.topbar.getBoundingClientRect();
    const tickerH = els.ticker.hidden ? 0 : els.ticker.offsetHeight;
    metrics.W = W; metrics.H = H;
    metrics.stageTop = Math.round(topbarRect.bottom + tickerH + 4);
    const dockOpen = els.dock.classList.contains('is-open');
    let dockSpace = 58;
    if (dockOpen) {
      const db = parseFloat(getComputedStyle(els.dock).bottom);
      dockSpace = els.dock.offsetHeight + (isFinite(db) ? db : 8) + 6;
    } else if (els.upFab && els.upFab.offsetHeight > 0) {
      // 접힌 상태: 화면 아래 플로팅 강화 버튼 높이만큼만 비워 둔다
      const fb = parseFloat(getComputedStyle(els.upFab).bottom);
      dockSpace = els.upFab.offsetHeight + (isFinite(fb) ? fb : 10) + 12;
    }
    els.app.style.setProperty('--dock-space', dockSpace + 'px');
    metrics.dockSpace = dockSpace;
    metrics.stageBottom = H - dockSpace;
    const br = els.workBtn.getBoundingClientRect();
    metrics.workRect = { left: br.left, top: br.top, right: br.right, bottom: br.bottom, cx: br.left + br.width / 2, cy: br.top + br.height / 2 };
    if (els.comboBadge && els.comboBadge.classList.contains('is-show')) positionComboBadge(metrics.workRect);
  }
  function bounceBounds() {
    const W = metrics.W || window.innerWidth;
    const H = metrics.H || window.innerHeight;
    const top = metrics.stageTop;
    const bottom = Math.max(top + 140, metrics.stageBottom || (H - 96));
    return { left: 4, right: W - 4, top, bottom };
  }

  /* ======================================================================
     사운드 엔진 — Web Audio 코드 합성 (외부 파일 없음)
     ====================================================================== */
  const Sound = {
    ctx: null, master: null, sfxBus: null, ambBus: null, endingBus: null, noiseBuf: null,
    muted: false, lofi: null, melody: null,

    init() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        const ctx = new AC();
        this.ctx = ctx;
        this.master = ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 1;
        if (ctx.createDynamicsCompressor) {
          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5;
          this.master.connect(comp); comp.connect(ctx.destination);
        } else {
          this.master.connect(ctx.destination);
        }
        this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = 0.9; this.sfxBus.connect(this.master);
        this.ambBus = ctx.createGain(); this.ambBus.gain.value = 0.85; this.ambBus.connect(this.master);
        this.endingBus = ctx.createGain(); this.endingBus.gain.value = 1; this.endingBus.connect(this.master);
        this.noiseBuf = this.makeNoise(2.2);
        return ctx;
      } catch (e) { return null; }
    },
    resume() {
      if (this.ctx && this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch (e) { /* noop */ }
      }
    },
    makeNoise(sec) {
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * sec);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    },
    setMuted(m) {
      this.muted = m;
      if (this.ctx && this.master) {
        try { this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.02); } catch (e) { /* noop */ }
      }
    },

    /* 저수준 합성 */
    tone(o) {
      const ctx = this.ctx;
      if (!ctx || this.muted) return;
      try {
        const t0 = ctx.currentTime + (o.delay || 0);
        const dur = o.dur || 0.12;
        const osc = ctx.createOscillator();
        osc.type = o.type || 'sine';
        osc.frequency.setValueAtTime(Math.max(20, o.freq), t0);
        if (o.end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.end), t0 + dur);
        const g = ctx.createGain();
        const vol = o.vol == null ? 0.15 : o.vol;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t0 + Math.min(o.attack || 0.005, dur * 0.5));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        let out = g;
        if (o.pan && ctx.createStereoPanner) {
          const p = ctx.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1);
          g.connect(p); out = p;
        }
        out.connect(o.bus || this.sfxBus);
        osc.start(t0);
        osc.stop(t0 + dur + 0.06);
      } catch (e) { /* noop */ }
    },
    noise(o) {
      const ctx = this.ctx;
      if (!ctx || this.muted || !this.noiseBuf) return;
      try {
        const t0 = ctx.currentTime + (o.delay || 0);
        const dur = o.dur || 0.08;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        src.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = o.type || 'lowpass';
        f.frequency.setValueAtTime(o.freq || 1000, t0);
        if (o.endFreq) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.endFreq), t0 + dur);
        f.Q.value = o.q == null ? 0.8 : o.q;
        const g = ctx.createGain();
        const vol = o.vol == null ? 0.08 : o.vol;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t0 + Math.min(o.attack || 0.004, dur * 0.5));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(f); f.connect(g); g.connect(o.bus || this.sfxBus);
        src.start(t0, Math.random() * 1.2, dur + 0.06);
      } catch (e) { /* noop */ }
    },

    /* 효과음 */
    click(combo) {
      if (!this.ctx) return;
      // 콤보가 올라갈수록 미세하게 피치 업 (최대 +7.2반음)
      const c = clamp((combo || 1) - 1, 0, 16);
      const f = 540 * Math.pow(2, (c * 0.45) / 12);
      this.tone({ freq: f, end: f * 0.56, type: 'triangle', dur: 0.055, vol: 0.14 });
      // 경쾌한 팝/틱: 한 옥타브 위 짧은 사인 + 고역 노이즈
      this.tone({ freq: f * 2.02, end: f * 1.5, type: 'sine', dur: 0.032, vol: 0.045 + Math.min(c, 10) * 0.003 });
      this.noise({ dur: 0.018, vol: 0.036, type: 'highpass', freq: 2600 + Math.min(c, 12) * 90 });
      if (state.owned.has('coffee')) {
        this.tone({ freq: 1900 + Math.random() * 320, type: 'sine', dur: 0.04, vol: 0.045 });
      }
    },
    comboMilestone(level) {
      if (!this.ctx) return;
      const base = 880 * Math.pow(2, Math.min(Math.max(level || 1, 1) - 1, 4) / 12);
      this.tone({ freq: base, type: 'triangle', dur: 0.09, vol: 0.075 });
      this.tone({ freq: base * 1.5, type: 'triangle', dur: 0.14, vol: 0.07, delay: 0.055 });
    },
    crit() {
      this.tone({ freq: 360, end: 75, type: 'sawtooth', dur: 0.26, vol: 0.11 });
      this.tone({ freq: 190, end: 60, type: 'square', dur: 0.24, vol: 0.06 });
      this.noise({ dur: 0.14, vol: 0.06, type: 'bandpass', freq: 900, endFreq: 300, q: 1.4 });
    },
    buy() {
      this.tone({ freq: 660, type: 'square', dur: 0.06, vol: 0.06 });
      this.tone({ freq: 880, type: 'square', dur: 0.07, vol: 0.06, delay: 0.06 });
      this.tone({ freq: 1320, type: 'triangle', dur: 0.14, vol: 0.1, delay: 0.12 });
      this.tone({ freq: 1760, type: 'sine', dur: 0.18, vol: 0.05, delay: 0.18 });
    },
    deny() {
      this.tone({ freq: 150, end: 100, type: 'square', dur: 0.09, vol: 0.08 });
    },
    uiTick() {
      this.tone({ freq: 880, end: 1100, type: 'sine', dur: 0.05, vol: 0.06 });
    },
    bounce() {
      this.tone({ freq: 1080, type: 'sine', dur: 0.022, vol: 0.024 });
    },
    corner() {
      [784, 988, 1319, 1568].forEach((f, i) => this.tone({ freq: f, type: 'triangle', dur: 0.12, vol: 0.08, delay: i * 0.055 }));
    },
    kakao() {
      this.tone({ freq: 1046, type: 'sine', dur: 0.06, vol: 0.075 });
      this.tone({ freq: 1318, type: 'triangle', dur: 0.12, vol: 0.085, delay: 0.07 });
    },
    carrot() {
      this.tone({ freq: 620, end: 980, type: 'sine', dur: 0.09, vol: 0.085 });
      this.tone({ freq: 980, end: 740, type: 'sine', dur: 0.09, vol: 0.055, delay: 0.075 });
    },
    news() {
      this.tone({ freq: 880, type: 'sine', dur: 0.1, vol: 0.06 });
      this.tone({ freq: 1175, type: 'sine', dur: 0.16, vol: 0.055, delay: 0.1 });
    },
    shred() {
      this.noise({ dur: 0.78, vol: 0.1, type: 'bandpass', freq: 1100, endFreq: 260, q: 1.8, attack: 0.03 });
      this.tone({ freq: 78, end: 54, type: 'sawtooth', dur: 0.74, vol: 0.05, attack: 0.04 });
    },
    lucky() {
      [523, 659, 784, 1046, 1319].forEach((f, i) => this.tone({ freq: f, type: 'triangle', dur: 0.16, vol: 0.085, delay: i * 0.06 }));
      this.noise({ dur: 0.5, vol: 0.03, type: 'highpass', freq: 5200, delay: 0.1 });
    },
    tradeGood() {
      this.tone({ freq: 1319, type: 'triangle', dur: 0.08, vol: 0.075 });
      this.tone({ freq: 1661, type: 'triangle', dur: 0.09, vol: 0.075, delay: 0.07 });
      this.tone({ freq: 2093, type: 'sine', dur: 0.16, vol: 0.06, delay: 0.14 });
    },
    tradeBad() {
      this.tone({ freq: 300, end: 190, type: 'square', dur: 0.17, vol: 0.06 });
    },
    quizOk() {
      [523, 659, 784].forEach((f, i) => this.tone({ freq: f, type: 'triangle', dur: 0.13, vol: 0.08, delay: i * 0.07 }));
    },
    quizNo() {
      this.tone({ freq: 220, end: 140, type: 'square', dur: 0.16, vol: 0.07 });
    },
    popupDing() {
      this.tone({ freq: 988, type: 'sine', dur: 0.12, vol: 0.055 });
      this.tone({ freq: 1318, type: 'sine', dur: 0.14, vol: 0.04, delay: 0.09 });
    },
    meditate() {
      this.tone({ freq: 660, type: 'sine', dur: 0.9, vol: 0.05, attack: 0.02 });
      this.tone({ freq: 1320, type: 'sine', dur: 0.5, vol: 0.02, attack: 0.02 });
    },
    breath() {
      this.noise({ dur: 0.42, vol: 0.03, type: 'bandpass', freq: 520, endFreq: 980, q: 0.9, attack: 0.12 });
    },
    overtimeAlert() {
      this.tone({ freq: 392, end: 330, type: 'triangle', dur: 0.3, vol: 0.055, attack: 0.04 });
      this.tone({ freq: 330, end: 262, type: 'triangle', dur: 0.36, vol: 0.045, attack: 0.04, delay: 0.3 });
    },
    leaveReady() {
      [523, 659, 784, 1046, 1319, 1568].forEach((f, i) => this.tone({ freq: f, type: 'triangle', dur: 0.2, vol: 0.09, delay: i * 0.07 }));
      this.tone({ freq: 262, type: 'sine', dur: 0.6, vol: 0.08, delay: 0.42 });
    },
    cut() {
      // '탁!' 하고 노트북 덮는 소리
      this.noise({ dur: 0.1, vol: 0.26, type: 'lowpass', freq: 1400, endFreq: 240, q: 0.7 });
      this.tone({ freq: 150, end: 52, type: 'sine', dur: 0.17, vol: 0.3 });
    },

    /* 로파이 노동요 + 빗소리 */
    startLofi() {
      const ctx = this.init();
      if (!ctx || this.lofi) return;
      this.resume();
      try {
        const bus = ctx.createGain();
        bus.gain.value = 0.0001;
        bus.connect(this.ambBus);
        bus.gain.setTargetAtTime(0.9, ctx.currentTime + 0.1, 0.7);

        // 빗소리 (루프 노이즈 + 필터)
        const rain = ctx.createBufferSource();
        rain.buffer = this.noiseBuf; rain.loop = true;
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 480;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2300;
        const rg = ctx.createGain(); rg.gain.value = 0.042;
        rain.connect(hp); hp.connect(lp); lp.connect(rg); rg.connect(bus);
        rain.start();

        // 아주 약한 바이닐 잡음
        const vin = ctx.createBufferSource();
        vin.buffer = this.noiseBuf; vin.loop = true;
        const vbp = ctx.createBiquadFilter(); vbp.type = 'bandpass'; vbp.frequency.value = 4200; vbp.Q.value = 2;
        const vg = ctx.createGain(); vg.gain.value = 0.006;
        vin.connect(vbp); vbp.connect(vg); vg.connect(bus);
        vin.start(0, 0.6);

        const chords = [
          { notes: [65, 69, 72, 76], bass: 41 }, // Fmaj7
          { notes: [69, 72, 76, 79], bass: 45 }, // Am7
          { notes: [62, 65, 69, 72], bass: 38 }, // Dm7
          { notes: [67, 71, 74, 77], bass: 43 }  // G7
        ];
        const arp = [0, 1, 2, 3, 2, 1, 2, 3];
        const stepDur = 60 / 74 / 2; // 74 BPM 8분음표
        const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
        const lofi = { bus, sources: [rain, vin], step: 0, nextTime: ctx.currentTime + 0.25, timer: 0 };
        lofi.tick = () => {
          if (!this.lofi) return;
          const now = ctx.currentTime;
          while (lofi.nextTime < now + 0.22) {
            const at = lofi.nextTime - now;
            const ch = chords[Math.floor(lofi.step / 8) % 4];
            const s = lofi.step % 8;
            // 아르페지오 (부드러운 트라이앵글)
            const n = ch.notes[arp[s]];
            this.tone({ freq: midi(n), type: 'triangle', dur: 0.55, vol: 0.05, delay: at, bus, attack: 0.02 });
            this.tone({ freq: midi(n + 12), type: 'sine', dur: 0.4, vol: 0.016, delay: at, bus, attack: 0.02 });
            if (s === 0 || s === 4) {
              this.tone({ freq: midi(ch.bass), type: 'sine', dur: 0.72, vol: 0.11, delay: at, bus, attack: 0.02 });
              this.tone({ freq: 120, end: 46, type: 'sine', dur: 0.17, vol: 0.15, delay: at, bus });
            }
            if (s % 2 === 1) this.noise({ dur: 0.03, vol: 0.018, type: 'highpass', freq: 6200, delay: at, bus });
            lofi.step++;
            lofi.nextTime += stepDur;
          }
        };
        lofi.timer = setInterval(lofi.tick, 55);
        this.lofi = lofi;
      } catch (e) { /* noop */ }
    },
    stopLofi() {
      if (!this.lofi) return;
      const l = this.lofi;
      this.lofi = null;
      clearInterval(l.timer);
      l.sources.forEach((s) => { try { s.stop(); } catch (e) { /* noop */ } });
      try { l.bus.disconnect(); } catch (e) { /* noop */ }
    },

    /* 엔딩: 잔잔한 음악 상자 멜로디 */
    startEndingMelody() {
      const ctx = this.init();
      if (!ctx) return;
      this.resume();
      this.stopEndingMelody();
      if (this.muted) {
        // 음소거 상태라도 스케줄러는 돌려 둔다 (해제 시 바로 들리도록)
      }
      try {
        const bus = ctx.createGain();
        bus.gain.value = 0.0001;
        bus.connect(this.endingBus);
        bus.gain.setTargetAtTime(0.9, ctx.currentTime + 0.25, 0.5);
        // 공간감용 피드백 딜레이
        const delay = ctx.createDelay(1.2); delay.delayTime.value = 0.36;
        const fb = ctx.createGain(); fb.gain.value = 0.3;
        const wet = ctx.createGain(); wet.gain.value = 0.28;
        bus.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(this.endingBus);

        const seq = [
          { notes: [65, 69, 72, 76], bass: 41 }, // Fmaj7
          { notes: [64, 67, 71, 76], bass: 40 }, // Em7
          { notes: [62, 65, 69, 72], bass: 38 }, // Dm7
          { notes: [60, 64, 67, 71], bass: 36 }, // Cmaj7
          { notes: [65, 69, 72, 77], bass: 41 }, // Fmaj7
          { notes: [67, 71, 74, 77], bass: 43 }, // G7
          { notes: [64, 67, 72, 76], bass: 40 }, // C/E
          { notes: [60, 64, 67, 72], bass: 36 }  // C
        ];
        const pattern = [0, 1, 2, 3, 2, 3, 1, 2];
        const stepDur = 0.44;
        const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
        const mel = { bus, step: 0, nextTime: ctx.currentTime + 0.32, timer: 0 };
        mel.tick = () => {
          if (this.melody !== mel) return;
          const now = ctx.currentTime;
          while (mel.nextTime < now + 0.3) {
            const at = mel.nextTime - now;
            const bar = Math.floor(mel.step / 8) % seq.length;
            const ch = seq[bar];
            const s = mel.step % 8;
            const n = ch.notes[pattern[s]];
            this.tone({ freq: midi(n + 12), type: 'triangle', dur: 0.85, vol: 0.052, delay: at, bus, attack: 0.012 });
            this.tone({ freq: midi(n + 24), type: 'sine', dur: 0.5, vol: 0.012, delay: at, bus, attack: 0.01 });
            if (s === 0) {
              this.tone({ freq: midi(ch.bass), type: 'sine', dur: 1.5, vol: 0.075, delay: at, bus, attack: 0.03 });
            }
            mel.step++;
            mel.nextTime += stepDur;
          }
        };
        mel.timer = setInterval(mel.tick, 60);
        this.melody = mel;
      } catch (e) { /* noop */ }
    },
    stopEndingMelody() {
      if (!this.melody) return;
      const m = this.melody;
      this.melody = null;
      clearInterval(m.timer);
      try { m.bus.disconnect(); } catch (e) { /* noop */ }
    }
  };

  /* ======================================================================
     작은 유틸 동작
     ====================================================================== */
  /* 진동(Haptics) — navigator.vibrate 지원 기기(안드로이드 Chrome 등)에서만 동작, 미지원 브라우저는 조용히 skip */
  const Haptics = {
    supported: (function () {
      try { return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'; } catch (e) { return false; }
    })(),
    enabled: true,
    busyUntil: 0,
    pulse(pattern, force) {
      if (!this.enabled || !this.supported) return false;
      const now = performance.now();
      if (!force && now < this.busyUntil) return false; // 진행 중인 패턴을 다음 타격이 끊지 않도록
      const arr = Array.isArray(pattern) ? pattern : [pattern];
      let total = 0;
      for (let i = 0; i < arr.length; i++) total += arr[i];
      try {
        const ok = navigator.vibrate(arr.length === 1 ? arr[0] : arr);
        if (ok !== false) this.busyUntil = now + Math.max(total, 16) + 10;
        return ok !== false;
      } catch (e) { return false; }
    },
    click(combo) {
      if (combo >= 10 && combo % 10 === 0) return this.pulse([15, 25, 18]); // 10·20·30연타 마일스톤
      if (combo >= 2) return this.pulse(18);                                // 빠른 연타
      return this.pulse(12);                                                // 일반 클릭
    },
    buy() { return this.pulse([12, 20, 12], true); },
    clear() { return this.pulse([25, 40, 25, 40, 60], true); }
  };

  const COMBO_WINDOW = 480;   // ms — 이 간격 안에 다시 누르면 콤보 유지
  const COMBO_MAX = 99;
  const REDUCED_MOTION = (function () {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  })();
  const COMBO_COLORS = [
    ['#ffb37a', '#ffd9b8', '#ffffff'],
    ['#ff9f43', '#ffd166', '#fff3d6'],
    ['#ff5a1f', '#ff8a3d', '#ffd166'],
    ['#ff2d55', '#ff5a1f', '#ffd166', '#ffffff']
  ];
  const RIPPLE_BG = [
    'radial-gradient(circle, rgba(255,255,255,.42) 0%, rgba(255,255,255,.12) 55%, rgba(255,255,255,0) 72%)',
    'radial-gradient(circle, rgba(255,196,110,.55) 0%, rgba(255,160,70,.18) 55%, rgba(255,160,70,0) 72%)',
    'radial-gradient(circle, rgba(255,130,70,.62) 0%, rgba(255,90,31,.22) 55%, rgba(255,90,31,0) 72%)',
    'radial-gradient(circle, rgba(255,90,110,.7) 0%, rgba(255,150,60,.25) 55%, rgba(255,150,60,0) 72%)'
  ];
  function comboHeat(c) { return c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1 : 0; }

  const MAX_CARDS = 10;
  const STAGE_MODS = {
    mon: { clickMult: 1, cpsMult: 1, critChance: 0.18, startCard: 0, startTicker: false },
    tue: { clickMult: 1.25, cpsMult: 1.15, critChance: 0.22, startCard: 1, startTicker: false },
    wed: { clickMult: 1.15, cpsMult: 1.25, critChance: 0.34, startCard: 1, startTicker: true },
    thu: { clickMult: 1.2, cpsMult: 1.5, critChance: 0.24, startCard: 2, startTicker: true },
    fri: { clickMult: 1.5, cpsMult: 1.4, critChance: 0.28, startCard: 2, startTicker: true },
    sat: { clickMult: 1.6, cpsMult: 1.6, critChance: 0.36, startCard: 3, startTicker: true }
  };
  const UP_BENEFIT = {
    card: { ko: '카드 +1 · 전체 배수 +0.5×', en: '+1 card · +0.5× mult' },
    title: { ko: '클릭 +1 · 초당 +2', en: 'Click +1 · +2/s' },
    popup: { ko: '크리티컬 ×7 · 클릭 +2', en: 'Crit ×7 · Click +2' },
    cps: { ko: '초당 표시 · 전체 ×1.1', en: 'CPS HUD · All ×1.1' },
    coffee: { ko: '클릭 ×2 · 수혈팩 장착', en: 'Click ×2 · IV drip' },
    news: { ko: '속보 티커 · 클릭 +3', en: 'Ticker · Click +3' },
    kakao: { ko: '단톡 폭주 · 전체 ×1.15', en: 'Chat flood · All ×1.15' },
    carrot: { ko: '당근 폭격 · 클릭 +4', en: 'Karrot ping · Click +4' },
    roulette: { ko: '룰렛 자동 · 클릭 +5', en: 'Auto wheel · Click +5' },
    lofi: { ko: '로파이 비트 · 전체 ×1.2', en: 'Lo-fi · All ×1.2' },
    stock: { ko: '주식 도박 · 클릭 +6', en: 'Stocks · Click +6' },
    security: { ko: '보안 퀴즈 · 전체 ×1.25', en: 'Popups · All ×1.25' },
    meditate: { ko: '클릭 ×2 · 배속 명상', en: 'Click ×2 · 2× zen' },
    shredder: { ko: '문서 파쇄 · 클릭 +10', en: 'Shredder · Click +10' },
    lucky: { ko: '럭키박스 · 전체 ×1.3', en: 'Lucky box · All ×1.3' },
    overtime: { ko: '클릭 ×1.5 · 폭주 피버', en: 'Click ×1.5 · Fever' },
    leave: { ko: '지금 바로 클리어!', en: 'Instant clear!' }
  };
  const UP_CLICK_FLAT = { title: 1, popup: 2, news: 3, carrot: 4, roulette: 5, stock: 6, shredder: 10 };
  const UP_GLOBAL_MULT = { cps: 1.1, kakao: 1.15, lofi: 1.2, security: 1.25, lucky: 1.3 };

  function cardCost(base) {
    return Math.round(base * Math.pow(1.65, state.cardCount));
  }
  function effectiveCost(u) {
    return u.id === 'card' ? cardCost(u.cost) : u.cost;
  }
  function stageMod() {
    return STAGE_MODS[currentStage.key] || STAGE_MODS.mon;
  }
  function currentClickPower() { return state.clickPower; }
  function recomputeClickPower() {
    const mod = stageMod();
    let mult = (1 + state.cardCount * 0.5);
    Object.keys(UP_GLOBAL_MULT).forEach((id) => {
      if (state.owned.has(id)) mult *= UP_GLOBAL_MULT[id];
    });
    state.globalMult = Math.round(mult * 100) / 100;

    let flat = 1;
    Object.keys(UP_CLICK_FLAT).forEach((id) => {
      if (state.owned.has(id)) flat += UP_CLICK_FLAT[id];
    });
    let clickMult = mod.clickMult;
    if (state.owned.has('coffee')) clickMult *= 2;
    if (state.owned.has('meditate')) clickMult *= 2;
    if (state.owned.has('overtime')) clickMult *= 1.5;
    state.clickPower = Math.max(1, Math.round(flat * clickMult * state.globalMult));

    // CPS에도 카드/전역 배수 + 요일 보정 적용
    let baseCps = 0;
    const list = currentUpgrades();
    for (let i = 0; i < list.length; i++) {
      const u = list[i];
      if (u.final || !u.cps) continue;
      if (u.id === 'card') baseCps += u.cps * state.cardCount;
      else if (state.owned.has(u.id)) baseCps += u.cps;
    }
    state.cps = Math.round(baseCps * state.globalMult * mod.cpsMult * 10) / 10;
  }

  /* 팝업 (떠오르는 숫자) — 클릭 팝은 살짝 랜덤한 각도·크기로 통통 튀며 상승 */
  function spawnPopAt(x, y, text, cls, opts) {
    if (els.clickPops.childElementCount > 60) return; // 폭주하는 연타·위젯에서 DOM 상한
    const s = document.createElement('span');
    const o = opts || {};
    s.className = 'pop ' + (cls || '');
    s.textContent = text;
    s.style.left = clamp(x, 28, window.innerWidth - 28) + 'px';
    s.style.top = clamp(y, 34, window.innerHeight - 34) + 'px';
    if (o.juice) {
      s.style.setProperty('--rot', rand(-13, 13).toFixed(1) + 'deg');
      s.style.setProperty('--dx', rand(-22, 22).toFixed(1) + 'px');
      s.style.setProperty('--sc', rand(0.9, 1.24).toFixed(2));
    } else if (o.scale) {
      s.style.setProperty('--sc', o.scale);
    }
    els.clickPops.appendChild(s);
    setTimeout(() => { s.remove(); }, (cls && cls.indexOf('crit') >= 0) ? 1100 : (o.ttl || 920));
  }
  function gainBonus(amount, opts) {
    amount = Math.max(1, Math.round(amount));
    state.dopamine += amount;
    state.earned += amount;
    if (opts && opts.x != null) {
      spawnPopAt(opts.x + rand(-8, 8), opts.y + rand(-4, 4), opts.text || ('+' + fmt(amount)), opts.cls || 'bonus');
    }
  }

  /* 배너 */
  let bannerTimer = 0;
  function showBanner(text, icon, opts) {
    opts = opts || {};
    els.banner.innerHTML = (icon ? '<span>' + icon + '</span>' : '') + '<span>' + esc(text) + '</span>';
    els.banner.classList.toggle('is-green', !!opts.green);
    els.banner.classList.remove('is-show');
    void els.banner.offsetWidth;
    els.banner.classList.add('is-show');
    if (bannerTimer) { clearTimeout(bannerTimer); timeouts.delete(bannerTimer); }
    bannerTimer = later(() => { els.banner.classList.remove('is-show'); }, opts.ms || 2000);
  }

  /* 토스트 */
  let toastTimer = 0;
  function showToast(text, ms) {
    els.toast.textContent = text;
    els.toast.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toast.classList.remove('is-show'); }, ms || 2600);
  }

  /* ======================================================================
     HUD · 시계 · 링
     ====================================================================== */
  let lastShownDop = -1;
  let lastCpsText = '';
  let lastClockText = '';
  let lastAffordKey = '';
  let lastRingProg = -1;
  const RING_C = 2 * Math.PI * 101;

  function updateHud(force) {
    const dInt = Math.floor(state.dopamine);
    if (force || dInt !== lastShownDop) {
      lastShownDop = dInt;
      els.dopNum.textContent = fmt(dInt);
    }
    if (els.hudPower) {
      els.hudPower.textContent = '클릭 +' + fmt(state.clickPower) + ' · 배수 ×' + (Math.round(state.globalMult * 100) / 100);
    }
    if (state.owned.has('cps') || state.cps > 0) {
      if (els.cpsRow.hidden) els.cpsRow.hidden = false;
      const txt = tf('cpsText', { n: fmtCps(state.cps) });
      if (txt !== lastCpsText) { lastCpsText = txt; els.cpsText.textContent = txt; }
    } else if (!els.cpsRow.hidden) {
      els.cpsRow.hidden = true;
    }
  }
  function bumpHud() {
    els.dopNum.classList.remove('is-bump');
    void els.dopNum.offsetWidth;
    els.dopNum.classList.add('is-bump');
  }
  function setClockText(txt) {
    if (txt === lastClockText) return;
    lastClockText = txt;
    els.clockTime.textContent = txt;
  }
  function clockProgress() {
    if (state.leaveReady) return 1;
    if (state.phase === 'start') return 0;
    return clamp(state.elapsedMs / 1000 / currentStage.clockTotalSec, 0, 0.999);
  }
  function clockTextAt(st, p) {
    if (p >= 1) return st.endText;
    const pad2 = (n) => String(n).padStart(2, '0');
    const spanMin = st.endMin - st.startMin;
    if (!st.withSeconds) {
      const tmin = st.startMin + Math.floor(spanMin * p);
      return pad2(Math.floor(tmin / 60)) + ':' + pad2(tmin % 60);
    }
    const spanSec = spanMin * 60;
    const tsec = st.startMin * 60 + Math.floor(spanSec * p);
    return pad2(Math.floor(tsec / 3600)) + ':' + pad2(Math.floor((tsec % 3600) / 60)) + ':' + pad2(tsec % 60);
  }
  function updateClockDisplay() {
    if (state.phase === 'ending') return;
    if (state.leaveReady) { setClockText(currentStage.endText); return; }
    setClockText(clockTextAt(currentStage, clockProgress()));
  }
  function updateRing(force) {
    const p = clockProgress();
    if (force || Math.abs(p - lastRingProg) > 0.0012) {
      lastRingProg = p;
      els.ringFg.style.strokeDasharray = RING_C.toFixed(2);
      els.ringFg.style.strokeDashoffset = (RING_C * (1 - p)).toFixed(2);
    }
  }
  function updateChaosStage() {
    const n = countChaos();
    let stage = 0;
    if (n >= 13) stage = 4; else if (n >= 9) stage = 3; else if (n >= 5) stage = 2; else if (n >= 1) stage = 1;
    if (els.app.dataset.chaos !== String(stage)) els.app.dataset.chaos = String(stage);
  }
  function countChaos() {
    let n = 0;
    state.owned.forEach((id) => { if (id !== FINAL_ID) n++; });
    return n;
  }

  /* ======================================================================
     업그레이드 독
     ====================================================================== */
  function dockVisibleCount() {
    if (window.innerWidth >= 760) return 4;
    return window.innerHeight <= 700 ? 3 : 4;
  }
  function visibleUpgrades() {
    return currentUpgrades().filter((u) => {
      if (u.id === 'card') return state.cardCount < MAX_CARDS;
      return !state.owned.has(u.id);
    }).slice(0, dockVisibleCount());
  }
  function updateDockHeader() {
    const n = countChaos();
    if (els.dockCount) els.dockCount.textContent = tf('dockCount', { n: n, t: CHAOS_TOTAL });
    if (els.dockProgress) els.dockProgress.style.width = ((n / CHAOS_TOTAL) * 100).toFixed(1) + '%';
  }
  function renderDock(newId) {
    const vis = visibleUpgrades();
    els.dockList.innerHTML = '';
    vis.forEach((u) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.id = u.id;
      const cost = effectiveCost(u);
      const aff = state.dopamine >= cost;
      const isCard = u.id === 'card';
      const lvTag = isCard ? '<span class="up-lv">' + state.cardCount + '/' + MAX_CARDS + '</span>' : '';
      const benefit = UP_BENEFIT[u.id] ? '<span class="up-benefit">' + esc(UP_BENEFIT[u.id][lang]) + '</span>' : '';
      card.className = 'up-card' + (u.final ? ' is-final' : '') + (u.id === newId ? ' is-new' : '') + (aff ? ' is-afford' : ' is-locked');
      card.innerHTML =
        '<span class="up-ico" style="background:' + u.bg + '">' + u.icon + '</span>' +
        '<span class="up-text"><span class="up-name">' + esc(u.name[lang]) + lvTag + '</span>' +
        '<span class="up-desc">' + esc(u.desc[lang]) + '</span>' + benefit + '</span>' +
        '<span class="up-cost"><b>' + fmt(cost) + '</b><small>' + esc(t('costUnit')) + '</small></span>';
      card.addEventListener('click', () => tryBuy(u.id, card));
      els.dockList.appendChild(card);
    });
    updateDockHeader();
    lastAffordKey = '';
    refreshMetrics();
    later(refreshMetrics, 560);
  }
  function updateAffordability() {
    if (!els.dock.classList.contains('is-open')) return;
    const vis = visibleUpgrades();
    let key = '';
    for (let i = 0; i < vis.length; i++) key += state.dopamine >= effectiveCost(vis[i]) ? '1' : '0';
    key += '|' + vis.map((u) => u.id + (u.id === 'card' ? state.cardCount : '')).join(',');
    if (key === lastAffordKey) return;
    lastAffordKey = key;
    const cards = els.dockList.children;
    for (let i = 0; i < cards.length && i < vis.length; i++) {
      const aff = state.dopamine >= effectiveCost(vis[i]);
      cards[i].classList.toggle('is-afford', aff);
      cards[i].classList.toggle('is-locked', !aff);
    }
  }

  /* ---- 강화 시트 드로어 + 플로팅 버튼 알림 ---- */
  function dockIsOpen() { return els.dock.classList.contains('is-open'); }
  function setDockOpen(open, opts) {
    opts = opts || {};
    if (open) {
      if (state.phase !== 'playing' || state.leaveReady || dockIsOpen()) return;
      renderDock(null);
      els.dock.classList.add('is-open');
      els.dock.setAttribute('aria-hidden', 'false');
      els.app.dataset.dock = 'open';
      els.upFab.setAttribute('aria-expanded', 'true');
      try { window.dispatchEvent(new CustomEvent('mc-dock-open')); } catch (e) { /* noop */ }
      refreshMetrics();
      later(refreshMetrics, 560);
      if (!opts.silent) Sound.uiTick();
    } else {
      els.app.dataset.dock = 'closed';
      els.upFab.setAttribute('aria-expanded', 'false');
      if (!dockIsOpen()) return;
      els.dock.classList.remove('is-open');
      els.dock.setAttribute('aria-hidden', 'true');
      refreshMetrics();
      later(refreshMetrics, 560);
      if (!opts.silent) Sound.uiTick();
    }
  }

  let dockAlertKey = null;
  let dockNewTimer = 0;
  let dockPingTimer = 0;
  function affordableUpgrades() {
    return currentUpgrades().filter((u) => {
      if (u.id === 'card') return state.cardCount < MAX_CARDS && state.dopamine >= effectiveCost(u);
      return !state.owned.has(u.id) && state.dopamine >= u.cost;
    });
  }
  function resetDockAlert() {
    dockAlertKey = null;
    if (dockNewTimer) { clearTimeout(dockNewTimer); dockNewTimer = 0; }
    if (dockPingTimer) { clearTimeout(dockPingTimer); dockPingTimer = 0; }
    if (els.upFab) {
      els.upFab.classList.remove('is-alert', 'is-ping');
      els.upFab.setAttribute('aria-expanded', 'false');
      els.upFab.setAttribute('aria-label', t('upFabAria'));
    }
    if (els.upFabBadge) { els.upFabBadge.hidden = true; els.upFabBadge.textContent = '0'; }
    if (els.upFabNew) { els.upFabNew.hidden = true; els.upFabNew.classList.remove('is-show'); }
  }
  function updateDockAlert(force) {
    const fab = els.upFab;
    if (!fab) return;
    const active = state.phase === 'playing' && !state.leaveReady;
    const aff = active ? affordableUpgrades() : [];
    const key = aff.map((u) => u.id).join(',');
    if (!force && key === dockAlertKey) return;
    const prevKey = dockAlertKey;
    const prevIds = prevKey ? prevKey.split(',') : [];
    const fresh = (active && prevKey !== null) ? aff.filter((u) => prevIds.indexOf(u.id) < 0) : [];
    dockAlertKey = key;
    const n = aff.length;
    fab.classList.toggle('is-alert', n > 0);
    fab.classList.toggle('is-hidden', !active);
    if (els.upFabBadge) {
      els.upFabBadge.hidden = n === 0;
      els.upFabBadge.textContent = n > 99 ? '99+' : String(n);
    }
    fab.setAttribute('aria-label', n > 0 ? tf('upFabAriaN', { n: n }) : t('upFabAria'));
    if (!active) {
      if (dockNewTimer) { clearTimeout(dockNewTimer); dockNewTimer = 0; }
      if (dockPingTimer) { clearTimeout(dockPingTimer); dockPingTimer = 0; }
      fab.classList.remove('is-ping');
      if (els.upFabNew) { els.upFabNew.hidden = true; els.upFabNew.classList.remove('is-show'); }
      return;
    }
    if (fresh.length && !dockIsOpen()) {
      fab.classList.remove('is-ping');
      void fab.offsetWidth;
      fab.classList.add('is-ping');
      if (dockPingTimer) clearTimeout(dockPingTimer);
      dockPingTimer = setTimeout(() => { dockPingTimer = 0; fab.classList.remove('is-ping'); }, 760);
      if (els.upFabNew) {
        els.upFabNew.hidden = false;
        els.upFabNew.classList.remove('is-show');
        void els.upFabNew.offsetWidth;
        els.upFabNew.classList.add('is-show');
        if (dockNewTimer) clearTimeout(dockNewTimer);
        dockNewTimer = setTimeout(() => {
          dockNewTimer = 0;
          els.upFabNew.classList.remove('is-show');
          els.upFabNew.hidden = true;
        }, 1700);
      }
    }
  }

  /* ======================================================================
     게임 진행
     ====================================================================== */
  function startGame() {
    state.phase = 'playing';
    state.elapsedMs = 0;
    state.lastClickAt = 0;
    state.combo = 0;
    hideComboBadge();
    els.app.dataset.phase = 'playing';
    const mod = stageMod();
    if (mod.startCard > 0) {
      state.cardCount = mod.startCard;
      state.owned.add('card');
      for (let i = 0; i < mod.startCard; i++) spawnCard();
    }
    if (mod.startTicker) {
      state.owned.add('news');
      els.ticker.hidden = false;
      els.newsBadgeText.textContent = t('newsBadge');
      els.app.classList.add('has-ticker');
      buildTicker();
    }
    recomputeClickPower();
    updateChaosStage();
    updateTitle();
    setDockOpen(false, { silent: true });
    renderDock(null);
    updateDockAlert(true);
    updateHud(true);
    refreshMetrics();
    later(refreshMetrics, 560);
    updateClockDisplay();
    updateRing(true);
    if (currentStage.key !== 'mon') {
      const twist = {
        tue: '🔥 화요일 특전: 기본 카드 1장 + 클릭 ×1.25!',
        wed: '📰 수요일 특전: 속보 LIVE + 크리티컬 34%!',
        thu: '⚡ 목요일 특전: 카드 2장 + 초당 멍 ×1.5!',
        fri: '🎉 금요일 특전: 골든 클릭 ×1.5 + 카드 2장!',
        sat: '👑 토요일 보스: 카드 3장 + 초고속 혼돈 ×1.6!'
      }[currentStage.key];
      if (twist) showBanner(twist, '✨', { ms: 2600 });
    }
  }

  function tryBuy(id, cardEl) {
    const u = upById(id);
    if (!u || state.phase !== 'playing' || state.leaveReady) return;
    if (id === 'card' ? state.cardCount >= MAX_CARDS : state.owned.has(id)) return;
    const cost = effectiveCost(u);
    if (state.dopamine < cost) {
      Sound.deny();
      if (cardEl) {
        cardEl.classList.remove('is-denied');
        void cardEl.offsetWidth;
        cardEl.classList.add('is-denied');
        later(() => cardEl.classList.remove('is-denied'), 350);
      }
      showBanner(t('notEnough'), '💸', { ms: 1300 });
      return;
    }
    state.dopamine -= cost;
    state.spent += cost;
    if (id === 'card') {
      state.cardCount += 1;
      state.owned.add('card');
    } else {
      state.owned.add(id);
    }
    recomputeClickPower();
    Sound.buy();
    Haptics.buy();
    updateChaosStage();
    updateHud(true);
    if (id === FINAL_ID) { onLeaveUnlocked(); return; }
    const list = currentUpgrades();
    const idx = list.findIndex((x) => x.id === id);
    let nextU = null;
    for (let i = idx + 1; i < list.length; i++) {
      if (!state.owned.has(list[i].id)) { nextU = list[i]; break; }
    }
    renderDock(id === 'card' ? 'card' : (nextU ? nextU.id : null));
    updateDockAlert(false);
    onUpgradeUnlocked(u);
  }

  function onUpgradeUnlocked(u) {
    switch (u.id) {
      case 'title':
        updateTitle();
        setFavicon('title');
        showBanner(tpl(t('tabChange'), { title: sv(currentStage.tabTitle) }), '📑', { ms: 2400 });
        Sound.news();
        break;
      case 'coffee':
        els.workBtn.classList.add('is-coffee');
        els.btnCup.hidden = false;
        els.coffeeIv.hidden = false;
        refreshMetrics();
        later(refreshMetrics, 520);
        showBanner(tf('unlocked', { name: u.name[lang] }), u.icon);
        Sound.news();
        break;
      case 'cps':
        updateHud(true);
        showBanner(tf('unlocked', { name: u.name[lang] }), u.icon);
        break;
      case 'news':
        els.ticker.hidden = false;
        els.newsBadgeText.textContent = t('newsBadge');
        els.app.classList.add('has-ticker');
        buildTicker();
        refreshMetrics();
        showBanner(tf('unlocked', { name: u.name[lang] }), u.icon);
        Sound.news();
        break;
      case 'card': spawnCard(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'popup': showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'kakao': spawnKakao(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'carrot': spawnCarrot(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'roulette': spawnRoulette(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'lofi': spawnLofi(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'stock': spawnStock(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'security': spawnSecurity(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'meditate': spawnMeditate(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'shredder': spawnShredder(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'lucky': spawnLucky(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      case 'overtime': spawnOvertime(); showBanner(tf('unlocked', { name: u.name[lang] }), u.icon); break;
      default: showBanner(tf('unlocked', { name: u.name[lang] }), u.icon);
    }
  }

  function onLeaveUnlocked() {
    state.leaveReady = true;
    setDockOpen(false, { silent: true });
    updateDockHeader();
    els.dockList.innerHTML = '';
    updateDockAlert(true);
    els.workBtn.classList.remove('is-coffee');
    els.workBtn.classList.add('is-leave');
    updateWorkBtnLabels();
    els.ringFg.classList.add('is-leave');
    els.btnCup.hidden = true;
    els.coffeeIv.hidden = true;
    els.clockChip.classList.remove('is-warn');
    els.clockWarn.hidden = true;
    els.clockChip.classList.add('is-done');
    setClockText(currentStage.endText);
    els.app.dataset.chaos = '4';
    Sound.leaveReady();
    burstConfetti(metrics.workRect ? metrics.workRect.cx : window.innerWidth / 2, metrics.workRect ? metrics.workRect.cy : window.innerHeight / 2, 28);
    showBanner(sv(currentStage.leaveReady), '🏃', { green: true, ms: 3600 });
    updateRing(true);
    updateHud(true);
    refreshMetrics();
    later(refreshMetrics, 560);
    later(fitWorkLabel, 480);
  }

  let pressTimer = 0;
  function pressFx() {
    els.workBtn.classList.add('is-pressed');
    els.workBtn.classList.remove('is-tapped');
    void els.workBtn.offsetWidth;
    els.workBtn.classList.add('is-tapped');
    if (pressTimer) clearTimeout(pressTimer);
    pressTimer = setTimeout(() => { els.workBtn.classList.remove('is-pressed', 'is-tapped'); }, 310);
  }
  function rippleAt(u, v, heat, power) {
    if (!els.rippleLayer || els.rippleLayer.childElementCount > 10) return;
    const r = document.createElement('span');
    r.className = 'ripple';
    const sz = power ? 88 : 74;
    r.style.left = (clamp(u, 0, 1) * 100).toFixed(1) + '%';
    r.style.top = (clamp(v, 0, 1) * 100).toFixed(1) + '%';
    r.style.width = sz + 'px'; r.style.height = sz + 'px';
    r.style.background = RIPPLE_BG[heat || 0];
    els.rippleLayer.appendChild(r);
    setTimeout(() => r.remove(), 520);
  }

  /* 탭 지점에서 퍼지는 링 + 파티클 */
  function spawnTapRing(x, y, color, power, delay) {
    if (!els.tapFx) return;
    const r = document.createElement('span');
    r.className = 'tap-ring';
    r.style.left = x + 'px'; r.style.top = y + 'px';
    r.style.setProperty('--c', color);
    r.style.setProperty('--pw', String(power || 1));
    if (delay) r.style.animationDelay = delay + 's';
    els.tapFx.appendChild(r);
    setTimeout(() => r.remove(), 560 + (delay ? delay * 1000 : 0));
  }
  function spawnTapSpark(x, y, pal, big) {
    if (!els.tapFx) return;
    const s = document.createElement('span');
    s.className = 'tap-spark';
    const ang = rand(0, Math.PI * 2);
    const dist = big ? rand(26, 58) : rand(16, 38);
    const sz = big ? rand(3, 5.5) : rand(2.5, 4.5);
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.width = sz.toFixed(1) + 'px'; s.style.height = sz.toFixed(1) + 'px';
    s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
    s.style.setProperty('--dy', (Math.sin(ang) * dist - 12).toFixed(1) + 'px');
    s.style.setProperty('--c', pick(pal));
    els.tapFx.appendChild(s);
    setTimeout(() => s.remove(), 540);
  }
  let lastTapFxAt = 0;
  function tapFx(x, y, combo, heat, crit, milestone) {
    if (REDUCED_MOTION || !els.tapFx) return;
    const now = performance.now();
    // 극단적 연타에서도 DOM·애니메이션이 폭주하지 않도록 상한
    if (!milestone && (now - lastTapFxAt < 26 || els.tapFx.childElementCount > 32)) return;
    lastTapFxAt = now;
    const pal = COMBO_COLORS[heat];
    spawnTapRing(x, y, pal[0], crit ? 1.25 : (milestone ? 1.2 : 1), 0);
    if (milestone) {
      spawnTapRing(x, y, pal[2], 1.55, 0.07);
      spawnTapRing(x, y, pal[1], 1.1, 0.15);
    }
    const n = milestone ? 12 : (crit ? 8 : (combo >= 5 ? 4 : 3));
    for (let i = 0; i < n; i++) spawnTapSpark(x, y, pal, milestone);
  }

  /* 버튼·링 컨테이너 미세 흔들림 */
  let shakeTimer = 0;
  let lastShakeAt = 0;
  function shakePlay(big) {
    if (!els.btnWrap || REDUCED_MOTION) return;
    const now = performance.now();
    if (!big && now - lastShakeAt < 60) return;
    lastShakeAt = now;
    els.btnWrap.classList.remove('is-shake', 'is-shake-big');
    void els.btnWrap.offsetWidth;
    els.btnWrap.classList.add(big ? 'is-shake-big' : 'is-shake');
    if (shakeTimer) clearTimeout(shakeTimer);
    shakeTimer = setTimeout(() => { els.btnWrap.classList.remove('is-shake', 'is-shake-big'); shakeTimer = 0; }, big ? 320 : 240);
  }

  /* 콤보 배지 — 버튼 바로 위에 띄워 배치 (버튼 크기에 연동) */
  function positionComboBadge(rect) {
    if (!els.comboBadge) return;
    const r = rect || metrics.workRect;
    if (!r) return;
    els.comboBadge.style.left = Math.round(r.cx) + 'px';
    els.comboBadge.style.top = Math.round(r.top - 8) + 'px';
  }
  let lastBadgeCombo = -1;
  let lastBadgeAt = 0;
  function updateComboBadge(combo, rect) {
    if (!els.comboBadge) return;
    positionComboBadge(rect);
    const now = performance.now();
    if (combo === lastBadgeCombo && now - lastBadgeAt < 45) return;
    lastBadgeCombo = combo;
    lastBadgeAt = now;
    els.comboNum.textContent = 'x' + combo;
    els.comboBadge.dataset.heat = String(comboHeat(combo));
    els.comboBadge.classList.add('is-show');
    els.comboBadge.classList.remove('is-bump');
    void els.comboBadge.offsetWidth;
    els.comboBadge.classList.add('is-bump');
  }
  function hideComboBadge() {
    if (!els.comboBadge) return;
    lastBadgeCombo = -1;
    els.comboBadge.classList.remove('is-show', 'is-bump');
  }

  function doWorkClick(e) {
    const rect = metrics.workRect || els.workBtn.getBoundingClientRect();
    if (!rect) return;
    let x = rect.cx, y = rect.cy;
    if (e && typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
      x = e.clientX; y = e.clientY;
    } else {
      y = rect.cy - 6;
    }
    const now = performance.now();
    const gap = now - state.lastClickAt;
    state.combo = (gap < COMBO_WINDOW) ? Math.min(state.combo + 1, COMBO_MAX) : 1;
    state.lastClickAt = now;
    const combo = state.combo;
    const heat = comboHeat(combo);
    const milestone = combo >= 10 && combo % 10 === 0;
    const crit = state.owned.has('popup') && Math.random() < stageMod().critChance;
    const base = state.clickPower;
    const gain = crit ? base * 7 : base;
    state.dopamine += gain;
    state.earned += gain;
    state.clicks += 1;
    if (crit) state.crits += 1;

    Haptics.click(combo);
    Sound.click(combo);
    if (crit) Sound.crit();
    if (milestone) Sound.comboMilestone(combo / 10);
    pressFx();
    rippleAt((x - rect.left) / rect.width, (y - rect.top) / rect.height, heat, milestone || crit);
    tapFx(x, y, combo, heat, crit, milestone);
    if (milestone) shakePlay(true);
    else if (combo >= 10) shakePlay(false);
    bumpHud();
    if (combo >= 2) updateComboBadge(combo, rect);

    if (state.owned.has('popup')) {
      if (crit) spawnPopAt(x + rand(-6, 6), y - 8, sv(currentStage.critPop), 'crit');
      else spawnPopAt(x + rand(-9, 9), y + rand(-4, 4), '+' + fmt(gain), '', { juice: true });
    }
    if (state.owned.has('coffee')) {
      const cups = Math.min(3, Math.floor(state.clicks / 35));
      if (cups > state.cupsShown) {
        state.cupsShown = cups;
        if (cups === 2) showBanner(sv(currentStage.cup2), '☕', { ms: 2000 });
        if (cups === 3) showBanner(sv(currentStage.cup3), '☕', { ms: 2400 });
      }
    }
  }

  function performWork(e) {
    if (overlayOpen) return;
    Sound.init();
    Sound.resume();
    if (state.phase === 'start') startGame();
    if (state.phase !== 'playing') return;
    if (state.leaveReady) { triggerEnding(); return; }
    doWorkClick(e);
  }

  /* ======================================================================
     메인 프레임 루프
     ====================================================================== */
  let lastTs = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (state.phase !== 'playing') { lastTs = 0; return; }
    if (overlayOpen) { lastTs = ts; return; }
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    dt = clamp(dt, 0, 0.25);
    state.elapsedMs += dt * 1000;
    const inc = state.cps * dt;
    if (inc > 0) { state.dopamine += inc; state.earned += inc; }

    for (let i = 0; i < widgets.length; i++) {
      const w = widgets[i];
      if (w && w.update) w.update(dt, ts);
    }
    updateHud(false);
    updateClockDisplay();
    updateAffordability();
    updateDockAlert(false);
    updateRing(false);
    if (state.combo > 1 && ts - state.lastClickAt > COMBO_WINDOW) {
      state.combo = 0;
      hideComboBadge();
    }
  }

  /* ======================================================================
     위젯들
     ====================================================================== */

  /* ---- 1. 튕기는 법인카드 ---- */
  function spawnCard() {
    const el = document.createElement('div');
    el.className = 'w-card';
    el.innerHTML =
      '<div class="corp-card">' +
        '<div class="corp-top"><span class="corp-chip"></span><span class="corp-brand"></span></div>' +
        '<div><div class="corp-name"></div><div class="corp-num">•••• 0917 · 09/00</div></div>' +
      '</div>';
    els.layer.appendChild(el);
    el.querySelector('.corp-brand').textContent = currentStage.cardBrand;
    el.querySelector('.corp-name').textContent = sv(currentStage.cardName);

    let cw = el.offsetWidth || 92, ch = el.offsetHeight || 58;
    let x = 0, y = 0, vx = 0, vy = 0;
    let lastBounceSnd = 0, lastHitX = 0, lastHitY = 0;
    let cornerLock = 0;

    function place() {
      const b = bounceBounds();
      cw = el.offsetWidth || 92; ch = el.offsetHeight || 58;
      x = rand(b.left + 16, Math.max(b.left + 20, b.right - cw - 16));
      y = rand(b.top + 24, Math.max(b.top + 30, b.bottom - ch - 24));
      const speed = (window.innerWidth < 760 ? 128 : 190) * rand(0.88, 1.14);
      const ang = rand(-1.15, 1.15); // 대체로 완만한 대각선
      vx = Math.cos(ang) * speed * (Math.random() < 0.5 ? -1 : 1);
      vy = Math.sin(ang) * speed;
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    }
    place();

    const w = { id: 'card', el };
    w.update = (dt, ts) => {
      const b = bounceBounds();
      const ww = el.offsetWidth || cw, hh = el.offsetHeight || ch;
      let nx = x + vx * dt, ny = y + vy * dt;
      let hitX = false, hitY = false;
      if (nx <= b.left) { nx = b.left; vx = Math.abs(vx); hitX = true; }
      else if (nx + ww >= b.right) { nx = b.right - ww; vx = -Math.abs(vx); hitX = true; }
      if (ny <= b.top) { ny = b.top; vy = Math.abs(vy); hitY = true; }
      else if (ny + hh >= b.bottom) { ny = b.bottom - hh; vy = -Math.abs(vy); hitY = true; }
      x = nx; y = ny;
      let corner = false;
      if (hitX) {
        if (lastHitY && ts - lastHitY < 260 && ts > cornerLock) corner = true;
        lastHitX = ts;
      }
      if (hitY) {
        if (lastHitX && ts - lastHitX < 260 && ts > cornerLock) corner = true;
        lastHitY = ts;
      }
      if (corner) {
        cornerLock = ts + 500;
        lastHitX = 0; lastHitY = 0;
        gainBonus(10, { x: x + ww / 2, y: y + hh / 2, text: t('corner10'), cls: 'gold' });
        Sound.corner();
        el.classList.add('is-corner');
        const cp = document.createElement('span');
        cp.className = 'corner-pop';
        cp.textContent = t('corner10');
        el.querySelector('.corp-card').appendChild(cp);
        setTimeout(() => { cp.remove(); el.classList.remove('is-corner'); }, 820);
      } else if (hitX || hitY) {
        state.dopamine += 1; state.earned += 1;
        if (ts - lastBounceSnd > 110) { lastBounceSnd = ts; Sound.bounce(); }
      }
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    };
    w.refreshLang = () => {
      const n = el.querySelector('.corp-name');
      const br = el.querySelector('.corp-brand');
      if (n) n.textContent = sv(currentStage.cardName);
      if (br) br.textContent = currentStage.cardBrand;
    };
    w.onResize = () => {
      const b = bounceBounds();
      x = clamp(x, b.left, Math.max(b.left, b.right - (el.offsetWidth || cw)));
      y = clamp(y, b.top, Math.max(b.top, b.bottom - (el.offsetHeight || ch)));
    };
    w.destroy = () => el.remove();
    widgets.push(w);
  }

  /* ---- 6. 뉴스 속보 티커 ---- */
  function buildTicker() {
    const seq = currentStage.news[lang] || currentStage.news.ko;
    let one = '<span class="news-seq">';
    for (let i = 0; i < seq.length; i++) {
      one += '<span>' + esc(seq[i]) + '</span><em>●</em>';
    }
    one += '</span>';
    els.newsTrack.innerHTML = one + one;
    els.newsBadgeText.textContent = t('newsBadge');
  }

  /* ---- 7. 카톡 단톡방 ---- */
  function spawnKakao() {
    const el = document.createElement('div');
    el.className = 'w-chat';
    el.innerHTML =
      '<div class="ch-head"><span class="ch-logo">TALK</span><span class="ch-title"></span><span class="ch-badge">0</span></div>' +
      '<div class="ch-body"></div>';
    els.layer.appendChild(el);
    const bodyEl = el.querySelector('.ch-body');
    const titleEl = el.querySelector('.ch-title');
    const badgeEl = el.querySelector('.ch-badge');
    titleEl.textContent = sv(currentStage.chatTitle);

    let idx = randi(0, currentStage.chat.ko.length - 1);
    let unread = randi(23, 58);
    let alive = true;

    function addMessage(silent) {
      if (!alive || state.phase !== 'playing') return;
      const list = currentStage.chat[lang] || currentStage.chat.ko;
      idx = (idx + 1 + randi(0, 2)) % list.length;
      const m = list[idx];
      const row = document.createElement('div');
      row.className = 'ch-msg';
      row.innerHTML =
        '<span class="ch-av" style="background:' + m.c + '">' + esc(m.i) + '</span>' +
        '<div class="ch-col"><span class="ch-name">' + esc(m.n) + '</span><span class="ch-bub">' + esc(m.t) + '</span></div>';
      bodyEl.appendChild(row);
      while (bodyEl.children.length > 3) bodyEl.firstElementChild.remove();
      unread += randi(1, 4);
      badgeEl.textContent = unread > 99 ? '99+' : String(unread);
      if (!silent) Sound.kakao();
    }
    function schedule() {
      if (!alive) return;
      later(() => {
        if (!alive || state.phase !== 'playing') return;
        addMessage(false);
        schedule();
      }, rand(currentStage.kakaoEvery[0], currentStage.kakaoEvery[1]));
    }
    addMessage(true); addMessage(true);
    schedule();

    const w = {
      id: 'kakao', el,
      refreshLang() {
        titleEl.textContent = sv(currentStage.chatTitle);
        bodyEl.innerHTML = '';
        const list = currentStage.chat[lang] || currentStage.chat.ko;
        idx = randi(0, list.length - 1);
        addMessage(true); addMessage(true);
      },
      destroy() { alive = false; el.remove(); }
    };
    widgets.push(w);
  }

  /* ---- 8. 당근 알림 ---- */
  function spawnCarrot() {
    function fire() {
      if (state.phase !== 'playing') return;
      const el = document.createElement('div');
      el.className = 'carrot-toast';
      const T = currentStage.toast;
      el.innerHTML =
        '<span class="carrot-ico">' + esc(T.icon) + '</span>' +
        '<span class="carrot-text"><div class="carrot-title">' + esc(sv(T.title)) + '</div>' +
        '<div class="carrot-msg">' + esc(pick(T.msgs[lang] || T.msgs.ko)) + '</div></span>';
      els.layer.appendChild(el);
      Sound.carrot();
      const bonus = Math.max(2, Math.round(currentClickPower() * 3));
      gainBonus(bonus, { x: window.innerWidth - 74, y: (metrics.stageTop || 100) + 168, text: tpl(sv(T.pop), { n: fmt(bonus) }), cls: 'orange small' });
      later(() => el.remove(), 2900);
      later(fire, rand(currentStage.toastEvery[0], currentStage.toastEvery[1]));
    }
    later(fire, 700);
  }

  /* ---- 9. 점심 메뉴 룰렛 ---- */
  function spawnRoulette() {
    const el = document.createElement('div');
    el.className = 'w-roulette';
    el.innerHTML =
      '<button class="rou-wheel-btn" type="button" aria-label="' + esc(sv(currentStage.roulette.aria)) + '">' +
        '<span class="rou-pointer"></span>' +
        '<svg class="rou-svg" viewBox="0 0 100 100"></svg>' +
        '<span class="rou-hub">' + esc(currentStage.roulette.hub) + '</span>' +
      '</button>' +
      '<div class="rou-label"></div>';
    els.layer.appendChild(el);
    const svg = el.querySelector('.rou-svg');
    const btn = el.querySelector('.rou-wheel-btn');
    const label = el.querySelector('.rou-label');

    let rot = rand(0, 360);
    let mode = 'spin'; // spin | decel | hold
    let speed = 230;
    let tPhase = 0;
    let spinDur = rand(2.2, 3.2);
    let decelFrom = 0, decelTo = 0, decelDur = 1.25;
    let holdDur = 1.3;
    let landed = -1;

    function buildWheel() {
      const R0 = currentStage.roulette;
      const menus = R0.items[lang] || R0.items.ko;
      const n = menus.length, R = 48, cx = 50, cy = 50;
      let html = '<circle cx="50" cy="50" r="48" fill="#fff7ec"/>';
      for (let i = 0; i < n; i++) {
        const a0 = (i * 360 / n) * Math.PI / 180;
        const a1 = ((i + 1) * 360 / n) * Math.PI / 180;
        const x0 = cx + R * Math.sin(a0), y0 = cy - R * Math.cos(a0);
        const x1 = cx + R * Math.sin(a1), y1 = cy - R * Math.cos(a1);
        html += '<path d="M' + cx + ' ' + cy + ' L' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
          ' A' + R + ' ' + R + ' 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z" fill="' + menus[i].color +
          '" stroke="#fff" stroke-width="1.2"/>';
        const mid = (i + 0.5) * 360 / n;
        const sl = menus[i].short.length;
        const fs = sl > 7 ? 5.4 : (sl > 5 ? 6.2 : 7.6);
        html += '<text x="50" y="50" text-anchor="middle" dominant-baseline="central" font-size="' + fs +
          '" font-weight="800" fill="#3b2a17" font-family="sans-serif" transform="rotate(' + mid + ' 50 50) translate(0 -29)">' +
          esc(menus[i].short) + '</text>';
      }
      html += '<circle cx="50" cy="50" r="48" fill="none" stroke="#f0dcc0" stroke-width="3"/>';
      svg.innerHTML = html;
    }
    buildWheel();

    function startSpin() {
      mode = 'spin';
      speed = 230;
      tPhase = 0;
      spinDur = rand(2.2, 3.2);
    }
    function startDecel() {
      mode = 'decel';
      const R0 = currentStage.roulette;
      const menus = R0.items[lang] || R0.items.ko;
      const n = menus.length;
      const k = randi(0, n - 1);
      landed = k;
      decelFrom = rot;
      const targetMod = ((-(k * 360 / n + 180 / n)) % 360 + 360) % 360;
      let delta = ((targetMod - (rot % 360)) + 360) % 360;
      delta += 360 * (1 + Math.floor(rand(0, 2))); // 한두 바퀴 더
      decelTo = rot + delta;
      decelDur = rand(1.1, 1.45);
      tPhase = 0;
    }
    function land() {
      mode = 'hold';
      tPhase = 0; holdDur = 1.35;
      const R0 = currentStage.roulette;
      const menus = R0.items[lang] || R0.items.ko;
      const m = menus[landed];
      label.textContent = tpl(sv(R0.result), { m: m.full });
      label.classList.add('is-show');
      Sound.kakao();
      const r = el.getBoundingClientRect();
      const bonus = Math.max(4, Math.round(state.cps * 1.1 + currentClickPower() * 3));
      gainBonus(bonus, { x: r.left + r.width / 2, y: r.bottom - 2, text: '+' + fmt(bonus), cls: 'gold' });
    }

    const w = { id: 'roulette', el };
    w.update = (dt) => {
      tPhase += dt;
      if (mode === 'spin') {
        rot += speed * dt;
        if (tPhase >= spinDur) startDecel();
      } else if (mode === 'decel') {
        const k = clamp(tPhase / decelDur, 0, 1);
        const e = 1 - Math.pow(1 - k, 3);
        rot = decelFrom + (decelTo - decelFrom) * e;
        if (k >= 1) land();
      } else if (mode === 'hold') {
        if (tPhase >= holdDur) {
          label.classList.remove('is-show');
          startSpin();
        }
      }
      svg.style.transform = 'rotate(' + (rot % 360).toFixed(2) + 'deg)';
    };
    btn.addEventListener('click', () => {
      if (state.phase !== 'playing') return;
      const bonus = Math.max(2, Math.round(state.cps * 0.3 + currentClickPower() * 2));
      const r = el.getBoundingClientRect();
      gainBonus(bonus, { x: r.left + r.width / 2, y: r.top + r.height / 2, text: tf('roulettePop', { n: fmt(bonus) }), cls: 'orange small' });
      Sound.uiTick();
      if (mode === 'hold') { label.classList.remove('is-show'); startSpin(); }
      else if (mode === 'spin') { tPhase = Math.min(tPhase, spinDur - 1.2); speed = Math.max(speed, 300); }
    });
    w.refreshLang = () => {
      buildWheel(); label.classList.remove('is-show'); label.textContent = '';
      btn.setAttribute('aria-label', sv(currentStage.roulette.aria));
      const hub = el.querySelector('.rou-hub'); if (hub) hub.textContent = currentStage.roulette.hub;
    };
    w.destroy = () => el.remove();
    widgets.push(w);
  }

  /* ---- 10. 로파이 노동요 ---- */
  function spawnLofi() {
    const el = document.createElement('div');
    el.className = 'w-lofi';
    el.innerHTML = '<span class="eq"><i></i><i></i><i></i><i></i></span><span class="lofi-txt"></span><span class="note">♫</span>';
    el.querySelector('.lofi-txt').textContent = sv(currentStage.lofi);
    els.layer.appendChild(el);
    Sound.startLofi();
    widgets.push({
      id: 'lofi', el,
      refreshLang() { const n = el.querySelector('.lofi-txt'); if (n) n.textContent = sv(currentStage.lofi); },
      destroy() { el.remove(); }
    });
  }

  /* ---- 11. K-주식·코인 차트 ---- */
  function spawnStock() {
    const el = document.createElement('div');
    el.className = 'w-stock';
    el.innerHTML =
      '<div class="st-head"><span class="st-name"></span><span class="st-chg up"></span></div>' +
      '<div class="st-quote"><span class="st-price">0</span><span class="st-unit"></span></div>' +
      '<div class="st-canvas-wrap"><canvas class="st-canvas"></canvas></div>' +
      '<div class="st-actions"><button class="st-btn buy" type="button"></button><button class="st-btn sell" type="button"></button></div>';
    els.layer.appendChild(el);
    const nameEl = el.querySelector('.st-name');
    const chgEl = el.querySelector('.st-chg');
    const priceEl = el.querySelector('.st-price');
    const unitEl = el.querySelector('.st-unit');
    const canvas = el.querySelector('.st-canvas');
    const wrap = el.querySelector('.st-canvas-wrap');
    const buyBtn = el.querySelector('.st-btn.buy');
    const sellBtn = el.querySelector('.st-btn.sell');
    const ctx = canvas.getContext && canvas.getContext('2d');

    const N = 46;
    const pts = [];
    const SC = currentStage.stock;
    let price = SC.start;
    let mom = 0;
    for (let i = 0; i < N; i++) {
      mom = mom * 0.62 + rand(-0.011, 0.0115);
      price = Math.max(SC.min, price * (1 + mom));
      pts.push(price);
    }
    let coolUntil = 0;

    function applyTexts() {
      nameEl.textContent = sv(SC.name);
      unitEl.textContent = sv(SC.unit);
      buyBtn.textContent = sv(SC.buy);
      sellBtn.textContent = sv(SC.sell);
    }
    applyTexts();

    function draw() {
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const rw = wrap.clientWidth, rh = wrap.clientHeight;
      if (rw < 4 || rh < 4) return;
      if (canvas.width !== Math.round(rw * dpr) || canvas.height !== Math.round(rh * dpr)) {
        canvas.width = Math.round(rw * dpr);
        canvas.height = Math.round(rh * dpr);
      }
      const c = ctx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, rw, rh);
      let min = Infinity, max = -Infinity;
      for (let i = 0; i < pts.length; i++) { if (pts[i] < min) min = pts[i]; if (pts[i] > max) max = pts[i]; }
      if (max - min < 1) { max += 1; min -= 1; }
      const padY = 3;
      const X = (i) => (i / (N - 1)) * (rw - 4) + 2;
      const Y = (v) => rh - padY - ((v - min) / (max - min)) * (rh - padY * 2);
      // 그리드
      c.strokeStyle = 'rgba(255,255,255,.08)';
      c.lineWidth = 1;
      for (let g = 1; g <= 2; g++) {
        const gy = (rh / 3) * g;
        c.beginPath(); c.moveTo(0, gy); c.lineTo(rw, gy); c.stroke();
      }
      const up = pts[pts.length - 1] >= pts[0];
      const col = up ? '#ff6b78' : '#6aa5ff';
      // 영역 채우기
      const grad = c.createLinearGradient(0, 0, 0, rh);
      grad.addColorStop(0, up ? 'rgba(255,107,120,.34)' : 'rgba(106,165,255,.34)');
      grad.addColorStop(1, up ? 'rgba(255,107,120,0)' : 'rgba(106,165,255,0)');
      c.beginPath();
      c.moveTo(X(0), Y(pts[0]));
      for (let i = 1; i < pts.length; i++) c.lineTo(X(i), Y(pts[i]));
      c.lineTo(X(pts.length - 1), rh); c.lineTo(X(0), rh); c.closePath();
      c.fillStyle = grad; c.fill();
      // 선
      c.beginPath();
      c.moveTo(X(0), Y(pts[0]));
      for (let i = 1; i < pts.length; i++) c.lineTo(X(i), Y(pts[i]));
      c.strokeStyle = col; c.lineWidth = 1.7; c.lineJoin = 'round'; c.lineCap = 'round';
      c.shadowColor = col; c.shadowBlur = 6;
      c.stroke();
      c.shadowBlur = 0;
      // 마지막 점
      const lx = X(pts.length - 1), ly = Y(pts[pts.length - 1]);
      c.beginPath(); c.arc(lx, ly, 2.4, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.arc(lx, ly, 1.5, 0, Math.PI * 2); c.fillStyle = col; c.fill();
    }

    function updateHeader() {
      const last = pts[pts.length - 1];
      const chg = ((last / pts[0] - 1) * 100);
      const up = chg >= 0;
      priceEl.textContent = fmt(last);
      chgEl.textContent = (up ? '▲ +' : '▼ ') + chg.toFixed(1) + '%';
      chgEl.className = 'st-chg ' + (up ? 'up' : 'down');
    }

    function tick() {
      if (state.phase !== 'playing') return;
      mom = mom * 0.74 + rand(-0.022, 0.023);
      if (Math.random() < 0.06) mom += pick([-0.07, 0.075]);
      price = Math.max(SC.min, price * (1 + mom));
      pts.push(price);
      if (pts.length > N) pts.shift();
      updateHeader();
      draw();
    }
    every(tick, 110);
    updateHeader();
    draw();
    later(draw, 120);

    function setCool() {
      buyBtn.classList.add('is-cool'); sellBtn.classList.add('is-cool');
      later(() => { buyBtn.classList.remove('is-cool'); sellBtn.classList.remove('is-cool'); }, 1400);
    }
    function trade(kind, btn) {
      if (state.phase !== 'playing') return;
      const now = performance.now();
      if (now < coolUntil) return;
      coolUntil = now + 1400;
      setCool();
      const rising = mom >= 0;
      const good = Math.random() < (rising ? 0.66 : 0.36);
      const cp = currentClickPower();
      const amt = Math.max(1, Math.round(good ? (state.cps * 1.1 + cp * 6) : (state.cps * 0.3 + cp * 2)));
      const r = btn.getBoundingClientRect();
      const pool = good ? (SC.good[lang] || SC.good.ko) : (SC.bad[lang] || SC.bad.ko);
      gainBonus(amt, { x: r.left + r.width / 2, y: r.top - 4, text: tpl(pick(pool), { n: fmt(amt) }), cls: (good ? 'gold' : 'blue') + ' small' });
      if (good) Sound.tradeGood(); else Sound.tradeBad();
      el.classList.remove('is-flash-up', 'is-flash-down');
      void el.offsetWidth;
      el.classList.add(good ? 'is-flash-up' : 'is-flash-down');
      later(() => el.classList.remove('is-flash-up', 'is-flash-down'), 420);
    }
    buyBtn.addEventListener('click', () => trade('buy', buyBtn));
    sellBtn.addEventListener('click', () => trade('sell', sellBtn));

    widgets.push({
      id: 'stock', el,
      refreshLang: applyTexts,
      onResize: draw,
      destroy() { el.remove(); }
    });
  }

  /* ---- 12. 보안 프로그램 / 쿠키 / 로봇 팝업 ---- */
  function securityText(type) {
    const st = currentStage.security;
    if (st && st[type]) return st[type][lang] || st[type].ko;
    return SECURITY_TEXT[type][lang] || SECURITY_TEXT[type].ko;
  }
  function spawnSecurity() {
    let alive = true;
    const activeEls = new Set();

    function btnHitRect() {
      const r = els.workBtn.getBoundingClientRect();
      const ring = els.workBtn.parentNode ? $('.ring', els.workBtn.parentNode) : null;
      const rr = ring ? ring.getBoundingClientRect() : null;
      if (rr && rr.width > 0) {
        return {
          left: Math.min(r.left, rr.left) - 4, top: Math.min(r.top, rr.top) - 4,
          right: Math.max(r.right, rr.right) + 4, bottom: Math.max(r.bottom, rr.bottom) + 4
        };
      }
      return { left: r.left - 4, top: r.top - 4, right: r.right + 4, bottom: r.bottom + 4 };
    }
    function overlaps(a, b, pad) {
      pad = pad || 0;
      return !(a.right + pad < b.left || a.left - pad > b.right || a.bottom + pad < b.top || a.top - pad > b.bottom);
    }
    function positionPopup(el, fixedY) {
      const W = window.innerWidth, H = window.innerHeight;
      const pw = el.offsetWidth, ph = el.offsetHeight;
      const btnR = btnHitRect();
      const topMin = metrics.stageTop + 2;
      const bottomMax = (metrics.stageBottom || H - 96) - 2;
      const desk = W >= 760;
      const margin = desk ? 28 : 8;
      const hudR = els.hud.getBoundingClientRect();
      const topY = (typeof fixedY === 'number') ? Math.round(fixedY) : (desk ? topMin + 22 : Math.max(topMin, Math.round(hudR.bottom + 4)));
      const slots = [
        { x: margin, y: topY },
        { x: W - pw - margin, y: topY },
        { x: margin, y: bottomMax - ph },
        { x: W - pw - margin, y: bottomMax - ph }
      ];
      if (!desk) slots.push({ x: Math.round((W - pw) / 2), y: topY });
      const others = [];
      activeEls.forEach((o) => {
        if (o !== el && o.parentNode === els.modalLayer) {
          const r = o.getBoundingClientRect();
          others.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
        }
      });
      // 상호작용 위젯·수혈팩·채팅창은 되도록 가리지 않는다
      const keepClear = [];
      const addRect = (node) => { if (!node) return; const r = node.getBoundingClientRect(); if (r.width > 0 && r.height > 0) keepClear.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom }); };
      addRect($('.w-roulette', els.layer));
      addRect($('.w-stock', els.layer));
      addRect($('.w-chat', els.layer));
      addRect($('.w-lofi', els.layer));
      addRect($('.w-med', els.layer));
      addRect($('.w-shred', els.layer));
      addRect(els.upFab);
      if (!els.coffeeIv.hidden) addRect(els.coffeeIv);
      const toRect = (s) => ({ left: s.x, top: s.y, right: s.x + pw, bottom: s.y + ph });
      const inside = (s) => s.x >= 2 && s.x + pw <= W - 2 && s.y >= topMin - 2 && s.y + ph <= bottomMax + 2;
      const area = (a, b) => {
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return (w > 0 && h > 0) ? w * h : 0;
      };
      let cands = slots.filter((s) => {
        const r = toRect(s);
        if (!inside(s) || overlaps(r, btnR, 2)) return false;
        for (let i = 0; i < others.length; i++) if (overlaps(r, others[i], 8)) return false;
        return true;
      });
      if (!cands.length) {
        cands = slots.filter((s) => {
          const r = toRect(s);
          return inside(s) && !overlaps(r, btnR, 2);
        });
      }
      if (!cands.length) cands = [slots[0]];
      // 겹치는 면적이 가장 작은 슬롯 선택 (위쪽 슬롯에 약간 가산점)
      const scored = cands.map((c) => {
        const r = toRect(c);
        let sc = 0;
        for (let i = 0; i < keepClear.length; i++) sc += area(r, keepClear[i]);
        if (c.y > topY + 4) sc += 500;
        return { c: c, sc: sc };
      });
      const minSc = Math.min.apply(null, scored.map((x) => x.sc));
      const pool = scored.filter((x) => x.sc <= minSc + 700);
      const s = pick(pool).c;
      el.style.left = Math.round(s.x) + 'px';
      el.style.top = Math.round(s.y) + 'px';
    }
    function popBonus(el, text) {
      const r = el.getBoundingClientRect();
      const cp = currentClickPower();
      const bonus = Math.max(4, Math.round(state.cps * 1.0 + cp * 4));
      gainBonus(bonus, { x: r.left + r.width / 2, y: r.top + 14, text: tf(text, { n: fmt(bonus) }), cls: 'gold small' });
    }
    function openPopup(type) {
      if (!alive || state.phase !== 'playing') return;
      if (dockIsOpen()) return; // 강화 시트가 열려 있으면 방해 팝업은 미룸
      if (activeEls.size >= 1) return; // 한 번에 하나만 떠서 화면을 덜 가리게
      const T = securityText(type);
      const el = document.createElement('div');
      el.className = 'sec-popup sec-' + type;
      let closed = false;
      let backdrop = null;
      const close = () => {
        if (closed) return;
        closed = true;
        activeEls.delete(el);
        if (backdrop) { backdrop.remove(); backdrop = null; }
        el.classList.add('is-closing');
        setTimeout(() => el.remove(), 230);
      };
      if (type === 'cookie' || type === 'guard') {
        el.innerHTML =
          '<div class="sp-head' + (type === 'guard' ? ' win' : '') + '">' +
            '<span class="sp-ico">' + (type === 'cookie' ? '🍪' : '🛡️') + '</span>' +
            '<span class="sp-title">' + esc(T.title) + '</span>' +
            '<button class="sp-x" type="button" aria-label="close">×</button>' +
          '</div>' +
          '<div class="sp-body">' +
            '<p class="sp-text">' + esc(T.body) + '</p>' +
            '<div class="sp-actions">' +
              '<button class="sp-btn ghost" type="button" data-act="deny">' + esc(T.deny) + '</button>' +
              '<button class="sp-btn primary' + (type === 'cookie' ? ' green' : '') + '" type="button" data-act="agree">' + esc(T.agree) + '</button>' +
            '</div>' +
          '</div>';
        el.querySelector('.sp-x').addEventListener('click', close);
        el.querySelector('[data-act="deny"]').addEventListener('click', close);
        el.querySelector('[data-act="agree"]').addEventListener('click', () => {
          popBonus(el, T.okPop);
          Sound.quizOk();
          close();
        });
      } else {
        // robot check
        el.innerHTML =
          '<div class="sp-head">' +
            '<span class="sp-ico">🤖</span>' +
            '<span class="sp-title">' + esc(T.title) + '</span>' +
            '<button class="sp-x" type="button" aria-label="close">×</button>' +
          '</div>' +
          '<div class="sp-body">' +
            '<p class="sp-text">' + esc(T.body) + '</p>' +
            '<button class="sp-check" type="button"><span class="sp-box"></span><span>' + esc(T.check) + '</span></button>' +
          '</div>';
        el.querySelector('.sp-x').addEventListener('click', close);
        el.querySelector('.sp-check').addEventListener('click', () => {
          if (closed || el.classList.contains('is-quiz')) return;
          // 가운데 모달로 띄워 퀴즈를 풀게 한다 (메인 버튼·HUD를 가리지 않도록)
          el.classList.add('is-quiz');
          el.style.left = ''; el.style.top = '';
          backdrop = document.createElement('div');
          backdrop.className = 'quiz-backdrop';
          els.modalLayer.appendChild(backdrop);
          els.modalLayer.appendChild(el);
          backdrop.addEventListener('click', close);
          const body = el.querySelector('.sp-body');
          const quiz = pick(T.quizzes);
          body.innerHTML =
            '<p class="sp-quiz-q">' + esc(quiz.q) + '</p>' +
            '<div class="sp-opts">' +
              quiz.opts.map((o, i) => '<button class="sp-opt" type="button" data-i="' + i + '">' + esc(o) + '</button>').join('') +
            '</div>' +
            '<div class="sp-result" hidden></div>';
          $$('.sp-opt', body).forEach((b, i) => {
            b.addEventListener('click', () => {
              if (closed) return;
              const res = body.querySelector('.sp-result');
              if (i === quiz.a) {
                b.style.background = '#dcfce7'; b.style.borderColor = '#86efac';
                res.hidden = false; res.className = 'sp-result ok'; res.textContent = T.ok;
                Sound.quizOk();
                popBonus(el, T.okPop);
                setTimeout(close, 800);
              } else {
                b.classList.remove('is-wrong'); void b.offsetWidth; b.classList.add('is-wrong');
                res.hidden = false; res.className = 'sp-result no'; res.textContent = T.no;
                Sound.quizNo();
                el.classList.remove('is-shake'); void el.offsetWidth; el.classList.add('is-shake');
                setTimeout(() => el.classList.remove('is-shake'), 320);
              }
            });
          });
        });
      }
      els.modalLayer.appendChild(el);
      activeEls.add(el);
      positionPopup(el);
      Sound.popupDing();
      later(() => { if (!closed) close(); }, rand(5600, 7000));
    }
    function schedule() {
      if (!alive) return;
      later(() => {
        if (!alive || state.phase !== 'playing') return;
        const types = ['cookie', 'robot', 'guard'];
        if (Math.random() < 0.25) { schedule(); return; } // 가끔 한 박자 쉬어감
        openPopup(pick(types));
        schedule();
      }, rand(6400, 9200));
    }
    later(() => { openPopup('cookie'); schedule(); }, 900);

    const onLangChange = () => {
      activeEls.forEach((o) => {
        if (o.classList) o.classList.add('is-closing');
        setTimeout(() => o.remove(), 60);
      });
      activeEls.clear();
      if (els.modalLayer) els.modalLayer.innerHTML = '';
    };
    // 강화 시트를 열면 방해 팝업은 바로 정리 (시트를 가리지 않게)
    const onDockOpen = () => {
      activeEls.forEach((o) => o.remove());
      activeEls.clear();
      $$('.quiz-backdrop', els.modalLayer).forEach((b) => b.remove());
    };
    window.addEventListener('mc-lang', onLangChange);
    window.addEventListener('mc-dock-open', onDockOpen);

    widgets.push({
      id: 'security',
      refreshLang() { /* mc-lang 이벤트로 열린 팝업은 닫힘 */ },
      destroy() {
        alive = false;
        window.removeEventListener('mc-lang', onLangChange);
        window.removeEventListener('mc-dock-open', onDockOpen);
        activeEls.forEach((o) => o.remove());
        activeEls.clear();
        if (els.modalLayer) els.modalLayer.innerHTML = '';
      }
    });
  }

  /* ---- 13. 명상 2배속 ---- */
  function spawnMeditate() {
    const el = document.createElement('div');
    el.className = 'w-med';
    el.innerHTML = '<div class="med-circle"><span class="med-face">😌</span></div><div class="med-txt"></div><div class="med-count"></div>';
    els.layer.appendChild(el);
    const txtEl = el.querySelector('.med-txt');
    const cntEl = el.querySelector('.med-count');
    let step = 0, breaths = 0, alive = true;
    function render() {
      const p = GLOBAL_MED_PHRASES[lang] || GLOBAL_MED_PHRASES.ko;
      txtEl.textContent = p[step % p.length];
      cntEl.textContent = tf('breaths', { n: breaths });
    }
    function next() {
      if (!alive || state.phase !== 'playing') return;
      const p = GLOBAL_MED_PHRASES[lang] || GLOBAL_MED_PHRASES.ko;
      step = (step + 1) % p.length;
      if (step === 0) {
        breaths += 1;
        Sound.breath();
        if (breaths % 5 === 0) Sound.meditate();
      }
      render();
      const interval = Math.max(300, 780 - breaths * 24);
      later(next, interval);
    }
    render();
    later(next, 500);
    widgets.push({
      id: 'meditate', el,
      refreshLang: render,
      destroy() { alive = false; el.remove(); }
    });
  }

  /* ---- 14. 문서 파쇄기 ---- */
  function spawnShredder() {
    const el = document.createElement('div');
    el.className = 'w-shred';
    el.innerHTML =
      '<div class="sh-paper"></div>' +
      '<div class="sh-machine"><span class="sh-led"></span><span class="sh-slot"></span></div>' +
      '<div class="sh-strips"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="sh-count"></div>';
    els.layer.appendChild(el);
    const paperEl = el.querySelector('.sh-paper');
    const countEl = el.querySelector('.sh-count');
    let count = 0, alive = true;
    function renderCount() { countEl.textContent = tpl(sv(currentStage.shred.count), { n: count }); }
    function run() {
      if (!alive || state.phase !== 'playing') return;
      const SD = currentStage.shred;
      paperEl.textContent = pick(SD.docs[lang] || SD.docs.ko);
      el.classList.remove('is-run');
      void el.offsetWidth;
      el.classList.add('is-run');
      Sound.shred();
      later(() => {
        if (!alive || state.phase !== 'playing') return;
        el.classList.remove('is-run');
        count += 1;
        renderCount();
        const bonus = Math.max(5, Math.round(state.cps * 3.2 + currentClickPower() * 4));
        const r = el.getBoundingClientRect();
        gainBonus(bonus, { x: r.left + r.width / 2, y: r.top - 2, text: tpl(sv(currentStage.shred.pop), { n: fmt(bonus) }), cls: 'mono small' });
        later(run, rand(5600, 7200));
      }, 720);
    }
    renderCount();
    later(run, 1300);
    widgets.push({
      id: 'shredder', el,
      refreshLang: renderCount,
      destroy() { alive = false; el.remove(); }
    });
  }

  /* ---- 15. 성과급 럭키박스 + 파티클 ---- */
  function burstConfetti(x, y, n) {
    const colors = ['#ff6b6b', '#ffd166', '#06d6a0', '#4d96ff', '#c77dff', '#ff9f1c', '#ffffff'];
    for (let i = 0; i < (n || 18); i++) {
      const s = document.createElement('i');
      s.className = 'confetti';
      const ang = rand(0, Math.PI * 2);
      const dist = rand(46, 132);
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.background = pick(colors);
      s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      s.style.setProperty('--dy', (Math.sin(ang) * dist - 42).toFixed(1) + 'px');
      s.style.setProperty('--rot', randi(-360, 360) + 'deg');
      s.style.animationDelay = rand(0, 0.06).toFixed(2) + 's';
      els.fxLayer.appendChild(s);
      setTimeout(() => s.remove(), 1000);
    }
  }

  function spawnLucky() {
    let alive = true;
    let activeEl = null;

    function spawnOne() {
      if (!alive || state.phase !== 'playing') return;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'w-lucky';
      el.setAttribute('aria-label', sv(currentStage.lucky.aria));
      el.innerHTML =
        '<svg viewBox="0 0 64 68" fill="none" aria-hidden="true">' +
          '<rect x="8" y="25" width="48" height="38" rx="7" fill="#ffb020"/>' +
          '<rect x="6" y="18" width="52" height="13" rx="5" fill="#ffd166"/>' +
          '<rect x="27" y="18" width="10" height="45" fill="#ef4444"/>' +
          '<path d="M32 18c-5-11-18-9-16-1 1 5 10 3 16 1Zm0 0c5-11 18-9 16-1-1 5-10 3-16 1Z" fill="#ef4444"/>' +
          '<circle cx="32" cy="30" r="7" fill="#fff7d6"/>' +
          '<text x="32" y="33.5" text-anchor="middle" font-size="9" font-weight="800" fill="#b45309" font-family="sans-serif">₩</text>' +
        '</svg>' +
        '<span class="lk-tag"></span>';
      el.querySelector('.lk-tag').textContent = sv(currentStage.lucky.tag);
      els.layer.appendChild(el);
      activeEl = el;

      const W = window.innerWidth, H = window.innerHeight;
      const b = bounceBounds();
      const mobile = W < 760;
      const bw = mobile ? 62 : 74, bh = mobile ? 66 : 78;
      let x, y, vx, vy, laneMin = 8, laneMax = W - bw - 8;
      if (mobile) {
        const left = Math.random() < 0.5;
        if (left) { laneMin = 10; laneMax = 84; } else { laneMin = W - bw - 30; laneMax = W - bw - 10; }
        x = rand(laneMin, laneMax);
        y = rand(b.top + 136, Math.max(b.top + 160, b.bottom - bh - 150));
        vx = rand(10, 26) * (Math.random() < 0.5 ? -1 : 1);
        vy = rand(-22, 22);
      } else {
        laneMin = 40; laneMax = W - bw - 40;
        x = rand(laneMin, laneMax);
        y = rand(b.top + 100, Math.max(b.top + 140, b.bottom - bh - 120));
        vx = rand(46, 96) * (Math.random() < 0.5 ? -1 : 1);
        vy = rand(-30, 30);
      }
      const topLimit = b.top + (mobile ? 110 : 96);
      const botLimit = b.bottom - (mobile ? 124 : 110) - bh;
      const t0 = performance.now();
      const life = 9800;
      let gone = false;

      function removeMe() {
        if (gone) return;
        gone = true;
        if (activeEl === el) activeEl = null;
        el.classList.add('is-leaving');
        el.style.pointerEvents = 'none';
        setTimeout(() => el.remove(), 540);
        widgets = widgets.filter((w) => w !== wb);
      }
      const wb = {
        id: 'lucky', el,
        update(dt, ts) {
          const age = ts - t0;
          x += vx * dt; y += vy * dt;
          if (x < laneMin) { x = laneMin; vx = Math.abs(vx); }
          if (x > laneMax) { x = laneMax; vx = -Math.abs(vx); }
          if (y < topLimit) { y = topLimit; vy = Math.abs(vy); }
          if (y > botLimit) { y = botLimit; vy = -Math.abs(vy); }
          el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
          if (age > life - 1500 && age < life) el.style.filter = 'brightness(' + (1 + 0.25 * Math.abs(Math.sin(age / 90))) + ')';
          if (age > life) removeMe();
        },
        destroy() { gone = true; el.remove(); }
      };
      el.addEventListener('click', () => {
        if (gone) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const bonus = Math.max(12, Math.round(state.cps * 7 + currentClickPower() * 15 + 20));
        burstConfetti(cx, cy, 22);
        gainBonus(bonus, { x: cx, y: cy - 18, text: tpl(pick(currentStage.lucky.texts[lang] || currentStage.lucky.texts.ko), { n: fmt(bonus) }), cls: 'gold' });
        Sound.lucky();
        removeMe();
      });
      widgets.push(wb);
    }

    function schedule() {
      if (!alive) return;
      later(() => {
        if (!alive || state.phase !== 'playing') return;
        if (!activeEl) spawnOne();
        schedule();
      }, rand(5600, 8600));
    }
    later(() => { if (alive && state.phase === 'playing' && !activeEl) spawnOne(); schedule(); }, 1500);

    widgets.push({
      id: 'lucky-sched',
      refreshLang() { const t2 = activeEl && activeEl.querySelector('.lk-tag'); if (t2) t2.textContent = sv(currentStage.lucky.tag); if (activeEl) activeEl.setAttribute('aria-label', sv(currentStage.lucky.aria)); },
      destroy() { alive = false; if (activeEl) { activeEl.remove(); activeEl = null; } }
    });
  }

  /* ---- 16. 야근 경보 ---- */
  function spawnOvertime() {
    els.vignette.hidden = false;
    els.clockWarn.hidden = false;
    els.clockChip.classList.add('is-warn');
    function tick() {
      if (state.phase !== 'playing' || state.leaveReady) return;
      els.flash.classList.remove('is-flash');
      void els.flash.offsetWidth;
      els.flash.classList.add('is-flash');
      Sound.overtimeAlert();
      later(tick, rand(8200, 10800));
    }
    later(tick, 1400);
    widgets.push({
      id: 'overtime',
      refreshLang() { /* noop */ },
      destroy() { els.vignette.hidden = true; els.flash.classList.remove('is-flash'); }
    });
  }

  /* ======================================================================
     엔딩
     ====================================================================== */
  const ENDING_PALETTES = {
    sunset: {
      far: '#3a2a62', farOp: '.82', b1: '#291d4e', b2: '#32225a', win: '#ffd98a', winAlt: '#ffd98a', winOp: .3,
      ground: ['#261b48', '#110b26'], lamp: '#ffe6a8', lampMid: '#ffc470', lampEnd: '#ffb060', lampPole: '#170f33',
      horizon: '#1b1238', beacon: '#ff8f6b', themeColor: '#2a1c58', stars: 28
    },
    night: {
      far: '#16225a', farOp: '.85', b1: '#0f1740', b2: '#162152', win: '#ffd98a', winAlt: '#ffe9b8', winOp: .34,
      ground: ['#0b1234', '#05081c'], lamp: '#ffe6a8', lampMid: '#ffc470', lampEnd: '#ffb060', lampPole: '#060a20',
      horizon: '#0a1030', beacon: '#ff8f6b', themeColor: '#0a1338', stars: 46
    },
    noon: {
      far: '#8fb7de', farOp: '.85', b1: '#5d86b8', b2: '#6e98c8', win: '#f6fbff', winAlt: '#ffffff', winOp: .34,
      ground: ['#3f6496', '#27466f'], lamp: '#ffffff', lampMid: '#e8f4ff', lampEnd: '#cfe6ff', lampPole: '#1d3a5e',
      horizon: '#2a4c78', beacon: '#ff8f6b', themeColor: '#7fc4fb', stars: 0
    },
    dusk: {
      far: '#3a1d63', farOp: '.82', b1: '#2a1448', b2: '#35205c', win: '#ffd58a', winAlt: '#ffe6ae', winOp: .34,
      ground: ['#21113d', '#0d0620'], lamp: '#ffe0a0', lampMid: '#ff9f6b', lampEnd: '#ff7a55', lampPole: '#150a2c',
      horizon: '#190c34', beacon: '#ff9a6b', themeColor: '#4a1f6e', stars: 24
    },
    weekend: {
      far: '#4a1a72', farOp: '.85', b1: '#2d1056', b2: '#3c1a6c', win: '#ffd1e4', winAlt: '#ffe29a', winOp: .36,
      ground: ['#1e0b3e', '#0b0420'], lamp: '#ffe0f0', lampMid: '#ff7ab0', lampEnd: '#e84b9a', lampPole: '#160830',
      horizon: '#180a36', beacon: '#ff6bb0', themeColor: '#5b1a8a', stars: 36
    },
    moon: {
      far: '#2a2f78', farOp: '.85', b1: '#1a1f5c', b2: '#222a70', win: '#ffe6a8', winAlt: '#fff1cc', winOp: .32,
      ground: ['#161a4c', '#090b28'], lamp: '#fff0c0', lampMid: '#ffd98a', lampEnd: '#ffc470', lampPole: '#0d1038',
      horizon: '#101238', beacon: '#ffb86b', themeColor: '#101a4c', stars: 44
    }
  };

  const WALKER_SVG_OFFICE =
    '<svg viewBox="0 0 84 112" width="66" height="88" fill="none">' +
      '<circle cx="46" cy="18" r="10.5" fill="#1b1236"/>' +
      '<path d="M36 30c-6 2-9 8-9 16l1 22c0 4 5 5 9 2l4-3 5 3c4 3 9 2 9-2l1-22c0-8-3-14-9-16l-6 4-5-4Z" fill="#1b1236"/>' +
      '<path d="M38 68 30 98l-2 10" stroke="#1b1236" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M48 68l8 25 3 13" stroke="#1b1236" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M60 38c6 4 7 12 6 20" stroke="#1b1236" stroke-width="6.4" stroke-linecap="round"/>' +
      '<rect x="58" y="56" width="20" height="15" rx="3" fill="#1b1236"/>' +
      '<path d="M63 56v-4a5 5 0 0 1 10 0v4" stroke="#1b1236" stroke-width="2.6"/>' +
      '<path d="M40 34c-5 3-8 8-12 10" stroke="#ff9f68" stroke-width="3" stroke-linecap="round"/>' +
    '</svg>';

  const WALKER_SVG_DAD =
    '<svg viewBox="0 0 84 112" width="66" height="88" fill="none">' +
      '<circle cx="44" cy="7.5" r="6.8" fill="#1b1236"/>' +
      '<path d="M37 14.5c6-2.5 12-2.5 15 1l1.5 11c.2 1.6-1 2.6-2.6 2.6H36.6c-1.6 0-2.4-1.2-2-2.8l2.4-11.8Z" fill="#1b1236"/>' +
      '<path d="M38 18c-4-3-6-6-7-9.5" stroke="#1b1236" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path d="M51 18c4-3 6-6 7-9.5" stroke="#1b1236" stroke-width="3.6" stroke-linecap="round"/>' +
      '<circle cx="45" cy="30" r="8.6" fill="#1b1236"/>' +
      '<path d="M36 40c-6 2-9 8-9 16l1 20c0 4 5 5 9 2l4-3 5 3c4 3 9 2 9-2l1-20c0-8-3-14-9-16l-6 4-5-4Z" fill="#1b1236"/>' +
      '<path d="M35 44c-4-6-5-13-1-18" stroke="#1b1236" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M54 44c4-6 5-13 1-18" stroke="#1b1236" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M38 76 30 100l-2 9" stroke="#1b1236" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M48 76l8 23 3 10" stroke="#1b1236" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M37 27c-3 2-4 4-4 7" stroke="#1b1236" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M51 27c3 2 4 4 4 7" stroke="#1b1236" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M41 44c3 1 5 1 8 0" stroke="#ff9f68" stroke-width="2.6" stroke-linecap="round"/>' +
    '</svg>';

  function loadBest(stageId) {
    const id = stageId || currentStage.id;
    const b = progress.best[id];
    if (b && typeof b.timeMs === 'number') return { timeMs: b.timeMs, clicks: b.clicks || 0, chaos: b.chaos || 0 };
    return null;
  }
  function saveBest(rec) {
    const id = currentStage.id;
    progress.best[id] = { timeMs: Math.round(rec.timeMs), clicks: rec.clicks || 0, chaos: rec.chaos || 0 };
    if (id === 1) {
      try { localStorage.setItem('mc_best_v1', JSON.stringify(progress.best[1])); } catch (e) { /* noop */ }
    }
    saveProgress();
  }

  function triggerEnding() {
    if (state.phase !== 'playing' || !state.leaveReady) return;
    const st = currentStage;
    const timeMs = state.elapsedMs;
    const clicks = state.clicks;
    const chaos = countChaos();
    const sec = timeMs / 1000;
    const cuts = st.titleCuts;
    let titleIdx = 2;
    if (sec <= cuts[0]) titleIdx = 0; else if (sec <= cuts[1]) titleIdx = 1;
    const titleEntry = st.endings.titles[titleIdx];
    const prevBest = loadBest(st.id);
    const isNewBest = !prevBest || timeMs < prevBest.timeMs;
    if (isNewBest) saveBest({ timeMs, clicks, chaos });
    // 다음 요일 해금 (6탄은 마지막)
    if (st.id < MAX_STAGE) progress.unlockedStage = Math.max(progress.unlockedStage, st.id + 1);
    saveProgress();
    const best = loadBest(st.id) || { timeMs: Math.round(timeMs), clicks, chaos };
    state.ending = { timeMs, clicks, chaos, titleEntry, isNewBest, best, stageId: st.id };
    state.phase = 'ending';
    state.session += 1;

    clearAllTimers();
    widgets.forEach((w) => { if (w && w.destroy) { try { w.destroy(); } catch (e) { /* noop */ } } });
    widgets = [];
    Sound.stopLofi();
    Sound.cut();
    Haptics.clear();

    els.app.dataset.phase = 'ending';
    els.cutFlash.classList.remove('is-cut');
    void els.cutFlash.offsetWidth;
    els.cutFlash.classList.add('is-cut');
    els.clockChip.classList.remove('is-warn');
    els.clockWarn.hidden = true;
    els.clockChip.classList.add('is-done');
    els.clockDay.textContent = sv(st.clockDayEnd);
    els.clockTime.textContent = st.endText;
    lastClockText = st.endText;
    document.title = sv(st.tabEnding);
    setFavicon('ending');
    const P = ENDING_PALETTES[st.endingTheme] || ENDING_PALETTES.sunset;
    setThemeColor(P.themeColor);

    els.ending.hidden = false;
    renderEnding();
    Sound.startEndingMelody();
  }

  function nextLabelFor(nextStage) {
    return tpl(t('nextPrefix'), { day: sv(nextStage.dayName) });
  }

  function renderEnding() {
    const e = state.ending;
    if (!e) return;
    const st = STAGES[e.stageId - 1] || currentStage;
    const ko = lang === 'ko';
    const EN = st.endings;
    els.ending.dataset.theme = st.endingTheme;
    els.endingBadge.textContent = sv(EN.badge);
    els.endingH1.textContent = sv(EN.h1);
    els.endingSub.textContent = sv(EN.sub);
    els.endingTitleLabel.textContent = t('endingTitleLabel');
    els.endingTitle.textContent = ko ? e.titleEntry.ko : e.titleEntry.en;
    els.endingTitleDesc.textContent = ko ? e.titleEntry.dko : e.titleEntry.den;
    els.statTimeLabel.textContent = t('statTime');
    els.statClicksLabel.textContent = t('statClicks');
    els.statChaosLabel.textContent = t('statChaos');
    els.statTime.textContent = fmtTime(e.timeMs);
    els.statClicks.textContent = ko ? tf('statClicksVal', { n: fmt(e.clicks) }) : fmt(e.clicks);
    els.statChaos.textContent = ko ? tf('statChaosVal', { n: e.chaos }) : String(e.chaos);
    const bestRec = progress.best[st.id] || e.best;
    els.endingBest.innerHTML = esc(tf('best', { t: fmtTime(bestRec.timeMs) })) +
      (e.isNewBest ? ' <span class="new-best">' + esc(t('newBest')) + '</span>' : '');

    const next = st.nextStage;
    els.nextBtn.hidden = !next;
    els.homeBtn.hidden = !!next;
    if (next) {
      els.nextBtnLabel.textContent = nextLabelFor(next);
      els.nextBtn.dataset.next = String(next.id);
      els.nextBtn.setAttribute('aria-label', nextLabelFor(next));
    }
    // 다음 요일이 있으면 '출근하기'가 메인 강조, 마지막 요일이면 '공유'가 메인 강조
    els.shareBtn.classList.toggle('ebtn-primary', !next);
    els.shareBtn.classList.toggle('ebtn-secondary', !!next);
    els.shareBtnLabel.textContent = t('share');
    els.restartBtnLabel.textContent = t('restart');
    els.homeBtnLabel.textContent = t('home');
    els.endingFoot.textContent = sv(st.endingFoot);

    els.endingWalker.innerHTML = st.endingTheme === 'moon' ? WALKER_SVG_DAD : WALKER_SVG_OFFICE;
    renderEndingStars();
    renderEndingSkyline();
  }

  function renderEndingStars() {
    const box = els.endingStars;
    box.innerHTML = '';
    const st = currentStage;
    const P = ENDING_PALETTES[st.endingTheme] || ENDING_PALETTES.sunset;
    const n = P.stars == null ? 28 : P.stars;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const sz = rand(1.4, 3.3);
      s.style.cssText = 'left:' + rand(2, 98).toFixed(1) + '%;top:' + rand(2, 92).toFixed(1) + '%;width:' + sz.toFixed(1) +
        'px;height:' + sz.toFixed(1) + 'px;animation-delay:' + (-rand(0, 3.6)).toFixed(2) + 's;animation-duration:' +
        rand(2.6, 5.2).toFixed(2) + 's;';
      box.appendChild(s);
    }
  }

  function renderEndingSkyline() {
    const host = els.endingSkyline;
    if (!host) return;
    const theme = currentStage.endingTheme;
    const P = ENDING_PALETTES[theme] || ENDING_PALETTES.sunset;
    const W = Math.max(host.clientWidth || window.innerWidth, 300);
    const H = host.clientHeight || 232;
    let seed = 20261228;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const horizon = Math.round(H * 0.6);
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">';
    svg += '<defs>' +
      '<linearGradient id="mcGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + P.ground[0] + '"/><stop offset="1" stop-color="' + P.ground[1] + '"/></linearGradient>' +
      '<radialGradient id="mcLamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + P.lamp + '" stop-opacity=".95"/><stop offset=".35" stop-color="' + P.lampMid + '" stop-opacity=".45"/><stop offset="1" stop-color="' + P.lampEnd + '" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    // 먼 언덕
    svg += '<path d="M0 ' + (horizon + 8) + ' Q ' + (W * 0.17).toFixed(1) + ' ' + (horizon - 24) + ' ' + (W * 0.36).toFixed(1) + ' ' + (horizon + 2) +
      ' T ' + (W * 0.72).toFixed(1) + ' ' + (horizon - 4) + ' T ' + W + ' ' + (horizon + 6) + ' L ' + W + ' ' + H + ' L 0 ' + H + ' Z" fill="' + P.far + '" opacity="' + P.farOp + '"/>';
    // 빌딩 스카이라인
    let x = -12, i = 0;
    while (x < W + 24) {
      const bw = 24 + rnd() * 52;
      const tall = rnd();
      const bh = tall > 0.8 ? horizon * 0.8 : horizon * (0.3 + rnd() * 0.46);
      const by = horizon - bh + 8;
      const fill = i % 2 ? P.b1 : P.b2;
      svg += '<rect x="' + x.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (H - by).toFixed(1) + '" fill="' + fill + '"/>';
      if (tall > 0.88) {
        svg += '<rect x="' + (x + bw / 2 - 1.5).toFixed(1) + '" y="' + (by - 14).toFixed(1) + '" width="3" height="14" fill="' + P.b1 + '"/>' +
          '<circle cx="' + (x + bw / 2).toFixed(1) + '" cy="' + (by - 15).toFixed(1) + '" r="2.2" fill="' + P.beacon + '"/>';
      }
      const cols = Math.max(1, Math.floor(bw / 11));
      const rows = Math.max(1, Math.floor(bh / 15));
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if (rnd() < P.winOp) {
            const wx = x + 5 + c * 11, wy = by + 8 + r * 15;
            if (wx + 5 < x + bw - 2 && wy + 6 < horizon + 8) {
              const wcol = (theme === 'weekend' && rnd() < 0.45) ? P.winAlt : P.win;
              svg += '<rect x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="5" height="6" rx="1" fill="' + wcol + '" opacity="' + (0.5 + rnd() * 0.5).toFixed(2) + '"/>';
            }
          }
        }
      }
      x += bw + 2 + rnd() * 8;
      i++;
    }
    // 땅
    svg += '<rect x="0" y="' + horizon + '" width="' + W + '" height="' + (H - horizon) + '" fill="url(#mcGround)"/>';
    // 토요일: 달빛 아래 아기 자는 집 두 채
    if (theme === 'moon') {
      const houses = [[W * 0.07, H - 14, 76, 42], [W * 0.76, H - 14, 84, 48]];
      houses.forEach((h) => {
        const hx = h[0], baseY = h[1], hw = h[2], hh = h[3];
        const topY = baseY - hh;
        svg += '<rect x="' + hx.toFixed(1) + '" y="' + topY.toFixed(1) + '" width="' + hw + '" height="' + hh + '" rx="3" fill="#241a52"/>';
        svg += '<path d="M' + (hx - 8).toFixed(1) + ' ' + topY.toFixed(1) + ' L' + (hx + hw / 2).toFixed(1) + ' ' + (topY - 24).toFixed(1) + ' L' + (hx + hw + 8).toFixed(1) + ' ' + topY.toFixed(1) + ' Z" fill="#33256e"/>';
        svg += '<rect x="' + (hx + hw * 0.14).toFixed(1) + '" y="' + (topY + hh * 0.34).toFixed(1) + '" width="13" height="13" rx="2" fill="#ffd98a" opacity=".92"/>';
        svg += '<rect x="' + (hx + hw * 0.60).toFixed(1) + '" y="' + (topY + hh * 0.34).toFixed(1) + '" width="13" height="13" rx="2" fill="#ffe6a8" opacity=".8"/>';
        svg += '<rect x="' + (hx + hw * 0.40).toFixed(1) + '" y="' + (baseY - 16).toFixed(1) + '" width="14" height="16" rx="2" fill="#4a3690" opacity=".85"/>';
      });
    }
    // 가로등
    const lampXs = W < 520 ? [W * 0.15, W * 0.85] : (W < 900 ? [W * 0.12, W * 0.5, W * 0.88] : [W * 0.08, W * 0.32, W * 0.68, W * 0.92]);
    lampXs.forEach((lx) => {
      const base = H - 26, topY = horizon - 46;
      svg += '<circle cx="' + (lx + 14).toFixed(1) + '" cy="' + (topY + 2).toFixed(1) + '" r="46" fill="url(#mcLamp)" opacity=".75"/>';
      svg += '<path d="M' + lx.toFixed(1) + ' ' + base + ' V ' + topY + ' q 0 -12 14 -12" stroke="' + P.lampPole + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
      svg += '<rect x="' + (lx + 7).toFixed(1) + '" y="' + (topY - 9).toFixed(1) + '" width="16" height="8" rx="4" fill="' + P.lampPole + '"/>';
      svg += '<ellipse cx="' + (lx + 15).toFixed(1) + '" cy="' + topY.toFixed(1) + '" rx="9" ry="4" fill="' + P.lamp + '" opacity=".95"/>';
      svg += '<ellipse cx="' + (lx + 15).toFixed(1) + '" cy="' + (base - 4).toFixed(1) + '" rx="40" ry="8" fill="' + P.lampMid + '" opacity=".15"/>';
    });
    // 지평선
    svg += '<rect x="0" y="' + (horizon - 1.5) + '" width="' + W + '" height="3" fill="' + P.horizon + '" opacity=".55"/>';
    svg += '</svg>';
    host.innerHTML = svg;
  }

  /* 공유 */
  function buildShareText() {
    const e = state.ending;
    if (!e) return '';
    const st = STAGES[e.stageId - 1] || currentStage;
    const time = fmtTime(e.timeMs);
    let url = '';
    if (location.protocol.indexOf('http') === 0) {
      try {
        const u = new URL(location.href);
        u.hash = '';
        u.searchParams.set('stage', String(st.id));
        url = u.toString();
      } catch (err) { url = location.href.split('#')[0]; }
    }
    let s = tpl(sv(st.shareLead), { time: time });
    if (lang === 'en') {
      s += '\nTitle: ' + e.titleEntry.en + ' · ' + e.clicks + ' clicks · ' + e.chaos + ' chaos';
    } else {
      s += '\n칭호: ' + e.titleEntry.ko + ' · 클릭 ' + e.clicks + '번 · 혼돈 ' + e.chaos + '개';
    }
    if (url) s += '\n' + url;
    return s;
  }

  async function shareRecord() {
    const text = buildShareText();
    const st = state.ending ? (STAGES[state.ending.stageId - 1] || currentStage) : currentStage;
    const title = sv(st.shareTitle);
    try {
      if (navigator.share) {
        await navigator.share({ title: title, text: text });
        showToast(t('shareDone'));
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (e) { ok = false; }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        ok = document.execCommand('copy');
        ta.remove();
      } catch (e) { ok = false; }
    }
    showToast(ok ? t('copied') : t('shareFail'), ok ? 2900 : 3200);
  }

  /* ======================================================================
     요일 선택 오버레이
     ====================================================================== */
  function renderStageOverlay() {
    const grid = els.stageGrid;
    if (!grid) return;
    els.stageSheetTitle.textContent = t('overlayTitle');
    els.stageSheetSub.textContent = t('overlaySub');
    els.stageLegend.textContent = t('overlayLegend');
    els.stageClose.setAttribute('aria-label', t('overlayClose'));
    grid.innerHTML = '';
    STAGES.forEach((st) => {
      const unlocked = stageUnlocked(st.id);
      const cleared = !!progress.best[st.id];
      const star = stageStarred(st.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stage-card' + (unlocked ? '' : ' is-locked') + (st.id === currentStage.id ? ' is-current' : '') + (cleared ? ' is-cleared' : '');
      btn.dataset.stage = String(st.id);
      btn.dataset.state = !unlocked ? 'locked' : (star ? 'star' : (cleared ? 'cleared' : 'open'));
      btn.disabled = !unlocked;
      const name = (!unlocked && st.id === MAX_STAGE) ? t('hiddenBossName') : sv(st.short);
      btn.setAttribute('aria-label', sv(st.glyph) + ' ' + name);
      const icon = !unlocked ? '🔒' : (star ? '⭐' : (cleared ? '✅' : ''));
      const meta = unlocked ? st.range : t('overlayLocked');
      let bestLine = '';
      if (unlocked && cleared) bestLine = tpl(t('overlayBest'), { t: fmtTime(progress.best[st.id].timeMs) });
      else if (unlocked) bestLine = t('overlayClear');
      btn.innerHTML =
        (st.id === currentStage.id ? '<span class="sc-now">' + esc(t('overlayNow')) + '</span>' : '') +
        '<span class="sc-day" style="background:' + st.accent + '">' + esc(sv(st.glyph)) + '</span>' +
        '<span class="sc-body"><span class="sc-name">' + esc(name) + '</span>' +
        '<span class="sc-meta">' + esc(meta) + '</span>' +
        '<span class="sc-best"' + (unlocked && cleared ? '' : ' style="color:#a3a39c"') + '>' + esc(bestLine) + '</span></span>' +
        (icon ? '<span class="sc-state">' + icon + '</span>' : '');
      if (unlocked) {
        btn.addEventListener('click', () => { goToStage(st.id); });
      }
      grid.appendChild(btn);
    });
  }

  function openOverlay() {
    if (!els.stageOverlay || overlayOpen) return;
    overlayOpen = true;
    renderStageOverlay();
    els.stageOverlay.hidden = false;
    els.dayBadge.setAttribute('aria-expanded', 'true');
    lastTs = 0;
    Sound.init();
    Sound.uiTick();
  }
  function closeOverlay(silent) {
    if (!els.stageOverlay || els.stageOverlay.hidden) { overlayOpen = false; return; }
    overlayOpen = false;
    els.stageOverlay.hidden = true;
    els.dayBadge.setAttribute('aria-expanded', 'false');
    lastTs = 0;
    if (!silent) Sound.uiTick();
  }

  function applyStageUI() {
    const st = currentStage;
    els.app.dataset.stage = st.key;
    els.app.style.setProperty('--accent', st.accent);
    els.app.style.setProperty('--accent-soft', st.accentSoft);
    els.ending.dataset.theme = st.endingTheme;
    els.clockDay.textContent = state.phase === 'ending' ? sv(st.clockDayEnd) : sv(st.glyph);
    els.clockWarn.textContent = sv(st.clockWarn);
    els.dayBadge.setAttribute('aria-label', t('dayBadgeAria') + ' · ' + sv(st.dayName));
    setThemeColor(st.themeColor || '#fbfbf8');
    updateWorkBtnLabels();
  }

  /* ======================================================================
     초기화 · 리셋
     ====================================================================== */
  function updateTitle() {
    if (state.phase === 'ending') { document.title = sv(currentStage.tabEnding); return; }
    if (state.owned.has('title')) document.title = sv(currentStage.tabTitle);
    else document.title = t('tabUntitled');
  }

  const FAVICON_START = "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect x='18' y='10' width='64' height='80' rx='8' fill='#ffffff' stroke='#141414' stroke-width='5'/><path d='M32 34h36M32 50h36M32 66h22' stroke='#c9c9c9' stroke-width='5' stroke-linecap='round'/></svg>");
  const FAVICON_ENDING = "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2a1c58'/><stop offset='.62' stop-color='#e26d5c'/><stop offset='1' stop-color='#ffc878'/></linearGradient></defs><rect x='8' y='8' width='84' height='84' rx='22' fill='url(#g)'/><circle cx='50' cy='62' r='20' fill='#ffe3a4'/><rect x='8' y='74' width='84' height='18' rx='0' fill='#1b1236'/></svg>");
  function faviconUrl(kind) {
    const st = currentStage;
    if (kind === 'title') {
      return "data:image/svg+xml," + encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect x='8' y='8' width='84' height='84' rx='22' fill='" + st.accent +
        "'/><text x='50' y='70' font-size='56' font-family='Arial,sans-serif' font-weight='900' text-anchor='middle' fill='#ffffff'>" + st.letter + "</text></svg>");
    }
    if (kind === 'ending') return FAVICON_ENDING;
    return FAVICON_START;
  }
  function setFavicon(kind) {
    if (els.favicon) els.favicon.setAttribute('href', faviconUrl(kind));
  }
  function setThemeColor(color) {
    if (els.themeMeta) els.themeMeta.setAttribute('content', color);
  }

  function fitWorkLabel() {
    if (!els || !els.workBtnLabel) return;
    const el = els.workBtnLabel;
    el.style.fontSize = '';
    const btnW = els.workBtn.clientWidth;
    if (!btnW) return;
    const avail = btnW - 24;
    const w = el.scrollWidth;
    if (w > avail) {
      const cur = parseFloat(getComputedStyle(el).fontSize) || 34;
      el.style.fontSize = Math.max(15, Math.floor(cur * avail / w)) + 'px';
    }
  }

  function updateWorkBtnLabels() {
    const st = currentStage;
    if (state.leaveReady) {
      els.workBtnLabel.textContent = sv(st.leave);
      els.workBtnSub.textContent = sv(st.leaveSub);
      els.workBtn.setAttribute('aria-label', sv(st.leave));
    } else {
      els.workBtnLabel.textContent = 'CLICK';
      els.workBtnSub.textContent = '';
      els.workBtn.setAttribute('aria-label', 'CLICK');
    }
    fitWorkLabel();
  }

  function applyLang() {
    document.documentElement.lang = lang;
    $$('.lang-opt').forEach((o) => o.classList.toggle('is-active', o.dataset.lang === lang));
    els.hudLabel.textContent = t('dopamine');
    els.dockTitle.textContent = t('dockTitle');
    els.upFabLabel.textContent = t('upFab');
    els.dockClose.setAttribute('aria-label', t('dockCloseAria'));
    updateDockHeader();
    updateDockAlert(true);
    updateWorkBtnLabels();
    const st = currentStage;
    els.clockWarn.textContent = sv(st.clockWarn);
    if (state.phase === 'ending') {
      els.clockDay.textContent = sv(st.clockDayEnd);
    } else {
      els.clockDay.textContent = sv(st.glyph);
    }
    els.dayBadge.setAttribute('aria-label', t('dayBadgeAria') + ' · ' + sv(st.dayName));
    els.muteBtn.setAttribute('aria-label', Sound.muted ? t('unmuteAria') : t('muteAria'));
    applyHaptics();
    els.langBtn.setAttribute('aria-label', lang === 'ko' ? '언어 전환: English' : 'Switch language: 한국어');
    updateTitle();
    updateHud(true);
    if (!els.ticker.hidden) buildTicker();
    // 열려 있던 보안 팝업은 닫고 다음 팝업부터 새 언어로
    try { window.dispatchEvent(new CustomEvent('mc-lang')); } catch (e) { /* noop */ }
    $$('.sec-popup').forEach((p) => p.remove());
    $$('.quiz-backdrop').forEach((p) => p.remove());
    widgets.forEach((w) => { if (w && w.refreshLang) { try { w.refreshLang(); } catch (e) { /* noop */ } } });
    if (state.phase === 'playing') renderDock(null);
    if (state.phase === 'ending') renderEnding();
    if (overlayOpen) renderStageOverlay();
    refreshMetrics();
    later(fitWorkLabel, 60);
  }

  function setLang(next) {
    if (next !== 'ko' && next !== 'en') return;
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem('mc_lang', lang); } catch (e) { /* noop */ }
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url.toString());
    } catch (e) { /* noop */ }
    applyLang();
    Sound.uiTick();
  }

  function applyMute() {
    els.muteBtn.classList.toggle('is-muted', Sound.muted);
    els.muteBtn.setAttribute('aria-label', Sound.muted ? t('unmuteAria') : t('muteAria'));
  }
  function toggleMute() {
    Sound.init();
    Sound.muted = !Sound.muted;
    if (Sound.ctx) Sound.setMuted(Sound.muted);
    try { localStorage.setItem('mc_mute', Sound.muted ? '1' : '0'); } catch (e) { /* noop */ }
    applyMute();
    if (!Sound.muted) Sound.uiTick();
  }

  function applyHaptics() {
    const b = els.hapticsBtn;
    if (!b) return;
    b.hidden = !Haptics.supported;
    b.classList.toggle('is-off', !Haptics.enabled);
    b.setAttribute('aria-pressed', Haptics.enabled ? 'true' : 'false');
    b.setAttribute('aria-label', Haptics.enabled ? t('hapticsOnAria') : t('hapticsOffAria'));
    b.title = t('hapticsTitle') + ' (H)';
  }
  function toggleHaptics() {
    if (!Haptics.supported) { showToast(t('hapticsUnsupported'), 2200); return; }
    Haptics.enabled = !Haptics.enabled;
    try { localStorage.setItem('mc_haptics', Haptics.enabled ? '1' : '0'); } catch (e) { /* noop */ }
    applyHaptics();
    if (Haptics.enabled) Haptics.pulse(10);
    Sound.uiTick();
    showToast(Haptics.enabled ? t('hapticsOnToast') : t('hapticsOffToast'), 1600);
  }

  function resetGame() {
    state.session += 1;
    clearAllTimers();
    if (bannerTimer) { clearTimeout(bannerTimer); bannerTimer = 0; }
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
    if (pressTimer) { clearTimeout(pressTimer); pressTimer = 0; }
    widgets.forEach((w) => { if (w && w.destroy) { try { w.destroy(); } catch (e) { /* noop */ } } });
    widgets = [];
    Sound.stopLofi();
    Sound.stopEndingMelody();

    state.phase = 'start';
    state.dopamine = 0; state.earned = 0; state.spent = 0; state.cps = 0;
    state.clicks = 0; state.crits = 0;
    state.owned = new Set();
    state.elapsedMs = 0; state.lastClickAt = 0; state.combo = 0;
    state.leaveReady = false; state.cupsShown = 0; state.ending = null;
    state.clickPower = 1;
    state.cardCount = 0;
    state.globalMult = 1;

    els.app.dataset.phase = 'start';
    els.app.dataset.chaos = '0';
    els.app.classList.remove('has-ticker');
    els.layer.innerHTML = '';
    els.fxLayer.innerHTML = '';
    els.clickPops.innerHTML = '';
    els.newsTrack.innerHTML = '';
    els.ticker.hidden = true;
    els.vignette.hidden = true;
    els.flash.classList.remove('is-flash');
    els.banner.classList.remove('is-show', 'is-green');
    els.banner.innerHTML = '';
    els.dopNum.textContent = '0';
    els.cpsRow.hidden = true;
    els.cpsText.textContent = '';
    els.workBtn.classList.remove('is-coffee', 'is-leave', 'is-pressed', 'is-tapped');
    els.workBtnLabel.style.fontSize = '';
    els.tapFx.innerHTML = '';
    els.btnWrap.classList.remove('is-shake', 'is-shake-big');
    hideComboBadge();
    els.btnCup.hidden = true;
    els.coffeeIv.hidden = true;
    els.ringFg.classList.remove('is-leave');
    els.app.dataset.dock = 'closed';
    els.dock.classList.remove('is-open');
    els.dock.setAttribute('aria-hidden', 'true');
    els.dockList.innerHTML = '';
    els.dockProgress.style.width = '0%';
    resetDockAlert();
    els.ending.hidden = true;
    els.cutFlash.classList.remove('is-cut');
    els.clockChip.classList.remove('is-warn', 'is-done');
    els.clockWarn.hidden = true;
    els.clockTime.textContent = currentStage.startText;
    lastClockText = currentStage.startText;
    els.toast.classList.remove('is-show');

    lastShownDop = -1; lastCpsText = ''; lastAffordKey = ''; lastRingProg = -1; lastTs = 0;
    applyStageUI();
    updateTitle();
    setFavicon('start');
    updateDockHeader();
    updateHud(true);
    updateRing(true);
    refreshMetrics();
    later(fitWorkLabel, 60);
  }

  function goToStage(id, opts) {
    const n = Math.round(Number(id));
    if (!(n >= 1 && n <= MAX_STAGE)) return;
    if (n > urlStageAccess) urlStageAccess = n;
    currentStage = STAGES[n - 1];
    closeOverlay(true);
    resetGame();
    try {
      const url = new URL(location.href);
      url.searchParams.set('stage', String(n));
      history.replaceState(null, '', url.toString());
    } catch (e) { /* noop */ }
    if (!opts || !opts.silent) Sound.uiTick();
  }

  /* ======================================================================
     이벤트 바인딩 · 시작
     ====================================================================== */
  function bindEvents() {
    els.workBtn.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      performWork(e);
    });
    els.workBtn.addEventListener('click', (e) => {
      // 키보드(Enter)로 발생한 click만 처리 (포인터 클릭은 pointerdown에서 처리)
      if (e.detail === 0) performWork(null);
    });

    els.langBtn.addEventListener('click', () => setLang(lang === 'ko' ? 'en' : 'ko'));
    els.muteBtn.addEventListener('click', toggleMute);
    els.hapticsBtn.addEventListener('click', toggleHaptics);
    els.shareBtn.addEventListener('click', shareRecord);
    els.restartBtn.addEventListener('click', () => { Sound.uiTick(); resetGame(); });
    els.nextBtn.addEventListener('click', () => {
      const next = currentStage.nextStage;
      if (next) goToStage(next.id);
    });
    els.homeBtn.addEventListener('click', () => goToStage(1));

    els.dayBadge.addEventListener('click', () => {
      if (overlayOpen) closeOverlay(); else openOverlay();
    });
    els.stageClose.addEventListener('click', () => closeOverlay());
    els.stageBackdrop.addEventListener('click', () => closeOverlay());

    // 강화 시트: 플로팅 버튼으로 열기 · ✕/바깥(백드롭)/Esc로 닫기
    els.upFab.addEventListener('click', () => {
      if (dockIsOpen()) setDockOpen(false);
      else setDockOpen(true);
    });
    els.dockClose.addEventListener('click', () => setDockOpen(false));
    els.dockBackdrop.addEventListener('click', () => setDockOpen(false));

    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Escape') {
        if (overlayOpen) { e.preventDefault(); closeOverlay(); }
        else if (dockIsOpen()) { e.preventDefault(); setDockOpen(false); }
        return;
      }
      if (overlayOpen) return;
      if (e.code === 'KeyM') { toggleMute(); return; }
      if (e.code === 'KeyH') { toggleHaptics(); return; }
      if (e.code === 'Space' || e.code === 'Enter') {
        const ae = document.activeElement;
        if (state.phase === 'ending') return;
        if (ae && ae !== els.workBtn && (ae.tagName === 'BUTTON' || ae.tagName === 'A' || ae.tagName === 'INPUT')) return;
        if (e.code === 'Enter' && ae === els.workBtn) return; // 네이티브 click(detail 0)으로 처리
        e.preventDefault();
        if (e.repeat) return;
        performWork(null);
      }
    });

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        refreshMetrics();
        widgets.forEach((w) => { if (w && w.onResize) { try { w.onResize(); } catch (e) { /* noop */ } } });
        if (state.phase === 'playing') {
          const visKey = visibleUpgrades().map((u) => u.id).join(',');
          if (els.dockList && els.dockList.children.length !== visibleUpgrades().length) renderDock(null);
          else if (els.dockList && els.dockList.dataset.key !== visKey) { els.dockList.dataset.key = visKey; renderDock(null); }
        }
        if (state.phase === 'ending') renderEndingSkyline();
        fitWorkLabel();
      }, 140);
    }, { passive: true });

    window.addEventListener('orientationchange', () => {
      setTimeout(() => { refreshMetrics(); if (state.phase === 'ending') renderEndingSkyline(); fitWorkLabel(); }, 300);
    });
  }

  function init() {
    cacheEls();
    // 언어: URL ?lang= 우선, 없으면 저장값, 기본 ko
    let urlLang = null;
    try { urlLang = new URLSearchParams(location.search).get('lang'); } catch (e) { /* noop */ }
    let storedLang = null;
    try { storedLang = localStorage.getItem('mc_lang'); } catch (e) { /* noop */ }
    lang = (urlLang === 'en' || urlLang === 'ko') ? urlLang : ((storedLang === 'en' || storedLang === 'ko') ? storedLang : 'ko');
    // 진행 상황
    progress = loadProgress();
    // 스테이지: ?stage=1..6 (직접 접근 허용, 없으면 월요일)
    let stageParam = null;
    try { stageParam = new URLSearchParams(location.search).get('stage'); } catch (e) { /* noop */ }
    let sid = parseInt(stageParam, 10);
    if (!(sid >= 1 && sid <= MAX_STAGE)) sid = 1;
    currentStage = STAGES[sid - 1];
    urlStageAccess = sid;
    // 음소거
    try { Sound.muted = localStorage.getItem('mc_mute') === '1'; } catch (e) { Sound.muted = false; }
    // 진동 설정 (기본 ON)
    try { Haptics.enabled = localStorage.getItem('mc_haptics') !== '0'; } catch (e) { Haptics.enabled = true; }
    applyMute();
    applyLang();
    resetGame();
    bindEvents();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { refreshMetrics(); fitWorkLabel(); }).catch(() => {});
    }
    requestAnimationFrame(frame);

    // 디버그용 읽기 전용 스냅샷 (테스트 편의)
    window.mondayClickerSnapshot = function () {
      const st = currentStage;
      return {
        stage: st.id, stageKey: st.key, stageShort: sv(st.short), stageRange: st.range, endingTheme: st.endingTheme,
        unlockedStage: progress.unlockedStage, urlStageAccess: urlStageAccess, cleared: Object.keys(progress.best).map(Number),
        overlayOpen: overlayOpen,
        clockDay: els.clockDay.textContent, clock: els.clockTime.textContent,
        workLabel: els.workBtnLabel.textContent, leaveLabel: sv(st.leave),
        phase: state.phase, dopamine: state.dopamine, earned: state.earned, spent: state.spent, cps: state.cps, clicks: state.clicks,
        owned: Array.from(state.owned), chaos: countChaos(), elapsedMs: Math.round(state.elapsedMs),
        leaveReady: state.leaveReady, clickPower: state.clickPower, title: document.title,
        lang: lang, muted: Sound.muted,
        combo: state.combo, haptics: Haptics.enabled, hapticsSupported: Haptics.supported,
        comboBadge: els.comboBadge ? els.comboBadge.classList.contains('is-show') : false,
        dockOpen: dockIsOpen(),
        dockAlert: els.upFab ? els.upFab.classList.contains('is-alert') : false,
        dockBadge: els.upFabBadge && !els.upFabBadge.hidden ? els.upFabBadge.textContent : null,
        dockFabHidden: els.upFab ? els.upFab.classList.contains('is-hidden') : true,
        dockFabPing: els.upFab ? els.upFab.classList.contains('is-ping') : false,
        dockNew: els.upFabNew ? !els.upFabNew.hidden : false,
        dockCards: els.dockList ? els.dockList.children.length : 0,
        affordable: state.phase === 'playing' && !state.leaveReady ? affordableUpgrades().map((u) => u.id) : [],
        audio: Sound.ctx ? Sound.ctx.state : 'none', lofi: !!Sound.lofi, melody: !!Sound.melody,
        ending: state.ending ? {
          timeMs: Math.round(state.ending.timeMs), clicks: state.ending.clicks, chaos: state.ending.chaos,
          title: state.ending.titleEntry[lang === 'en' ? 'en' : 'ko'], isNewBest: state.ending.isNewBest,
          stageId: state.ending.stageId, h1: els.endingH1.textContent,
          nextLabel: els.nextBtn.hidden ? null : els.nextBtnLabel.textContent,
          sharePrimary: els.shareBtn.classList.contains('ebtn-primary')
        } : null,
        best: loadBest(st.id),
        widgets: widgets.map((w) => w.id)
      };
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
