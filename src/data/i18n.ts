import type { Language, QuestionCategory, RankTier } from '../types/game.ts';

export interface Translations {
  brandName: string;
  navHome: string;
  navArena: string;
  navPacks: string;
  navLeaderboard: string;
  navRewards: string;
  playNow: string;
  signIn: string;
  signOut: string;
  cloudSynced: string;
  localGuest: string;
  offlineMode: string;
  onlineReady: string;
  heroTitle: string;
  heroSubtitle: string;
  startSolo: string;
  challengeFriends: string;
  offlinePlayBtn: string;
  weeklyDropLabel: string;
  nextUpdateIn: string;
  questionsReady: string;
  questionLabel: string;
  walkAway: string;
  confirmFinal: string;
  finalAnswerPrompt: string;
  correctLabel: string;
  wrongLabel: string;
  shieldSaved: string;
  timeUp: string;
  lifelinesTitle: string;
  itemsTitle: string;
  prizeLadderTitle: string;
  lifeline5050: string;
  lifelinePhone: string;
  lifelineAudience: string;
  lifelineSwitch: string;
  itemTimeFreeze: string;
  itemTimeFreezeDesc: string;
  itemSafetyShield: string;
  itemSafetyShieldDesc: string;
  itemDoublePrize: string;
  itemDoublePrizeDesc: string;
  itemExpertHint: string;
  itemExpertHintDesc: string;
  advisorTitle: string;
  advisorCalling: string;
  audienceTitle: string;
  hintTitle: string;
  close: string;
  playAgain: string;
  backToMenu: string;
  victoryTitle: string;
  gameOverTitle: string;
  walkAwayTitle: string;
  prizeWon: string;
  goldEarned: string;
  highestReached: string;
  shopTitle: string;
  buyItem: string;
  owned: string;
  notEnoughGold: string;
  multiplayerTitle: string;
  multiplayerSubtitle: string;
  createRoom: string;
  joinRoom: string;
  roomCodePlaceholder: string;
  publicRooms: string;
  noPublicRooms: string;
  copyInvite: string;
  copied: string;
  readyBtn: string;
  cancelReady: string;
  startMatch: string;
  leaveRoom: string;
  waitingHost: string;
  roundsLabel: string;
  privateRoom: string;
  publicRoom: string;
  roundProgress: string;
  answeredCount: string;
  matchFinished: string;
  winnerLabel: string;
  packsTitle: string;
  packsSubtitle: string;
  downloadOffline: string;
  downloaded: string;
  removePack: string;
  playWithPack: string;
  allDownloadedPacks: string;
  coreIncluded: string;
  newThisWeek: string;
  leaderboardTitle: string;
  leaderboardSubtitle: string;
  rankCol: string;
  playerCol: string;
  tierCol: string;
  levelCol: string;
  scoreCol: string;
  signInForLeaderboard: string;
  emptyLeaderboard: string;
  rewardsTitle: string;
  rewardsSubtitle: string;
  claimReward: string;
  claimed: string;
  locked: string;
  requirementLabel: string;
  settingsTitle: string;
  soundOn: string;
  soundOff: string;
  liteModeLabel: string;
  liteModeDesc: string;
  cloudBackupTitle: string;
  syncNow: string;
  lastSynced: string;
  installApp: string;
  iosInstallTitle: string;
  iosInstallStep1: string;
  iosInstallStep2: string;
  categories: Record<QuestionCategory, string>;
  tiers: Record<RankTier, string>;
  safeMilestoneTag: string;
  doubleActiveTag: string;
  shieldActiveTag: string;
  frozenTag: string;
  youLabel: string;
  hostLabel: string;
  readyTag: string;
  waitingTag: string;
  connectionLost: string;
  reconnecting: string;
  continueNext: string;
  explanationLabel: string;
  downloadAllOffline: string;
  allCategories: string;
  streakLabel: string;
  speedBonusLabel: string;
  totalBankLabel: string;
  categoryFilterTitle: string;
  voiceOn: string;
  voiceOff: string;
  dailyChallengeTitle: string;
  dailyChallengeDesc: string;
  dailyChallengePlay: string;
  dailyCompleted: string;
  dailyCheckInTitle: string;
  checkInClaim: string;
  checkedInToday: string;
  dayStreak: string;
  quickMatchTitle: string;
  quickMatchSubtitle: string;
  findOpponent: string;
  cancelSearch: string;
  searchingOpponent: string;
  queueWaiting: string;
  rankedMatchTag: string;
  pvpDivisions: Record<'bronze' | 'silver' | 'gold' | 'platinum' | 'legend', string>;
  aiPackTitle: string;
  aiPackSubtitle: string;
  aiTopicPlaceholder: string;
  aiGenerateBtn: string;
  aiGenerating: string;
  aiCustomTag: string;
  studyTitle: string;
  studySubtitle: string;
  radarTitle: string;
  mistakesTitle: string;
  noMistakesYet: string;
  practiceMistakes: string;
  clearMistake: string;
  accuracyLabel: string;
  achievementsTitle: string;
  achievementsSubtitle: string;
  framesTitle: string;
  equipFrame: string;
  equippedLabel: string;
  unlockedLabel: string;
  practiceModeTag: string;
  dailyModeTag: string;
  musicOn: string;
  musicOff: string;
  hapticsOn: string;
  hapticsOff: string;
  blitzTitle: string;
  blitzSubtitle: string;
  blitzPlayBtn: string;
  blitzBestLabel: string;
  blitzComboLabel: string;
  blitzBonusTime: string;
  blitzAnsweredLabel: string;
  royaleTitle: string;
  royaleSubtitle: string;
  royaleQuickBtn: string;
  royaleCreateBtn: string;
  royaleAliveLabel: string;
  royaleEliminatedTag: string;
  royaleSuddenSave: string;
  royalePotLabel: string;
  royaleSpectating: string;
  royaleFillBotsNote: string;
  aiExplainBtn: string;
  aiExplaining: string;
  aiMemoryTipLabel: string;
  aiFunFactLabel: string;
  studioTitle: string;
  studioSubtitle: string;
  studioCreateBtn: string;
  studioEditBtn: string;
  studioImportTitle: string;
  studioImportPlaceholder: string;
  studioImportBtn: string;
  studioPublishBtn: string;
  studioPublishing: string;
  studioShareCodeLabel: string;
  studioSaveLocalBtn: string;
  studioAddQuestion: string;
  studioPackTitlePlaceholder: string;
  studioPackDescPlaceholder: string;
  clanTabLabel: string;
  globalTabLabel: string;
  clanTitle: string;
  clanSubtitle: string;
  clanCreateBtn: string;
  clanJoinBtn: string;
  clanLeaveBtn: string;
  clanNamePlaceholder: string;
  clanTagPlaceholder: string;
  clanDescPlaceholder: string;
  clanWeeklyPts: string;
  clanMembersLabel: string;
  clanChestTitle: string;
  clanChestClaim: string;
  clanChestClaimed: string;
  clanChestGoal: string;
  clanSignInNote: string;
  emotesLabel: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  vi: {
    brandName: 'Triệu Phú Đấu Trí',
    navHome: 'Trang chủ',
    navArena: 'Thách đấu',
    navPacks: 'Kho câu hỏi',
    navLeaderboard: 'Bảng xếp hạng',
    navRewards: 'Quà & Vật phẩm',
    playNow: 'Chơi ngay',
    signIn: 'Đăng nhập Google',
    signOut: 'Đăng xuất',
    cloudSynced: 'Đã sao lưu đám mây',
    localGuest: 'Chơi khách (Cục bộ)',
    offlineMode: 'Chế độ ngoại tuyến — Đang dùng kho câu hỏi đã tải',
    onlineReady: 'Trực tuyến',
    heroTitle: 'Chinh phục đỉnh cao 15 câu hỏi triệu phú',
    heroSubtitle: 'Tranh tài trí tuệ trực tuyến cùng bạn bè hoặc luyện tập ngoại tuyến mọi lúc với bộ câu hỏi cập nhật mỗi tuần và hệ thống vật phẩm hỗ trợ chiến thuật.',
    startSolo: 'Bắt đầu 15 câu hỏi',
    challengeFriends: 'Thách đấu bạn bè',
    offlinePlayBtn: 'Chơi ngoại tuyến',
    weeklyDropLabel: 'Gói câu hỏi tuần mới nhất',
    nextUpdateIn: 'Cập nhật tuần mới sau',
    questionsReady: 'câu hỏi sẵn sàng',
    questionLabel: 'Câu',
    walkAway: 'Dừng cuộc chơi',
    confirmFinal: 'Chốt đáp án',
    finalAnswerPrompt: 'Đây có phải câu trả lời cuối cùng của bạn?',
    correctLabel: 'Chính xác',
    wrongLabel: 'Chưa chính xác',
    shieldSaved: 'Khiên bảo vệ đã cứu bạn! Hãy chọn lại đáp án khác.',
    timeUp: 'Hết giờ',
    lifelinesTitle: 'Quyền trợ giúp',
    itemsTitle: 'Vật phẩm hỗ trợ',
    prizeLadderTitle: 'Thang tiền thưởng',
    lifeline5050: '50:50',
    lifelinePhone: 'Gọi người thân',
    lifelineAudience: 'Hỏi khán giả',
    lifelineSwitch: 'Đổi câu hỏi',
    itemTimeFreeze: 'Đóng băng giờ',
    itemTimeFreezeDesc: 'Dừng đồng hồ đếm ngược cho câu hỏi hiện tại',
    itemSafetyShield: 'Khiên bảo vệ',
    itemSafetyShieldDesc: 'Chặn 1 lần chọn sai và cho phép chọn lại',
    itemDoublePrize: 'Nhân đôi thưởng',
    itemDoublePrizeDesc: 'Nhân đôi điểm số và vàng nhận được trong ván',
    itemExpertHint: 'Gợi ý chuyên gia',
    itemExpertHintDesc: 'Mở khóa manh mối kiến thức cho câu hỏi khó',
    advisorTitle: 'Chuyên gia tư vấn trực tuyến',
    advisorCalling: 'Đang kết nối cuộc gọi...',
    audienceTitle: 'Kết quả khảo sát khán giả trường quay',
    hintTitle: 'Gợi ý từ chuyên gia',
    close: 'Đóng',
    playAgain: 'Chơi ván mới',
    backToMenu: 'Về sảnh chính',
    victoryTitle: 'Chúc mừng Tân Triệu Phú!',
    gameOverTitle: 'Kết thúc lượt thi',
    walkAwayTitle: 'Bảo toàn tiền thưởng thành công',
    prizeWon: 'Tiền thưởng đạt được',
    goldEarned: 'Vàng nhận được',
    highestReached: 'Cấp độ cao nhất',
    shopTitle: 'Cửa hàng vật phẩm hỗ trợ',
    buyItem: 'Đổi bằng vàng',
    owned: 'Đang có',
    notEnoughGold: 'Chưa đủ vàng',
    multiplayerTitle: 'Phòng thách đấu trực tuyến',
    multiplayerSubtitle: 'Tạo phòng riêng mời bạn bè bằng mã phòng hoặc tham gia sảnh mở thời gian thực.',
    createRoom: 'Tạo phòng mới',
    joinRoom: 'Vào phòng',
    roomCodePlaceholder: 'Nhập mã phòng (VD: VN84K2)',
    publicRooms: 'Phòng chờ đang mở',
    noPublicRooms: 'Chưa có phòng công khai nào. Hãy tạo phòng mới để thách đấu ngay.',
    copyInvite: 'Sao chép link mời',
    copied: 'Đã sao chép',
    readyBtn: 'Sẵn sàng',
    cancelReady: 'Hủy sẵn sàng',
    startMatch: 'Bắt đầu trận đấu',
    leaveRoom: 'Rời phòng',
    waitingHost: 'Đang chờ chủ phòng bắt đầu...',
    roundsLabel: 'Số câu hỏi',
    privateRoom: 'Phòng riêng tư',
    publicRoom: 'Phòng công khai',
    roundProgress: 'Vòng',
    answeredCount: 'đã trả lời',
    matchFinished: 'Tổng kết trận đấu',
    winnerLabel: 'Quán quân',
    packsTitle: 'Thư viện câu hỏi & Cập nhật hàng tuần',
    packsSubtitle: 'Tải xuống các gói câu hỏi để chơi mượt mà không cần mạng ở vùng kết nối kém.',
    downloadOffline: 'Tải về chơi Offline',
    downloaded: 'Đã lưu ngoại tuyến',
    removePack: 'Gỡ bản tải',
    playWithPack: 'Chơi bộ này',
    allDownloadedPacks: 'Tổng hợp tất cả bộ đã tải',
    coreIncluded: 'Có sẵn Offline',
    newThisWeek: 'Mới tuần này',
    leaderboardTitle: 'Bảng xếp hạng toàn cầu',
    leaderboardSubtitle: 'Cạnh tranh thành tích cao nhất với người chơi trên toàn thế giới.',
    rankCol: 'Hạng',
    playerCol: 'Người chơi',
    tierCol: 'Danh hiệu',
    levelCol: 'Mốc câu',
    scoreCol: 'Điểm cao nhất',
    signInForLeaderboard: 'Đăng nhập Google để đồng bộ điểm số và xem bảng xếp hạng toàn cầu trực tiếp.',
    emptyLeaderboard: 'Hãy là người đầu tiên ghi tên lên bảng xếp hạng toàn cầu!',
    rewardsTitle: 'Phần thưởng độc quyền & Kho vật phẩm',
    rewardsSubtitle: 'Hoàn thành các cột mốc đỉnh cao để nhận quà tặng độc quyền và nâng cấp túi vật phẩm.',
    claimReward: 'Nhận thưởng',
    claimed: 'Đã nhận',
    locked: 'Chưa mở khóa',
    requirementLabel: 'Điều kiện',
    settingsTitle: 'Cài đặt & Tối ưu thiết bị',
    soundOn: 'Âm thanh: Bật',
    soundOff: 'Âm thanh: Tắt',
    liteModeLabel: 'Chế độ nhẹ (Thiết bị cũ)',
    liteModeDesc: 'Tắt hiệu ứng mờ nền để tăng tốc độ khung hình trên máy cấu hình thấp',
    cloudBackupTitle: 'Sao lưu đám mây & Đồng bộ đa nền tảng',
    syncNow: 'Đồng bộ ngay',
    lastSynced: 'Trạng thái đồng bộ',
    installApp: 'Cài đặt ứng dụng',
    iosInstallTitle: 'Cài đặt trên iPhone / iPad',
    iosInstallStep1: '1. Nhấn nút Chia sẻ (Share) ở thanh công cụ Safari.',
    iosInstallStep2: '2. Kéo xuống và chọn Thêm vào Màn hình chính.',
    categories: {
      science: 'Khoa học',
      history: 'Lịch sử',
      geography: 'Địa lý',
      culture: 'Văn hóa & Nghệ thuật',
      sports: 'Thể thao',
      technology: 'Công nghệ',
      nature: 'Tự nhiên',
      literature: 'Văn học',
    },
    tiers: {
      challenger: 'Thí sinh mới',
      scholar: 'Học giả',
      master: 'Bậc thầy',
      grandmaster: 'Đại kiện tướng',
      millionaire: 'Triệu phú',
    },
    safeMilestoneTag: 'Mốc an toàn',
    doubleActiveTag: 'Đang kích hoạt x2',
    shieldActiveTag: 'Khiên đang bật',
    frozenTag: 'Đã đóng băng giờ',
    youLabel: 'Bạn',
    hostLabel: 'Chủ phòng',
    readyTag: 'Sẵn sàng',
    waitingTag: 'Đang chờ',
    connectionLost: 'Mất kết nối máy chủ phòng chờ',
    reconnecting: 'Đang kết nối lại...',
    continueNext: 'Câu tiếp theo',
    explanationLabel: 'Kiến thức mở rộng',
    downloadAllOffline: 'Tải trọn bộ 105 câu Offline',
    allCategories: 'Tất cả chủ đề',
    streakLabel: 'Chuỗi đúng',
    speedBonusLabel: 'Thưởng nhanh',
    totalBankLabel: 'Kho câu hỏi',
    categoryFilterTitle: 'Chủ đề ưu tiên',
    voiceOn: 'MC đọc: Bật',
    voiceOff: 'MC đọc: Tắt',
    dailyChallengeTitle: 'Thử thách 15 câu hôm nay',
    dailyChallengeDesc: 'Cùng bộ đề chung toàn cầu mỗi ngày · Thưởng +300 vàng khi hoàn thành',
    dailyChallengePlay: 'Chơi đề hôm nay',
    dailyCompleted: 'Đã hoàn thành hôm nay',
    dailyCheckInTitle: 'Điểm danh chuỗi 7 ngày',
    checkInClaim: 'Nhận quà hôm nay',
    checkedInToday: 'Đã điểm danh',
    dayStreak: 'ngày liên tiếp',
    quickMatchTitle: 'Đấu hạng 1v1 nhanh',
    quickMatchSubtitle: 'Ghép cặp đối thủ tự động 8 câu siêu tốc để leo bậc Xếp hạng mùa giải.',
    findOpponent: 'Tìm đối thủ ngay',
    cancelSearch: 'Hủy tìm trận',
    searchingOpponent: 'Đang ghép đối thủ xứng tầm...',
    queueWaiting: 'người đang chờ',
    rankedMatchTag: 'Đấu hạng 1v1',
    pvpDivisions: {
      bronze: 'Đồng',
      silver: 'Bạc',
      gold: 'Vàng',
      platinum: 'Bạch Kim',
      legend: 'Huyền Thoại',
    },
    aiPackTitle: 'Tạo bộ 15 câu hỏi theo chủ đề riêng bằng AI',
    aiPackSubtitle: 'Nhập bất kỳ chủ đề nào (Bóng đá, Anime, Lịch sử, Lập trình...) để tạo ngay bộ đề có giải thích và lưu chơi ngoại tuyến.',
    aiTopicPlaceholder: 'VD: Lịch sử bóng đá World Cup, Vũ trụ học, Ẩm thực Việt...',
    aiGenerateBtn: 'Tạo bộ 15 câu',
    aiGenerating: 'AI đang biên soạn 15 câu hỏi...',
    aiCustomTag: 'Bộ AI tự tạo',
    studyTitle: 'Sổ tay ôn tập & Năng lực',
    studySubtitle: 'Xem biểu đồ thế mạnh theo 8 lĩnh vực và luyện lại những câu từng trả lời sai.',
    radarTitle: 'Biểu đồ năng lực 8 lĩnh vực',
    mistakesTitle: 'Sổ tay câu từng sai',
    noMistakesYet: 'Tuyệt vời! Bạn chưa có câu sai nào cần ôn tập.',
    practiceMistakes: 'Luyện lại câu sai',
    clearMistake: 'Đã nắm vững',
    accuracyLabel: 'Độ chính xác',
    achievementsTitle: 'Thành tựu & Khung danh hiệu',
    achievementsSubtitle: 'Chinh phục các cột mốc khó để mở khóa vàng thưởng và khung avatar nổi bật trên bảng xếp hạng.',
    framesTitle: 'Khung danh hiệu hiển thị',
    equipFrame: 'Trang bị',
    equippedLabel: 'Đang dùng',
    unlockedLabel: 'Đã mở khóa',
    practiceModeTag: 'Ôn câu sai',
    dailyModeTag: 'Thử thách ngày',
    musicOn: 'Nhạc nền: Bật',
    musicOff: 'Nhạc nền: Tắt',
    hapticsOn: 'Rung: Bật',
    hapticsOff: 'Rung: Tắt',
    blitzTitle: 'Tốc Chiến 60 Giây',
    blitzSubtitle: 'Trả lời liên hoàn trong 60 giây · Đúng 3 câu liên tiếp cộng +3 giây & nhân điểm Combo tới ×4.',
    blitzPlayBtn: 'Vào Tốc Chiến',
    blitzBestLabel: 'Kỷ lục 60s',
    blitzComboLabel: 'Combo',
    blitzBonusTime: '+3 giây thưởng!',
    blitzAnsweredLabel: 'Câu đã vượt qua',
    royaleTitle: 'Đấu Trường Sinh Tồn',
    royaleSubtitle: '10 đấu thủ tranh tài loại trực tiếp từng vòng · Sai bị loại ngay, người cuối cùng ôm trọn hũ 500 vàng.',
    royaleQuickBtn: 'Vào Đấu Trường Ngay',
    royaleCreateBtn: 'Tạo phòng Sinh Tồn',
    royaleAliveLabel: 'Còn sống',
    royaleEliminatedTag: 'Đã bị loại',
    royaleSuddenSave: 'Cả bàn cùng trả lời sai — Toàn bộ thí sinh được cứu qua vòng!',
    royalePotLabel: 'Hũ thưởng',
    royaleSpectating: 'Bạn đã dừng bước — Đang theo dõi các đấu thủ còn lại',
    royaleFillBotsNote: 'Tự động ghép thêm Bot thông minh để đủ 10 đấu thủ ngay lập tức',
    aiExplainBtn: 'Vì sao đúng? (AI)',
    aiExplaining: 'AI đang phân tích kiến thức...',
    aiMemoryTipLabel: 'Mẹo ghi nhớ nhanh',
    aiFunFactLabel: 'Sự thật thú vị',
    studioTitle: 'Quiz Studio — Tự soạn & Chia sẻ bộ đề',
    studioSubtitle: 'Biên soạn câu hỏi của riêng bạn hoặc tùy chỉnh bộ AI rồi xuất mã code 6 ký tự cho bạn bè chơi chung.',
    studioCreateBtn: 'Mở Quiz Studio',
    studioEditBtn: 'Sửa & Chia sẻ',
    studioImportTitle: 'Nhập mã bộ đề cộng đồng',
    studioImportPlaceholder: 'Nhập mã 6 ký tự (VD: QZ84K2)',
    studioImportBtn: 'Tải bộ đề',
    studioPublishBtn: 'Lưu & Xuất mã chia sẻ',
    studioPublishing: 'Đang xuất bản mã...',
    studioShareCodeLabel: 'Mã chia sẻ của bạn',
    studioSaveLocalBtn: 'Lưu chơi Offline',
    studioAddQuestion: 'Thêm câu hỏi',
    studioPackTitlePlaceholder: 'Tên bộ đề (VD: Đố vui lớp 12A1)',
    studioPackDescPlaceholder: 'Mô tả ngắn về chủ đề bộ câu hỏi...',
    clanTabLabel: 'Hội Quán & Đua Top Tuần',
    globalTabLabel: 'Bảng Xếp Hạng Cá Nhân',
    clanTitle: 'Hội Quán Trí Tuệ',
    clanSubtitle: 'Lập hoặc gia nhập Hội Quán để góp điểm mỗi ván chơi, đua top mùa giải tuần và mở rương thưởng tập thể.',
    clanCreateBtn: 'Lập Hội Quán',
    clanJoinBtn: 'Gia nhập',
    clanLeaveBtn: 'Rời Hội Quán',
    clanNamePlaceholder: 'Tên Hội Quán (VD: Học Viện Triệu Phú)',
    clanTagPlaceholder: 'TAG 2-5 ký tự (VD: VNPRO)',
    clanDescPlaceholder: 'Khẩu hiệu Hội Quán...',
    clanWeeklyPts: 'Điểm tuần',
    clanMembersLabel: 'Thành viên',
    clanChestTitle: 'Rương Thưởng Hội Quán Tuần',
    clanChestClaim: 'Mở Rương (+350 Vàng & Khiên)',
    clanChestClaimed: 'Đã mở rương tuần này',
    clanChestGoal: 'Mục tiêu 2.500 điểm tuần',
    clanSignInNote: 'Đăng nhập Google để tạo hoặc gia nhập Hội Quán cùng bạn bè.',
    emotesLabel: 'Cảm xúc trường quay',
  },
  en: {
    brandName: 'Millionaire Arena',
    navHome: 'Home',
    navArena: 'Multiplayer',
    navPacks: 'Question Packs',
    navLeaderboard: 'Leaderboard',
    navRewards: 'Rewards & Shop',
    playNow: 'Play Now',
    signIn: 'Sign in with Google',
    signOut: 'Sign Out',
    cloudSynced: 'Cloud Synced',
    localGuest: 'Guest (Local Save)',
    offlineMode: 'Offline Mode — Playing from downloaded library',
    onlineReady: 'Online',
    heroTitle: 'Climb all 15 questions to become a Millionaire',
    heroSubtitle: 'Compete live with friends in real-time challenge rooms or play offline anywhere with weekly question drops and tactical support items.',
    startSolo: 'Start 15-Question Run',
    challengeFriends: 'Challenge Friends',
    offlinePlayBtn: 'Play Offline',
    weeklyDropLabel: 'Latest Weekly Pack',
    nextUpdateIn: 'Next weekly drop in',
    questionsReady: 'questions ready',
    questionLabel: 'Question',
    walkAway: 'Walk Away',
    confirmFinal: 'Final Answer',
    finalAnswerPrompt: 'Is that your final answer?',
    correctLabel: 'Correct',
    wrongLabel: 'Incorrect',
    shieldSaved: 'Safety Shield absorbed your mistake! Choose another option.',
    timeUp: 'Time Up',
    lifelinesTitle: 'Lifelines',
    itemsTitle: 'Support Items',
    prizeLadderTitle: 'Prize Ladder',
    lifeline5050: '50:50',
    lifelinePhone: 'Phone a Friend',
    lifelineAudience: 'Ask Audience',
    lifelineSwitch: 'Switch Question',
    itemTimeFreeze: 'Time Freeze',
    itemTimeFreezeDesc: 'Pause the countdown timer for the current question',
    itemSafetyShield: 'Safety Shield',
    itemSafetyShieldDesc: 'Blocks 1 wrong answer and grants a second chance',
    itemDoublePrize: 'Double Prize x2',
    itemDoublePrizeDesc: 'Doubles score and gold earned for the match',
    itemExpertHint: 'Expert Hint',
    itemExpertHintDesc: 'Reveals a factual knowledge clue for tough questions',
    advisorTitle: 'Live Studio Advisor',
    advisorCalling: 'Dialing advisor...',
    audienceTitle: 'Live Studio Audience Poll',
    hintTitle: 'Expert Clue',
    close: 'Close',
    playAgain: 'Play Again',
    backToMenu: 'Back to Lobby',
    victoryTitle: 'Congratulations, Millionaire!',
    gameOverTitle: 'Run Complete',
    walkAwayTitle: 'Prize Secured Safely',
    prizeWon: 'Prize Secured',
    goldEarned: 'Gold Earned',
    highestReached: 'Highest Level',
    shopTitle: 'Support Items Armory',
    buyItem: 'Redeem Gold',
    owned: 'Owned',
    notEnoughGold: 'Not enough gold',
    multiplayerTitle: 'Live Multiplayer Rooms',
    multiplayerSubtitle: 'Create a private room with an invite code or jump into an open match in real time.',
    createRoom: 'Create Room',
    joinRoom: 'Join Room',
    roomCodePlaceholder: 'Enter room code (e.g. VN84K2)',
    publicRooms: 'Open Lobbies',
    noPublicRooms: 'No public lobbies open right now. Create a room to invite friends.',
    copyInvite: 'Copy Invite Link',
    copied: 'Copied',
    readyBtn: 'Ready',
    cancelReady: 'Not Ready',
    startMatch: 'Start Match',
    leaveRoom: 'Leave Room',
    waitingHost: 'Waiting for host to start...',
    roundsLabel: 'Rounds',
    privateRoom: 'Private Room',
    publicRoom: 'Public Room',
    roundProgress: 'Round',
    answeredCount: 'answered',
    matchFinished: 'Match Podium',
    winnerLabel: 'Champion',
    packsTitle: 'Weekly Question Drops & Offline Vault',
    packsSubtitle: 'Download curated question packs to play smoothly with zero signal anywhere.',
    downloadOffline: 'Download Offline',
    downloaded: 'Saved Offline',
    removePack: 'Remove',
    playWithPack: 'Play Pack',
    allDownloadedPacks: 'All Downloaded Packs Combined',
    coreIncluded: 'Built-in Offline',
    newThisWeek: 'New This Week',
    leaderboardTitle: 'Global Leaderboard',
    leaderboardSubtitle: 'Compete for top spots with quiz challengers worldwide.',
    rankCol: 'Rank',
    playerCol: 'Player',
    tierCol: 'Tier',
    levelCol: 'Best Level',
    scoreCol: 'Top Score',
    signInForLeaderboard: 'Sign in with Google to sync your cloud progress and view live global rankings.',
    emptyLeaderboard: 'Be the first challenger to claim the top spot!',
    rewardsTitle: 'Exclusive Rewards & Support Items',
    rewardsSubtitle: 'Unlock prestige trophies, bonus gold, and tactical items as you climb the global ranks.',
    claimReward: 'Claim Reward',
    claimed: 'Claimed',
    locked: 'Locked',
    requirementLabel: 'Requirement',
    settingsTitle: 'Settings & Device Optimization',
    soundOn: 'Sound: On',
    soundOff: 'Sound: Off',
    liteModeLabel: 'Lite Performance Mode',
    liteModeDesc: 'Disables blur filters for smoother framerate on older devices',
    cloudBackupTitle: 'Cloud Backup & Cross-Device Sync',
    syncNow: 'Sync Now',
    lastSynced: 'Sync Status',
    installApp: 'Install App',
    iosInstallTitle: 'Install on iPhone / iPad',
    iosInstallStep1: '1. Tap the Share button in Safari toolbar.',
    iosInstallStep2: '2. Scroll down and tap Add to Home Screen.',
    categories: {
      science: 'Science',
      history: 'History',
      geography: 'Geography',
      culture: 'Culture & Arts',
      sports: 'Sports',
      technology: 'Technology',
      nature: 'Nature',
      literature: 'Literature',
    },
    tiers: {
      challenger: 'Challenger',
      scholar: 'Scholar',
      master: 'Master',
      grandmaster: 'Grandmaster',
      millionaire: 'Millionaire',
    },
    safeMilestoneTag: 'Safe Milestone',
    doubleActiveTag: '2x Active',
    shieldActiveTag: 'Shield Active',
    frozenTag: 'Timer Paused',
    youLabel: 'You',
    hostLabel: 'Host',
    readyTag: 'Ready',
    waitingTag: 'Waiting',
    connectionLost: 'Disconnected from multiplayer server',
    reconnecting: 'Reconnecting...',
    continueNext: 'Next Question',
    explanationLabel: 'Did You Know',
    downloadAllOffline: 'Download All 105 Offline',
    allCategories: 'All Topics',
    streakLabel: 'Streak',
    speedBonusLabel: 'Speed Bonus',
    totalBankLabel: 'Total Library',
    categoryFilterTitle: 'Topic Focus',
    voiceOn: 'Host Voice: On',
    voiceOff: 'Host Voice: Off',
    dailyChallengeTitle: 'Daily 15-Question Challenge',
    dailyChallengeDesc: 'Same global question set every day · Earn +300 bonus gold',
    dailyChallengePlay: 'Play Daily Run',
    dailyCompleted: 'Completed Today',
    dailyCheckInTitle: '7-Day Check-In Streak',
    checkInClaim: 'Claim Daily Gift',
    checkedInToday: 'Claimed Today',
    dayStreak: 'day streak',
    quickMatchTitle: 'Ranked 1v1 Quick Match',
    quickMatchSubtitle: 'Auto-pair against a live opponent in a fast 8-round ranked duel to climb seasonal divisions.',
    findOpponent: 'Find Opponent Now',
    cancelSearch: 'Cancel Search',
    searchingOpponent: 'Matching you with an opponent...',
    queueWaiting: 'in queue',
    rankedMatchTag: 'Ranked 1v1',
    pvpDivisions: {
      bronze: 'Bronze',
      silver: 'Silver',
      gold: 'Gold',
      platinum: 'Platinum',
      legend: 'Legend',
    },
    aiPackTitle: 'AI Custom Topic Pack Generator',
    aiPackSubtitle: 'Type any topic (Football, Anime, Coding, Medicine...) to generate a fresh 15-question deck saved offline.',
    aiTopicPlaceholder: 'e.g. World Cup Football, Space Exploration, Anime Classics...',
    aiGenerateBtn: 'Generate 15 Questions',
    aiGenerating: 'AI is crafting 15 questions...',
    aiCustomTag: 'AI Custom Deck',
    studyTitle: 'Study Notebook & Skill Radar',
    studySubtitle: 'Inspect your accuracy across all 8 domains and re-practice questions you missed.',
    radarTitle: '8-Domain Knowledge Radar',
    mistakesTitle: 'Missed Questions Vault',
    noMistakesYet: 'Clean slate! No missed questions to review right now.',
    practiceMistakes: 'Practice Missed Questions',
    clearMistake: 'Mark Mastered',
    accuracyLabel: 'Accuracy',
    achievementsTitle: 'Achievements & Prestige Frames',
    achievementsSubtitle: 'Unlock gold rewards and distinctive avatar frames displayed on the global leaderboard.',
    framesTitle: 'Equipped Prestige Frame',
    equipFrame: 'Equip',
    equippedLabel: 'Equipped',
    unlockedLabel: 'Unlocked',
    practiceModeTag: 'Mistake Review',
    dailyModeTag: 'Daily Challenge',
    musicOn: 'Music: On',
    musicOff: 'Music: Off',
    hapticsOn: 'Haptics: On',
    hapticsOff: 'Haptics: Off',
    blitzTitle: '60s Blitz Combo',
    blitzSubtitle: 'Rapid-fire 60-second sprint · Every 3 streak adds +3s and boosts Combo multiplier up to ×4.',
    blitzPlayBtn: 'Play 60s Blitz',
    blitzBestLabel: 'Blitz Best',
    blitzComboLabel: 'Combo',
    blitzBonusTime: '+3s Time Bonus!',
    blitzAnsweredLabel: 'Questions Cleared',
    royaleTitle: 'Battle Royale Knockout',
    royaleSubtitle: '10 contenders face instant elimination each round · Last Millionaire standing wins the 500 Gold pot.',
    royaleQuickBtn: 'Start Instant Royale',
    royaleCreateBtn: 'Create Royale Room',
    royaleAliveLabel: 'Alive',
    royaleEliminatedTag: 'Eliminated',
    royaleSuddenSave: 'Everyone missed! Sudden Survival Save keeps all contenders alive.',
    royalePotLabel: 'Gold Pot',
    royaleSpectating: 'You were eliminated — Spectating remaining contenders',
    royaleFillBotsNote: 'Auto-fills remaining seats with smart bots for instant 10-player knockout',
    aiExplainBtn: 'Why is it right? (AI)',
    aiExplaining: 'AI is explaining deeply...',
    aiMemoryTipLabel: 'Memory Hook',
    aiFunFactLabel: 'Fun Fact',
    studioTitle: 'Quiz Studio — Create & Share Decks',
    studioSubtitle: 'Author your own trivia deck or edit AI decks and publish a 6-character share code for friends.',
    studioCreateBtn: 'Open Quiz Studio',
    studioEditBtn: 'Edit & Share',
    studioImportTitle: 'Import Community Deck Code',
    studioImportPlaceholder: 'Enter 6-char code (e.g. QZ84K2)',
    studioImportBtn: 'Import Deck',
    studioPublishBtn: 'Save & Publish Share Code',
    studioPublishing: 'Publishing deck...',
    studioShareCodeLabel: 'Your Share Code',
    studioSaveLocalBtn: 'Save Offline Only',
    studioAddQuestion: 'Add Question',
    studioPackTitlePlaceholder: 'Deck title (e.g. Friday Team Trivia)',
    studioPackDescPlaceholder: 'Short description for players...',
    clanTabLabel: 'Clans & Weekly Cup',
    globalTabLabel: 'Global Players',
    clanTitle: 'Knowledge Clans',
    clanSubtitle: 'Create or join a Clan to pool weekly points from every match and unlock the weekly Clan Chest.',
    clanCreateBtn: 'Create Clan',
    clanJoinBtn: 'Join Clan',
    clanLeaveBtn: 'Leave Clan',
    clanNamePlaceholder: 'Clan Name (e.g. Apex Scholars)',
    clanTagPlaceholder: '2-5 char TAG (e.g. APEX)',
    clanDescPlaceholder: 'Clan motto...',
    clanWeeklyPts: 'Weekly Pts',
    clanMembersLabel: 'Members',
    clanChestTitle: 'Weekly Clan Reward Chest',
    clanChestClaim: 'Claim Chest (+350 Gold & Shield)',
    clanChestClaimed: 'Claimed this week',
    clanChestGoal: '2,500 weekly points goal',
    clanSignInNote: 'Sign in with Google to create or join a Clan.',
    emotesLabel: 'Studio Reactions',
  },
  ja: {
    brandName: 'ミリオネア・アリーナ',
    navHome: 'ホーム',
    navArena: '対戦ルーム',
    navPacks: '問題パック',
    navLeaderboard: '世界ランキング',
    navRewards: '報酬＆アイテム',
    playNow: '今すぐプレイ',
    signIn: 'Googleでログイン',
    signOut: 'ログアウト',
    cloudSynced: 'クラウド同期済み',
    localGuest: 'ゲスト（ローカル保存）',
    offlineMode: 'オフラインモード — 保存済み問題パックを使用中',
    onlineReady: 'オンライン',
    heroTitle: '全15問を制覇してミリオネアを目指せ',
    heroSubtitle: 'リアルタイム対戦ルームで友達と勝負、または毎週追加される問題パックを保存してオフラインでも快適にプレイ。',
    startSolo: '15問チャレンジ開始',
    challengeFriends: '友達と対戦',
    offlinePlayBtn: 'オフラインで遊ぶ',
    weeklyDropLabel: '今週の最新問題パック',
    nextUpdateIn: '次回更新まで',
    questionsReady: '問プレイ可能',
    questionLabel: '第',
    walkAway: 'ドロップアウト',
    confirmFinal: 'ファイナルアンサー',
    finalAnswerPrompt: 'ファイナルアンサーでよろしいですか？',
    correctLabel: '正解',
    wrongLabel: '不正解',
    shieldSaved: 'セーフティシールドが発動！別の選択肢を選べます。',
    timeUp: '時間切れ',
    lifelinesTitle: 'ライフライン',
    itemsTitle: 'サポートアイテム',
    prizeLadderTitle: '賞金ツリー',
    lifeline5050: '50:50',
    lifelinePhone: 'テレフォン',
    lifelineAudience: 'オーディエンス',
    lifelineSwitch: '問題チェンジ',
    itemTimeFreeze: '時間停止',
    itemTimeFreezeDesc: '現在の問題のカウントダウンを一時停止',
    itemSafetyShield: '安全シールド',
    itemSafetyShieldDesc: '1回だけ誤答を防ぎ、再選択可能にする',
    itemDoublePrize: '賞金2倍',
    itemDoublePrizeDesc: 'この試合のスコアとゴールドを2倍にする',
    itemExpertHint: '専門家ヒント',
    itemExpertHintDesc: '難問を解くための知識ヒントを表示',
    advisorTitle: 'オンライン専門家アドバイザー',
    advisorCalling: '発信中...',
    audienceTitle: 'スタジオ観客アンケート結果',
    hintTitle: '専門家のヒント',
    close: '閉じる',
    playAgain: 'もう一度プレイ',
    backToMenu: 'ロビーへ戻る',
    victoryTitle: '全問正解！ミリオネア達成！',
    gameOverTitle: 'チャレンジ終了',
    walkAwayTitle: '賞金を安全に獲得しました',
    prizeWon: '獲得賞金',
    goldEarned: '獲得ゴールド',
    highestReached: '最高到達レベル',
    shopTitle: 'サポートアイテム交換所',
    buyItem: 'ゴールドで交換',
    owned: '所持数',
    notEnoughGold: 'ゴールド不足',
    multiplayerTitle: 'リアルタイム対戦ルーム',
    multiplayerSubtitle: 'ルームコードで友達を招待するか、公開ロビーに参加して即時対戦。',
    createRoom: 'ルーム作成',
    joinRoom: '参加する',
    roomCodePlaceholder: 'ルームコードを入力',
    publicRooms: '公開中のロビー',
    noPublicRooms: '現在公開中のルームはありません。新しいルームを作成しましょう。',
    copyInvite: '招待リンクをコピー',
    copied: 'コピー完了',
    readyBtn: '準備完了',
    cancelReady: '準備解除',
    startMatch: '対戦開始',
    leaveRoom: '退出',
    waitingHost: 'ホストの開始を待っています...',
    roundsLabel: '問題数',
    privateRoom: 'プライベート',
    publicRoom: '公開ルーム',
    roundProgress: 'ラウンド',
    answeredCount: '人回答済み',
    matchFinished: '対戦結果',
    winnerLabel: '優勝',
    packsTitle: '週間アップデート＆オフライン問題庫',
    packsSubtitle: '問題パックを端末に保存すれば、通信環境が悪い場所でも快適に遊べます。',
    downloadOffline: 'オフライン保存',
    downloaded: '保存済み',
    removePack: '削除',
    playWithPack: 'このパックで遊ぶ',
    allDownloadedPacks: '保存済み全パックをミックス',
    coreIncluded: '標準収録',
    newThisWeek: '今週の新作',
    leaderboardTitle: '世界ランキング',
    leaderboardSubtitle: '世界中のチャレンジャーと最高スコアを競いましょう。',
    rankCol: '順位',
    playerCol: 'プレイヤー',
    tierCol: '称号',
    levelCol: '到達問数',
    scoreCol: '最高スコア',
    signInForLeaderboard: 'Googleでログインして記録を同期し、世界ランキングを確認しましょう。',
    emptyLeaderboard: '最初のランキング登録者になりましょう！',
    rewardsTitle: '限定報酬＆アイテム管理',
    rewardsSubtitle: '実績を達成して限定トロフィーやボーナスゴールドを獲得しましょう。',
    claimReward: '報酬を受け取る',
    claimed: '受取済み',
    locked: '未達成',
    requirementLabel: '達成条件',
    settingsTitle: '設定＆軽量化',
    soundOn: 'サウンド: オン',
    soundOff: 'サウンド: オフ',
    liteModeLabel: '軽量モード（旧端末向け）',
    liteModeDesc: 'ぼかし効果をオフにして描画負荷を軽減します',
    cloudBackupTitle: 'クラウドバックアップ＆マルチデバイス同期',
    syncNow: '今すぐ同期',
    lastSynced: '同期ステータス',
    installApp: 'アプリをインストール',
    iosInstallTitle: 'iPhone / iPad に追加',
    iosInstallStep1: '1. Safariの共有ボタンをタップします。',
    iosInstallStep2: '2. 「ホーム画面に追加」を選択します。',
    categories: {
      science: '科学',
      history: '歴史',
      geography: '地理',
      culture: '文化・芸術',
      sports: 'スポーツ',
      technology: 'テクノロジー',
      nature: '自然',
      literature: '文学',
    },
    tiers: {
      challenger: 'チャレンジャー',
      scholar: 'スカラー',
      master: 'マスター',
      grandmaster: 'グランドマスター',
      millionaire: 'ミリオネア',
    },
    safeMilestoneTag: 'セーフティライン',
    doubleActiveTag: '2倍発動中',
    shieldActiveTag: 'シールド有効',
    frozenTag: '時間停止中',
    youLabel: 'あなた',
    hostLabel: 'ホスト',
    readyTag: '準備完了',
    waitingTag: '待機中',
    connectionLost: '対戦サーバーから切断されました',
    reconnecting: '再接続中...',
    continueNext: '次の問題へ',
    explanationLabel: '解説',
    downloadAllOffline: '全105問を一括保存',
    allCategories: '全ジャンル',
    streakLabel: '連続正解',
    speedBonusLabel: 'スピード加算',
    totalBankLabel: '総収録数',
    categoryFilterTitle: '出題ジャンル',
    voiceOn: 'MC音声: オン',
    voiceOff: 'MC音声: オフ',
    dailyChallengeTitle: '本日のデイリー15問',
    dailyChallengeDesc: '毎日全員共通の15問に挑戦 · クリアで+300ゴールド獲得',
    dailyChallengePlay: 'デイリー挑戦',
    dailyCompleted: '本日クリア済み',
    dailyCheckInTitle: '7日間ログインボーナス',
    checkInClaim: '今日の報酬を受け取る',
    checkedInToday: '受取済み',
    dayStreak: '日連続',
    quickMatchTitle: 'ランク1v1クイック対戦',
    quickMatchSubtitle: '自動マッチングで8問スピード勝負！レートを上げてシーズンランクを駆け上がろう。',
    findOpponent: '対戦相手を探す',
    cancelSearch: '検索キャンセル',
    searchingOpponent: '対戦相手をマッチング中...',
    queueWaiting: '人待機中',
    rankedMatchTag: 'ランク1v1',
    pvpDivisions: {
      bronze: 'ブロンズ',
      silver: 'シルバー',
      gold: 'ゴールド',
      platinum: 'プラチナ',
      legend: 'レジェンド',
    },
    aiPackTitle: 'AIカスタム問題パック生成',
    aiPackSubtitle: '好きなテーマを入力してオリジナル15問パックを即座に生成し、オフライン保存できます。',
    aiTopicPlaceholder: '例：サッカーW杯、日本の歴史、アニメ、プログラミング...',
    aiGenerateBtn: '15問を生成',
    aiGenerating: 'AIが15問を作成中...',
    aiCustomTag: 'AIカスタム',
    studyTitle: '復習ノート＆実力レーダー',
    studySubtitle: '8分野の正答率バランスを確認し、間違えた問題を重点的に復習しましょう。',
    radarTitle: '8分野スキルレーダー',
    mistakesTitle: '間違えた問題リスト',
    noMistakesYet: '素晴らしい！現在復習が必要な誤答問題はありません。',
    practiceMistakes: '誤答を復習する',
    clearMistake: '習得済み',
    accuracyLabel: '正答率',
    achievementsTitle: '実績＆称号フレーム',
    achievementsSubtitle: '高難度ミッションを達成してゴールドやランキング表示用フレームを解放。',
    framesTitle: '装備中のフレーム',
    equipFrame: '装備する',
    equippedLabel: '装備中',
    unlockedLabel: '解放済み',
    practiceModeTag: '復習モード',
    dailyModeTag: 'デイリー',
    musicOn: 'BGM: オン',
    musicOff: 'BGM: オフ',
    hapticsOn: '振動: オン',
    hapticsOff: '振動: オフ',
    blitzTitle: '60秒スピード連戦',
    blitzSubtitle: '60秒間で連続回答！3連続正解ごとに+3秒追加＆コンボ倍率最大×4。',
    blitzPlayBtn: '60秒連戦へ',
    blitzBestLabel: '60秒最高',
    blitzComboLabel: 'コンボ',
    blitzBonusTime: '+3秒ボーナス！',
    blitzAnsweredLabel: '突破問題数',
    royaleTitle: 'バトルロイヤル（脱落戦）',
    royaleSubtitle: '10人同時サバイバル！不正解で即脱落、最後の1人が500ゴールド総取り。',
    royaleQuickBtn: '今すぐバトルロイヤル',
    royaleCreateBtn: 'ロイヤル部屋作成',
    royaleAliveLabel: '生存中',
    royaleEliminatedTag: '脱落',
    royaleSuddenSave: '全員不正解のためサバイバル救済発動！全員継続！',
    royalePotLabel: '賞金ポット',
    royaleSpectating: '脱落しました — 残りの挑戦者を観戦中',
    royaleFillBotsNote: '足りない人数はスマートBotが自動参加し即座に10人戦を開始',
    aiExplainBtn: 'AI深掘り解説',
    aiExplaining: 'AIが解説を作成中...',
    aiMemoryTipLabel: '暗記のコツ',
    aiFunFactLabel: '豆知識',
    studioTitle: 'クイズスタジオ — 作成＆コード共有',
    studioSubtitle: 'オリジナル問題を作成・編集して6桁コードで友達とすぐ共有できます。',
    studioCreateBtn: 'スタジオを開く',
    studioEditBtn: '編集＆共有',
    studioImportTitle: '共有コードから問題パックを取得',
    studioImportPlaceholder: '6桁コード入力 (例: QZ84K2)',
    studioImportBtn: '取り込む',
    studioPublishBtn: '保存＆共有コード発行',
    studioPublishing: '発行中...',
    studioShareCodeLabel: '共有コード',
    studioSaveLocalBtn: '端末に保存のみ',
    studioAddQuestion: '問題を追加',
    studioPackTitlePlaceholder: 'パック名 (例: アニメ検定)',
    studioPackDescPlaceholder: 'パックの説明...',
    clanTabLabel: 'クラン＆週間カップ',
    globalTabLabel: '個人ランキング',
    clanTitle: '知識クラン（ギルド）',
    clanSubtitle: 'クランを作成・参加して週間ポイントを稼ぎ、週間クラン宝箱を解放しよう。',
    clanCreateBtn: 'クラン作成',
    clanJoinBtn: '参加',
    clanLeaveBtn: '脱退',
    clanNamePlaceholder: 'クラン名',
    clanTagPlaceholder: 'タグ 2-5文字 (例: NOVA)',
    clanDescPlaceholder: 'クランのスローガン...',
    clanWeeklyPts: '週間Pt',
    clanMembersLabel: 'メンバー',
    clanChestTitle: '週間クラン宝箱',
    clanChestClaim: '宝箱を開封 (+350G＆シールド)',
    clanChestClaimed: '今週は受取済み',
    clanChestGoal: '目標 2,500 週間Pt',
    clanSignInNote: 'クランの作成・参加にはGoogleログインが必要です。',
    emotesLabel: 'スタジオリアクション',
  },
  es: {
    brandName: 'Arena Millonaria',
    navHome: 'Inicio',
    navArena: 'Multijugador',
    navPacks: 'Paquetes',
    navLeaderboard: 'Ranking Global',
    navRewards: 'Premios y Tienda',
    playNow: 'Jugar ahora',
    signIn: 'Entrar con Google',
    signOut: 'Cerrar sesión',
    cloudSynced: 'Sincronizado en la nube',
    localGuest: 'Invitado (Local)',
    offlineMode: 'Modo sin conexión — Usando biblioteca descargada',
    onlineReady: 'En línea',
    heroTitle: 'Supera las 15 preguntas hacia el premio millonario',
    heroSubtitle: 'Desafía a tus amigos en salas en tiempo real o juega sin conexión con paquetes semanales y objetos tácticos.',
    startSolo: 'Iniciar reto de 15 preguntas',
    challengeFriends: 'Desafiar amigos',
    offlinePlayBtn: 'Jugar sin conexión',
    weeklyDropLabel: 'Paquete semanal más reciente',
    nextUpdateIn: 'Próxima actualización en',
    questionsReady: 'preguntas listas',
    questionLabel: 'Pregunta',
    walkAway: 'Retirarse',
    confirmFinal: 'Respuesta definitiva',
    finalAnswerPrompt: '¿Es tu respuesta definitiva?',
    correctLabel: 'Correcto',
    wrongLabel: 'Incorrecto',
    shieldSaved: '¡El Escudo Protector absorbió el fallo! Elige otra opción.',
    timeUp: 'Tiempo agotado',
    lifelinesTitle: 'Comodines',
    itemsTitle: 'Objetos de apoyo',
    prizeLadderTitle: 'Escala de premios',
    lifeline5050: '50:50',
    lifelinePhone: 'Llamar a un amigo',
    lifelineAudience: 'Público',
    lifelineSwitch: 'Cambiar pregunta',
    itemTimeFreeze: 'Congelar tiempo',
    itemTimeFreezeDesc: 'Detiene el reloj para la pregunta actual',
    itemSafetyShield: 'Escudo protector',
    itemSafetyShieldDesc: 'Bloquea 1 fallo y te permite volver a responder',
    itemDoublePrize: 'Premio doble x2',
    itemDoublePrizeDesc: 'Duplica la puntuación y el oro de la partida',
    itemExpertHint: 'Pista experta',
    itemExpertHintDesc: 'Muestra una pista clave para resolver preguntas difíciles',
    advisorTitle: 'Asesor en directo',
    advisorCalling: 'Llamando al asesor...',
    audienceTitle: 'Votación del público en estudio',
    hintTitle: 'Pista del experto',
    close: 'Cerrar',
    playAgain: 'Jugar de nuevo',
    backToMenu: 'Volver al inicio',
    victoryTitle: '¡Felicidades, Millonario!',
    gameOverTitle: 'Partida finalizada',
    walkAwayTitle: 'Premio asegurado con éxito',
    prizeWon: 'Premio ganado',
    goldEarned: 'Oro obtenido',
    highestReached: 'Nivel máximo',
    shopTitle: 'Tienda de objetos tácticos',
    buyItem: 'Canjear con oro',
    owned: 'En inventario',
    notEnoughGold: 'Oro insuficiente',
    multiplayerTitle: 'Salas multijugador en vivo',
    multiplayerSubtitle: 'Crea una sala privada con código o únete a una partida abierta en tiempo real.',
    createRoom: 'Crear sala',
    joinRoom: 'Unirse',
    roomCodePlaceholder: 'Código de sala (Ej. VN84K2)',
    publicRooms: 'Salas públicas abiertas',
    noPublicRooms: 'No hay salas abiertas. Crea una nueva para invitar a tus amigos.',
    copyInvite: 'Copiar enlace',
    copied: 'Copiado',
    readyBtn: 'Listo',
    cancelReady: 'Cancelar',
    startMatch: 'Iniciar duelo',
    leaveRoom: 'Salir',
    waitingHost: 'Esperando al anfitrión...',
    roundsLabel: 'Rondas',
    privateRoom: 'Sala privada',
    publicRoom: 'Sala pública',
    roundProgress: 'Ronda',
    answeredCount: 'respondieron',
    matchFinished: 'Podio final',
    winnerLabel: 'Campeón',
    packsTitle: 'Biblioteca semanal y modo sin conexión',
    packsSubtitle: 'Descarga paquetes de preguntas para jugar sin cortes incluso sin señal.',
    downloadOffline: 'Descargar Offline',
    downloaded: 'Guardado Offline',
    removePack: 'Quitar',
    playWithPack: 'Jugar este paquete',
    allDownloadedPacks: 'Todos los paquetes descargados',
    coreIncluded: 'Incluido Offline',
    newThisWeek: 'Nuevo esta semana',
    leaderboardTitle: 'Ranking global',
    leaderboardSubtitle: 'Compite por el primer puesto frente a jugadores de todo el mundo.',
    rankCol: 'Pos.',
    playerCol: 'Jugador',
    tierCol: 'Rango',
    levelCol: 'Nivel máx.',
    scoreCol: 'Mejor puntaje',
    signInForLeaderboard: 'Inicia sesión con Google para sincronizar tus récords y ver el ranking global.',
    emptyLeaderboard: '¡Sé el primero en liderar la tabla mundial!',
    rewardsTitle: 'Recompensas exclusivas y objetos',
    rewardsSubtitle: 'Alcanza metas para reclamar trofeos exclusivos, oro extra y objetos tácticos.',
    claimReward: 'Reclamar',
    claimed: 'Reclamado',
    locked: 'Bloqueado',
    requirementLabel: 'Requisito',
    settingsTitle: 'Ajustes y rendimiento',
    soundOn: 'Sonido: Activado',
    soundOff: 'Sonido: Silenciado',
    liteModeLabel: 'Modo ligero (Dispositivos antiguos)',
    liteModeDesc: 'Desactiva desenfoques para mantener fluidez en teléfonos modestos',
    cloudBackupTitle: 'Copia en la nube y sincronización',
    syncNow: 'Sincronizar ahora',
    lastSynced: 'Estado de sincronización',
    installApp: 'Instalar app',
    iosInstallTitle: 'Instalar en iPhone / iPad',
    iosInstallStep1: '1. Pulsa el botón Compartir en Safari.',
    iosInstallStep2: '2. Desplázate y elige Añadir a pantalla de inicio.',
    categories: {
      science: 'Ciencia',
      history: 'Historia',
      geography: 'Geografía',
      culture: 'Cultura y Arte',
      sports: 'Deportes',
      technology: 'Tecnología',
      nature: 'Naturaleza',
      literature: 'Literatura',
    },
    tiers: {
      challenger: 'Aspirante',
      scholar: 'Erudito',
      master: 'Maestro',
      grandmaster: 'Gran Maestro',
      millionaire: 'Millonario',
    },
    safeMilestoneTag: 'Seguro',
    doubleActiveTag: 'x2 Activo',
    shieldActiveTag: 'Escudo activo',
    frozenTag: 'Tiempo pausado',
    youLabel: 'Tú',
    hostLabel: 'Anfitrión',
    readyTag: 'Listo',
    waitingTag: 'Esperando',
    connectionLost: 'Desconectado del servidor de salas',
    reconnecting: 'Reconectando...',
    continueNext: 'Siguiente pregunta',
    explanationLabel: 'Dato curioso',
    downloadAllOffline: 'Descargar las 105 Offline',
    allCategories: 'Todos los temas',
    streakLabel: 'Racha',
    speedBonusLabel: 'Bono rápido',
    totalBankLabel: 'Banco total',
    categoryFilterTitle: 'Tema preferido',
    voiceOn: 'Voz MC: Sí',
    voiceOff: 'Voz MC: No',
    dailyChallengeTitle: 'Reto Diario de 15 Preguntas',
    dailyChallengeDesc: 'Mismo cuestionario global cada día · +300 oro extra al completarlo',
    dailyChallengePlay: 'Jugar Reto Diario',
    dailyCompleted: 'Completado hoy',
    dailyCheckInTitle: 'Racha diaria de 7 días',
    checkInClaim: 'Reclamar regalo',
    checkedInToday: 'Reclamado hoy',
    dayStreak: 'días seguidos',
    quickMatchTitle: 'Duelo 1v1 Clasificatorio',
    quickMatchSubtitle: 'Emparejamiento automático de 8 rondas rápidas para subir tu división de temporada.',
    findOpponent: 'Buscar rival ahora',
    cancelSearch: 'Cancelar búsqueda',
    searchingOpponent: 'Buscando un rival en vivo...',
    queueWaiting: 'en cola',
    rankedMatchTag: '1v1 Rank',
    pvpDivisions: {
      bronze: 'Bronce',
      silver: 'Plata',
      gold: 'Oro',
      platinum: 'Platino',
      legend: 'Leyenda',
    },
    aiPackTitle: 'Generador IA de Paquetes Personalizados',
    aiPackSubtitle: 'Escribe cualquier tema (Fútbol, Anime, Programación, Medicina...) para crear 15 preguntas y guardarlas Offline.',
    aiTopicPlaceholder: 'Ej: Mundial de Fútbol, Astronomía, Cine clásico...',
    aiGenerateBtn: 'Crear 15 preguntas',
    aiGenerating: 'La IA está creando 15 preguntas...',
    aiCustomTag: 'Mazo IA',
    studyTitle: 'Cuaderno de Repaso y Radar',
    studySubtitle: 'Analiza tu precisión en los 8 dominios y repasa las preguntas que fallaste.',
    radarTitle: 'Radar de dominio (8 áreas)',
    mistakesTitle: 'Preguntas falladas',
    noMistakesYet: '¡Excelente! No tienes errores pendientes por repasar.',
    practiceMistakes: 'Practicar errores',
    clearMistake: 'Dominada',
    accuracyLabel: 'Precisión',
    achievementsTitle: 'Logros y Marcos de Prestigio',
    achievementsSubtitle: 'Desbloquea recompensas de oro y marcos exclusivos visibles en el ranking global.',
    framesTitle: 'Marco de perfil equipado',
    equipFrame: 'Equipar',
    equippedLabel: 'Equipado',
    unlockedLabel: 'Desbloqueado',
    practiceModeTag: 'Repaso',
    dailyModeTag: 'Reto Diario',
    musicOn: 'Música: Sí',
    musicOff: 'Música: No',
    hapticsOn: 'Vibración: Sí',
    hapticsOff: 'Vibración: No',
    blitzTitle: 'Relámpago 60s',
    blitzSubtitle: 'Responde sin parar en 60 segundos · Cada 3 aciertos suma +3s y multiplica tu Combo hasta ×4.',
    blitzPlayBtn: 'Jugar 60s Blitz',
    blitzBestLabel: 'Récord 60s',
    blitzComboLabel: 'Combo',
    blitzBonusTime: '+3s Extra!',
    blitzAnsweredLabel: 'Preguntas superadas',
    royaleTitle: 'Battle Royale Eliminatorio',
    royaleSubtitle: '10 rivales compiten ronda a ronda · Quien falla queda eliminado; el último gana el pozo de 500 oro.',
    royaleQuickBtn: 'Entrar al Battle Royale',
    royaleCreateBtn: 'Crear sala Royale',
    royaleAliveLabel: 'En pie',
    royaleEliminatedTag: 'Eliminado',
    royaleSuddenSave: '¡Todos fallaron! Salvación súbita: todos siguen en juego.',
    royalePotLabel: 'Pozo de oro',
    royaleSpectating: 'Has sido eliminado — Viendo a los sobrevivientes',
    royaleFillBotsNote: 'Completa automáticamente hasta 10 jugadores con bots inteligentes',
    aiExplainBtn: '¿Por qué? (IA)',
    aiExplaining: 'La IA está explicando...',
    aiMemoryTipLabel: 'Truco de memoria',
    aiFunFactLabel: 'Dato curioso',
    studioTitle: 'Quiz Studio — Crear y Compartir',
    studioSubtitle: 'Edita tus propias preguntas o mazos IA y publica un código corto de 6 caracteres para amigos.',
    studioCreateBtn: 'Abrir Quiz Studio',
    studioEditBtn: 'Editar y Compartir',
    studioImportTitle: 'Importar mazo por código',
    studioImportPlaceholder: 'Código de 6 letras (Ej: QZ84K2)',
    studioImportBtn: 'Importar',
    studioPublishBtn: 'Guardar y Publicar Código',
    studioPublishing: 'Publicando...',
    studioShareCodeLabel: 'Tu código compartido',
    studioSaveLocalBtn: 'Solo guardar Offline',
    studioAddQuestion: 'Añadir pregunta',
    studioPackTitlePlaceholder: 'Título del mazo',
    studioPackDescPlaceholder: 'Descripción breve...',
    clanTabLabel: 'Clanes y Copa Semanal',
    globalTabLabel: 'Ranking Individual',
    clanTitle: 'Clanes de Conocimiento',
    clanSubtitle: 'Crea o únete a un Clan para sumar puntos semanales en cada partida y abrir el Cofre Semanal.',
    clanCreateBtn: 'Crear Clan',
    clanJoinBtn: 'Unirse',
    clanLeaveBtn: 'Salir del Clan',
    clanNamePlaceholder: 'Nombre del Clan',
    clanTagPlaceholder: 'TAG 2-5 letras (Ej: PRO)',
    clanDescPlaceholder: 'Lema del Clan...',
    clanWeeklyPts: 'Pts Semanales',
    clanMembersLabel: 'Miembros',
    clanChestTitle: 'Cofre Semanal del Clan',
    clanChestClaim: 'Abrir Cofre (+350 Oro y Escudo)',
    clanChestClaimed: 'Reclamado esta semana',
    clanChestGoal: 'Meta de 2.500 puntos',
    clanSignInNote: 'Inicia sesión con Google para crear o unirte a un Clan.',
    emotesLabel: 'Reacciones en vivo',
  },
};

export const LANGUAGE_OPTIONS: { code: Language; label: string; native: string }[] = [
  { code: 'vi', label: 'VI', native: 'Tiếng Việt' },
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'ja', label: 'JA', native: '日本語' },
  { code: 'es', label: 'ES', native: 'Español' },
];
