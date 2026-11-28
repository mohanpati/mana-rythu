/**
 * Mana Rythu Application Controller
 */

// Application State
const AppState = {
  lang: localStorage.getItem('mana_rythu_lang') || 'te',
  theme: localStorage.getItem('mana_rythu_theme') || 'light',
  user: JSON.parse(localStorage.getItem('mana_rythu_user') || 'null'),
  currentCategory: 'all',
  activeView: 'home',
  bagWeightsList: [70, 72, 74, 75]
};

// All Calculator Definitions
const CALCULATORS_META = [
  { id: 'tractor', icon: '🚜', titleKey: 'calc_tractor_title', descKey: 'calc_tractor_desc', cat: 'agri' },
  { id: 'harvester', icon: '🌾🚜', titleKey: 'calc_harvester_title', descKey: 'calc_harvester_desc', cat: 'agri' },
  { id: 'land', icon: '📐', titleKey: 'calc_land_title', descKey: 'calc_land_desc', cat: 'land' },
  { id: 'jcb', icon: '🏗️', titleKey: 'calc_jcb_title', descKey: 'calc_jcb_desc', cat: 'agri' },
  { id: 'tractor-area', icon: '🌾', titleKey: 'calc_tractor_area_title', descKey: 'calc_tractor_area_desc', cat: 'land' },
  { id: 'crop', icon: '🌾', titleKey: 'calc_crop_title', descKey: 'calc_crop_desc', cat: 'agri' },
  { id: 'bag-weight', icon: '⚖️', titleKey: 'calc_bag_weight_title', descKey: 'calc_bag_weight_desc', cat: 'agri' },
  { id: 'interest', icon: '💰', titleKey: 'calc_interest_title', descKey: 'calc_interest_desc', cat: 'finance' },
  { id: 'emi', icon: '🏦', titleKey: 'calc_emi_title', descKey: 'calc_emi_desc', cat: 'finance' },
  { id: 'sip', icon: '📈', titleKey: 'calc_sip_title', descKey: 'calc_sip_desc', cat: 'finance' }
];

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initLanguage();
  renderHomeCards();
  initEventListeners();
  initAuth();
  updateHistoryBadge();
  registerServiceWorker();

  // Trigger initial calculations
  updateTractorCalc();
  updateHarvesterCalc();
  updateLandCalc();
  updateJCBCalc();
  updateTractorAreaCalc();
  updateCropCalc();
  updateBagWeightCalc();
  updateInterestCalc();
  updateEMICalc();
  updateSIPCalc();
});

// ── Theme System ──
function initTheme() {
  document.documentElement.setAttribute('data-theme', AppState.theme);
  const icon = document.getElementById('themeIcon');
  if (icon) icon.textContent = AppState.theme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('mana_rythu_theme', AppState.theme);
  initTheme();
}

// ── Language System ──
function initLanguage() {
  document.documentElement.lang = AppState.lang;
  const label = document.getElementById('currentLangLabel');
  if (label) label.textContent = AppState.lang === 'te' ? 'English' : 'తెలుగు';

  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) el.textContent = t[key];
  });

  const searchInput = document.getElementById('calcSearchInput');
  if (searchInput && t.search_placeholder) {
    searchInput.placeholder = t.search_placeholder;
  }

  const headline = document.getElementById('heroHeadline');
  const subtext = document.getElementById('heroSubtext');
  const badgeText = document.getElementById('heroBadgeText');
  if (AppState.lang === 'te') {
    if (headline) headline.textContent = 'రైతు సోదరుల కోసం ఆధునిక కాలిక్యులేటర్';
    if (subtext) subtext.textContent = 'ట్రాక్టర్ అద్దెలు, భూమి కొలతలు, పంట ధరలు, మరియు వడ్డీ లెక్కలు క్షణాల్లో సులభంగా!';
    if (badgeText) badgeText.textContent = '100% ఉచితం & ఆఫ్‌లైన్ రైతు కాలిక్యులేటర్';
  } else {
    if (headline) headline.textContent = 'Smart Financial & Agricultural Tools for Farmers';
    if (subtext) subtext.textContent = 'Fast, offline calculators for tractor rentals, land measurements, crop value, and loans.';
    if (badgeText) badgeText.textContent = '100% Free & Offline Farmer Tools';
  }

  renderAuthUI();
  renderHomeCards();
}

function toggleLanguage() {
  AppState.lang = AppState.lang === 'te' ? 'en' : 'te';
  localStorage.setItem('mana_rythu_lang', AppState.lang);
  initLanguage();
}

// ── Render Home Grid ──
function renderHomeCards(filterQuery = '') {
  const container = document.getElementById('calcGridContainer');
  if (!container) return;

  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  container.innerHTML = '';

  const filtered = CALCULATORS_META.filter(item => {
    const matchesCat = AppState.currentCategory === 'all' || item.cat === AppState.currentCategory;
    const title = t[item.titleKey] || '';
    const desc = t[item.descKey] || '';
    const matchesQuery = !filterQuery ||
      title.toLowerCase().includes(filterQuery.toLowerCase()) ||
      desc.toLowerCase().includes(filterQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  filtered.forEach(item => {
    const card = document.createElement('div');
    card.className = 'calc-card';
    card.setAttribute('data-id', item.id);
    card.innerHTML = `
      <div class="calc-icon-bubble">${item.icon}</div>
      <h3>${t[item.titleKey] || item.id}</h3>
      <p>${t[item.descKey] || ''}</p>
      <div class="calc-card-footer">
        <span>${t.calculate}</span>
        <span>→</span>
      </div>
    `;
    card.addEventListener('click', () => navigateTo(item.id));
    container.appendChild(card);
  });
}

// ── Navigation Controller ──
function navigateTo(viewId) {
  const hero = document.getElementById('heroBanner');
  const tabs = document.getElementById('categoryTabs');

  document.querySelectorAll('.view-container').forEach(el => el.classList.remove('active'));

  if (viewId === 'home') {
    AppState.activeView = 'home';
    const home = document.getElementById('homeView');
    if (home) home.classList.add('active');
    if (hero) hero.style.display = 'block';
    if (tabs) tabs.style.display = 'flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    AppState.activeView = viewId;
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.add('active');
    if (hero) hero.style.display = 'none';
    if (tabs) tabs.style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// ── Event Listeners ──
function initEventListeners() {
  document.getElementById('langToggleBtn')?.addEventListener('click', toggleLanguage);
  document.getElementById('themeToggleBtn')?.addEventListener('click', toggleTheme);
  document.getElementById('brandHomeBtn')?.addEventListener('click', () => navigateTo('home'));

  document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => navigateTo('home'));
  });

  // Search Input
  document.getElementById('calcSearchInput')?.addEventListener('input', (e) => {
    renderHomeCards(e.target.value.trim());
  });

  // Category Tabs
  document.querySelectorAll('#categoryTabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#categoryTabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      AppState.currentCategory = btn.getAttribute('data-cat') || 'all';
      renderHomeCards(document.getElementById('calcSearchInput')?.value.trim());
    });
  });

  // History Modal
  document.getElementById('historyModalBtn')?.addEventListener('click', openHistoryModal);
  document.getElementById('drawerHistoryBtn')?.addEventListener('click', () => {
    closeDrawer();
    openHistoryModal();
  });
  document.getElementById('closeHistoryBtn')?.addEventListener('click', closeHistoryModal);
  document.getElementById('doneHistoryBtn')?.addEventListener('click', closeHistoryModal);
  document.getElementById('clearAllHistoryBtn')?.addEventListener('click', handleClearHistory);

  // User Auth & Login Listeners
  document.getElementById('loginHeaderBtn')?.addEventListener('click', handleLoginHeaderClick);
  document.getElementById('closeLoginModalBtn')?.addEventListener('click', closeLoginModal);
  document.getElementById('loginModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'loginModal') closeLoginModal();
  });
  document.getElementById('sendOtpBtn')?.addEventListener('click', handleSendOtp);
  document.getElementById('editPhoneBtn')?.addEventListener('click', () => {
    document.getElementById('loginStepMobile').style.display = 'block';
    document.getElementById('loginStepOtp').style.display = 'none';
    document.getElementById('loginMobileInput')?.focus();
  });
  document.getElementById('autoFillOtpBtn')?.addEventListener('click', handleAutoFillOtp);
  document.getElementById('resendOtpBtn')?.addEventListener('click', handleSendOtp);
  document.getElementById('verifyOtpBtn')?.addEventListener('click', handleVerifyOtp);
  document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);

  // Left Options Drawer Listeners (All Tools, User Details, Help, Back)
  document.getElementById('openDrawerBtn')?.addEventListener('click', openDrawer);
  document.getElementById('closeDrawerBtn')?.addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop')?.addEventListener('click', closeDrawer);
  document.getElementById('drawerBottomBackBtn')?.addEventListener('click', () => {
    closeDrawer();
    navigateTo('home');
  });

  // Top Menu Bar Listeners
  document.getElementById('menuHomeBtn')?.addEventListener('click', () => {
    document.querySelectorAll('.menu-bar-item').forEach(el => el.classList.remove('active'));
    document.getElementById('menuHomeBtn')?.classList.add('active');
    navigateTo('home');
  });
  document.getElementById('menuToolsBtn')?.addEventListener('click', () => {
    openDrawer();
  });
  document.getElementById('menuHistoryBtn')?.addEventListener('click', () => {
    openHistoryModal();
  });
  document.getElementById('menuUserBtn')?.addEventListener('click', () => {
    if (AppState.user && AppState.user.loggedIn) {
      openDrawer();
    } else {
      openLoginModal();
    }
  });
  document.getElementById('menuHelpBtn')?.addEventListener('click', () => {
    openHelpModal();
  });

  // Drawer Theme & Lang quick actions
  document.getElementById('drawerThemeBtn')?.addEventListener('click', () => {
    toggleTheme();
    updateDrawerState();
  });
  document.getElementById('drawerLangBtn')?.addEventListener('click', () => {
    toggleLanguage();
    updateDrawerState();
  });

  document.querySelectorAll('.drawer-nav-item[data-tool]').forEach(item => {
    item.addEventListener('click', () => {
      const toolId = item.getAttribute('data-tool');
      closeDrawer();
      if (toolId) navigateTo(toolId);
    });
  });

  document.getElementById('drawerAuthActionBtn')?.addEventListener('click', () => {
    if (AppState.user && AppState.user.loggedIn) {
      handleLogout();
    } else {
      closeDrawer();
      openLoginModal();
    }
  });

  // Help Modal Listeners
  document.getElementById('drawerOpenHelpBtn')?.addEventListener('click', () => {
    closeDrawer();
    openHelpModal();
  });
  document.getElementById('closeHelpModalBtn')?.addEventListener('click', closeHelpModal);
  document.getElementById('doneHelpBtn')?.addEventListener('click', closeHelpModal);
  document.getElementById('helpModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'helpModal') closeHelpModal();
  });

  // 1. Tractor Listeners
  const trModeDur = document.getElementById('tracModeDuration');
  const trModeMet = document.getElementById('tracModeMeter');
  trModeDur?.addEventListener('click', () => {
    trModeDur.classList.add('active');
    trModeMet.classList.remove('active');
    document.getElementById('tracDurationGroup').style.display = 'grid';
    document.getElementById('tracMeterGroup').style.display = 'none';
    updateTractorCalc();
  });
  trModeMet?.addEventListener('click', () => {
    trModeMet.classList.add('active');
    trModeDur.classList.remove('active');
    document.getElementById('tracDurationGroup').style.display = 'none';
    document.getElementById('tracMeterGroup').style.display = 'grid';
    updateTractorCalc();
  });
  ['tracHours', 'tracMinutes', 'tracStartMeter', 'tracEndMeter', 'tracRate', 'tracAdvance', 'tracExtra'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateTractorCalc);
  });
  document.getElementById('tracSaveBtn')?.addEventListener('click', () => saveCurrentCalc('tractor'));
  document.getElementById('tracWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('tractor'));
  document.getElementById('tracShareBtn')?.addEventListener('click', () => openShareModal('tractor'));

  // Harvester Listeners
  const harvModeArea = document.getElementById('harvModeArea');
  const harvModeTime = document.getElementById('harvModeTime');
  harvModeArea?.addEventListener('click', () => {
    harvModeArea.classList.add('active');
    harvModeTime.classList.remove('active');
    document.getElementById('harvAreaGroup').style.display = 'grid';
    document.getElementById('harvTimeGroup').style.display = 'none';
    updateHarvesterCalc();
  });
  harvModeTime?.addEventListener('click', () => {
    harvModeTime.classList.add('active');
    harvModeArea.classList.remove('active');
    document.getElementById('harvAreaGroup').style.display = 'none';
    document.getElementById('harvTimeGroup').style.display = 'grid';
    updateHarvesterCalc();
  });
  ['harvMachineType', 'harvAcres', 'harvGuntas', 'harvRateAcre', 'harvStartTime', 'harvEndTime', 'harvRateHour', 'harvAdvance', 'harvExtra', 'harvStraw'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateHarvesterCalc);
    document.getElementById(id)?.addEventListener('change', updateHarvesterCalc);
  });
  document.getElementById('harvSaveBtn')?.addEventListener('click', () => saveCurrentCalc('harvester'));
  document.getElementById('harvWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('harvester'));
  document.getElementById('harvShareBtn')?.addEventListener('click', () => openShareModal('harvester'));

  // 2. Land Listeners
  ['landInputVal', 'landFromUnit'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateLandCalc);
    document.getElementById(id)?.addEventListener('change', updateLandCalc);
  });
  ['landDimLength', 'landDimWidth', 'landDimUnit'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateLandDimCalc);
    document.getElementById(id)?.addEventListener('change', updateLandDimCalc);
  });
  document.getElementById('landSaveBtn')?.addEventListener('click', () => saveCurrentCalc('land'));
  document.getElementById('landWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('land'));
  document.getElementById('landShareBtn')?.addEventListener('click', () => openShareModal('land'));

  // 3. JCB Listeners
  const jcbHourlyBtn = document.getElementById('jcbModeHourly');
  const jcbDailyBtn = document.getElementById('jcbModeDaily');
  jcbHourlyBtn?.addEventListener('click', () => {
    jcbHourlyBtn.classList.add('active');
    jcbDailyBtn.classList.remove('active');
    document.getElementById('jcbHourlyGroup').style.display = 'grid';
    document.getElementById('jcbDailyGroup').style.display = 'none';
    updateJCBCalc();
  });
  jcbDailyBtn?.addEventListener('click', () => {
    jcbDailyBtn.classList.add('active');
    jcbHourlyBtn.classList.remove('active');
    document.getElementById('jcbHourlyGroup').style.display = 'none';
    document.getElementById('jcbDailyGroup').style.display = 'grid';
    updateJCBCalc();
  });
  ['jcbHours', 'jcbMinutes', 'jcbHourlyRate', 'jcbDays', 'jcbDailyRate', 'jcbAdvance', 'jcbFuel'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateJCBCalc);
  });
  document.getElementById('jcbSaveBtn')?.addEventListener('click', () => saveCurrentCalc('jcb'));
  document.getElementById('jcbWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('jcb'));
  document.getElementById('jcbShareBtn')?.addEventListener('click', () => openShareModal('jcb'));

  // 4. Tractor Area Listeners
  ['tracAreaAcres', 'tracAreaGuntas', 'tracAreaRate', 'tracAreaAdv', 'tracAreaExt'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateTractorAreaCalc);
  });
  document.getElementById('tracAreaSaveBtn')?.addEventListener('click', () => saveCurrentCalc('tractor-area'));
  document.getElementById('tracAreaWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('tractor-area'));
  document.getElementById('tracAreaShareBtn')?.addEventListener('click', () => openShareModal('tractor-area'));

  // 5. Crop Listeners
  ['cropBags', 'cropWeightBag', 'cropDeductionBag', 'cropPriceQuintal', 'cropOtherDed'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateCropCalc);
  });
  document.getElementById('cropSaveBtn')?.addEventListener('click', () => saveCurrentCalc('crop'));
  document.getElementById('cropWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('crop'));
  document.getElementById('cropShareBtn')?.addEventListener('click', () => openShareModal('crop'));

  // 6. Bag Weight Listeners
  const bagEqBtn = document.getElementById('bagModeEqual');
  const bagVarBtn = document.getElementById('bagModeVaried');
  bagEqBtn?.addEventListener('click', () => {
    bagEqBtn.classList.add('active');
    bagVarBtn.classList.remove('active');
    document.getElementById('bagEqualGroup').style.display = 'grid';
    document.getElementById('bagVariedGroup').style.display = 'none';
    updateBagWeightCalc();
  });
  bagVarBtn?.addEventListener('click', () => {
    bagVarBtn.classList.add('active');
    bagEqBtn.classList.remove('active');
    document.getElementById('bagEqualGroup').style.display = 'none';
    document.getElementById('bagVariedGroup').style.display = 'block';
    renderBagRows();
    updateBagWeightCalc();
  });
  ['bagEqCount', 'bagEqWeight'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateBagWeightCalc);
  });
  document.getElementById('addBagRowBtn')?.addEventListener('click', () => {
    AppState.bagWeightsList.push(70);
    renderBagRows();
    updateBagWeightCalc();
  });
  document.getElementById('bagSaveBtn')?.addEventListener('click', () => saveCurrentCalc('bag-weight'));
  document.getElementById('bagWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('bag-weight'));
  document.getElementById('bagShareBtn')?.addEventListener('click', () => openShareModal('bag-weight'));

  // 7. Interest Listeners
  const intTypeSelect = document.getElementById('intType');
  intTypeSelect?.addEventListener('change', () => {
    const val = intTypeSelect.value;
    const villageGrp = document.getElementById('intVillageRateGroup');
    const annualGrp = document.getElementById('intAnnualRateGroup');
    if (val === 'village') {
      if (villageGrp) villageGrp.style.display = 'block';
      if (annualGrp) annualGrp.style.display = 'none';
    } else {
      if (villageGrp) villageGrp.style.display = 'none';
      if (annualGrp) annualGrp.style.display = 'block';
    }
    updateInterestCalc();
  });
  const intDurType = document.getElementById('intDurationType');
  intDurType?.addEventListener('change', () => {
    const val = intDurType.value;
    document.getElementById('intDatesGroup').style.display = val === 'dates' ? 'grid' : 'none';
    document.getElementById('intMonthsGroup').style.display = val === 'months' ? 'grid' : 'none';
    updateInterestCalc();
  });
  // Set default dates for interest
  const today = new Date();
  const pastYear = new Date();
  pastYear.setFullYear(today.getFullYear() - 1);
  const startEl = document.getElementById('intStartDate');
  const endEl = document.getElementById('intEndDate');
  if (startEl) startEl.value = pastYear.toISOString().split('T')[0];
  if (endEl) endEl.value = today.toISOString().split('T')[0];

  ['intPrincipal', 'intRupeeRate', 'intAnnualRate', 'intYears', 'intMonths', 'intDays', 'intStartDate', 'intEndDate'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateInterestCalc);
    document.getElementById(id)?.addEventListener('change', updateInterestCalc);
  });
  document.getElementById('intSaveBtn')?.addEventListener('click', () => saveCurrentCalc('interest'));
  document.getElementById('intWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('interest'));
  document.getElementById('intShareBtn')?.addEventListener('click', () => openShareModal('interest'));

  // 8. EMI Listeners
  ['emiLoanAmount', 'emiRate', 'emiTenure'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateEMICalc);
  });
  document.getElementById('emiSaveBtn')?.addEventListener('click', () => saveCurrentCalc('emi'));
  document.getElementById('emiWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('emi'));
  document.getElementById('emiShareBtn')?.addEventListener('click', () => openShareModal('emi'));

  // 9. SIP Listeners
  ['sipAmount', 'sipRate', 'sipYears'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateSIPCalc);
  });
  document.getElementById('sipSaveBtn')?.addEventListener('click', () => saveCurrentCalc('sip'));
  document.getElementById('sipWhatsAppBtn')?.addEventListener('click', () => shareViaWhatsAppDirect('sip'));
  document.getElementById('sipShareBtn')?.addEventListener('click', () => openShareModal('sip'));

  // Share Options Modal Actions
  document.getElementById('closeShareModalBtn')?.addEventListener('click', closeShareModal);
  document.getElementById('shareModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'shareModal') closeShareModal();
  });
  document.getElementById('shareViaWhatsAppBtn')?.addEventListener('click', () => {
    if (activeShareRecord) HistoryService.shareWhatsApp(activeShareRecord, AppState.lang);
  });
  document.getElementById('shareViaSMSBtn')?.addEventListener('click', () => {
    if (activeShareRecord) HistoryService.shareSMS(activeShareRecord, AppState.lang);
  });
  document.getElementById('shareViaCopyBtn')?.addEventListener('click', async () => {
    if (activeShareRecord) {
      await HistoryService.copyReceipt(activeShareRecord, AppState.lang);
      const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
      showToast(t.copied_success || 'రసీదు కాపీ చేయబడింది!');
    }
  });
  document.getElementById('shareViaOtherBtn')?.addEventListener('click', async () => {
    if (activeShareRecord) await HistoryService.shareNative(activeShareRecord, AppState.lang);
  });
  document.getElementById('shareViaPrintBtn')?.addEventListener('click', () => {
    if (activeShareRecord) HistoryService.printReceipt(activeShareRecord, AppState.lang);
  });
}

// ── Calculator Logic Handlers ──

// 1. Tractor
let lastTractorResult = null;
function updateTractorCalc() {
  const isDuration = document.getElementById('tracModeDuration')?.classList.contains('active');
  const res = Calculators.calcTractor({
    mode: isDuration ? 'duration' : 'meter',
    hours: document.getElementById('tracHours')?.value,
    minutes: document.getElementById('tracMinutes')?.value,
    startMeter: document.getElementById('tracStartMeter')?.value,
    endMeter: document.getElementById('tracEndMeter')?.value,
    hourlyRate: document.getElementById('tracRate')?.value,
    advance: document.getElementById('tracAdvance')?.value,
    extra: document.getElementById('tracExtra')?.value
  });
  lastTractorResult = res;

  document.getElementById('tracResNet').textContent = Calculators.formatCurrency(res.netPayable);
  document.getElementById('tracResDurationSub').textContent = res.durationText;
  document.getElementById('tracResTime').textContent = res.durationText;
  document.getElementById('tracResBase').textContent = Calculators.formatCurrency(res.baseAmount);
  document.getElementById('tracResExtra').textContent = '+ ' + Calculators.formatCurrency(res.extra);
  document.getElementById('tracResAdv').textContent = '- ' + Calculators.formatCurrency(res.advance);
}

// 2. Harvester
let lastHarvesterResult = null;
function updateHarvesterCalc() {
  const isArea = document.getElementById('harvModeArea')?.classList.contains('active');
  const mType = document.getElementById('harvMachineType')?.value || 'wheel';
  const startTime = document.getElementById('harvStartTime')?.value || '09:00';
  const endTime = document.getElementById('harvEndTime')?.value || '11:30';

  const res = Calculators.calcHarvester({
    mode: isArea ? 'area' : 'time',
    machineType: mType,
    acres: document.getElementById('harvAcres')?.value,
    guntas: document.getElementById('harvGuntas')?.value,
    ratePerAcre: document.getElementById('harvRateAcre')?.value,
    startTime: startTime,
    endTime: endTime,
    hourlyRate: document.getElementById('harvRateHour')?.value,
    advance: document.getElementById('harvAdvance')?.value,
    extraCharges: document.getElementById('harvExtra')?.value,
    strawChopper: document.getElementById('harvStraw')?.value,
    lang: AppState.lang
  });
  lastHarvesterResult = res;

  const machineLabel = mType === 'track' 
    ? (AppState.lang === 'te' ? 'చైన్ మిషన్ (Track)' : 'Track / Chain Harvester')
    : (AppState.lang === 'te' ? 'టైర్ల మిషన్ (Wheel)' : 'Tyre / Wheel Harvester');

  // Update duration badge in the time inputs section
  const badgeEl = document.getElementById('harvCalcDurationText');
  if (badgeEl) {
    badgeEl.textContent = res.durationDetail || res.durationText;
  }

  document.getElementById('harvResNet').textContent = Calculators.formatCurrency(res.netPayable);
  document.getElementById('harvResSub').textContent = res.durationText;
  document.getElementById('harvResMachine').textContent = machineLabel;
  document.getElementById('harvResWork').textContent = res.durationDetail || res.durationText;
  document.getElementById('harvResBase').textContent = Calculators.formatCurrency(res.baseAmount);
  document.getElementById('harvResStraw').textContent = '+ ' + Calculators.formatCurrency(res.strawChopper);
  document.getElementById('harvResExtra').textContent = '+ ' + Calculators.formatCurrency(res.extraCharges);
  document.getElementById('harvResAdv').textContent = '- ' + Calculators.formatCurrency(res.advance);
}

// 2. Land
let lastLandResult = null;
function updateLandCalc() {
  const val = document.getElementById('landInputVal')?.value;
  const unit = document.getElementById('landFromUnit')?.value;
  const res = Calculators.convertLandArea(val, unit);
  lastLandResult = { inputVal: val, fromUnit: unit, ...res };

  document.getElementById('landResAcres').textContent = res.acres;
  document.getElementById('landResGuntas').textContent = res.guntas;
  document.getElementById('landResCents').textContent = res.cents;
  document.getElementById('landResBigha').textContent = res.bigha;
  document.getElementById('landResYards').textContent = res.sq_yards;
  document.getElementById('landResFeet').textContent = res.sq_feet;
}

function updateLandDimCalc() {
  const l = document.getElementById('landDimLength')?.value;
  const w = document.getElementById('landDimWidth')?.value;
  const u = document.getElementById('landDimUnit')?.value;
  if (!l || !w) return;
  const res = Calculators.calcLandDimensions(l, w, u);
  lastLandResult = { length: l, width: w, unit: u, ...res };

  document.getElementById('landResAcres').textContent = res.acres;
  document.getElementById('landResGuntas').textContent = res.guntas;
  document.getElementById('landResCents').textContent = res.cents;
  document.getElementById('landResBigha').textContent = res.bigha;
  document.getElementById('landResYards').textContent = res.sq_yards;
  document.getElementById('landResFeet').textContent = res.sq_feet;
}

// 3. JCB
let lastJCBResult = null;
function updateJCBCalc() {
  const isHourly = document.getElementById('jcbModeHourly')?.classList.contains('active');
  const res = Calculators.calcJCB({
    mode: isHourly ? 'hourly' : 'daily',
    hours: document.getElementById('jcbHours')?.value,
    minutes: document.getElementById('jcbMinutes')?.value,
    days: document.getElementById('jcbDays')?.value,
    hourlyRate: document.getElementById('jcbHourlyRate')?.value,
    dailyRate: document.getElementById('jcbDailyRate')?.value,
    advance: document.getElementById('jcbAdvance')?.value,
    fuelCharges: document.getElementById('jcbFuel')?.value
  });
  lastJCBResult = res;

  document.getElementById('jcbResNet').textContent = Calculators.formatCurrency(res.netPayable);
  document.getElementById('jcbResDuration').textContent = res.durationText;
  document.getElementById('jcbResBase').textContent = Calculators.formatCurrency(res.baseAmount);
  document.getElementById('jcbResFuel').textContent = '+ ' + Calculators.formatCurrency(res.fuel);
  document.getElementById('jcbResAdv').textContent = '- ' + Calculators.formatCurrency(res.advance);
}

// 4. Tractor Area
let lastTractorAreaResult = null;
function updateTractorAreaCalc() {
  const res = Calculators.calcTractorArea({
    acres: document.getElementById('tracAreaAcres')?.value,
    guntas: document.getElementById('tracAreaGuntas')?.value,
    ratePerAcre: document.getElementById('tracAreaRate')?.value,
    advance: document.getElementById('tracAreaAdv')?.value,
    extraCharges: document.getElementById('tracAreaExt')?.value
  });
  lastTractorAreaResult = res;

  document.getElementById('tracAreaResNet').textContent = Calculators.formatCurrency(res.netPayable);
  document.getElementById('tracAreaResTotalAcres').textContent = `${AppState.lang === 'te' ? 'మొత్తం' : 'Total'}: ${res.totalAcres} ${AppState.lang === 'te' ? 'ఎకరాలు' : 'Acres'}`;
  document.getElementById('tracAreaResBase').textContent = Calculators.formatCurrency(res.baseAmount);
  document.getElementById('tracAreaResExt').textContent = '+ ' + Calculators.formatCurrency(res.extraCharges);
  document.getElementById('tracAreaResAdv').textContent = '- ' + Calculators.formatCurrency(res.advance);
}

// 5. Crop
let lastCropResult = null;
function updateCropCalc() {
  const res = Calculators.calcCropValue({
    numberOfBags: document.getElementById('cropBags')?.value,
    weightPerBag: document.getElementById('cropWeightBag')?.value,
    wastagePerBag: document.getElementById('cropDeductionBag')?.value,
    pricePerQuintal: document.getElementById('cropPriceQuintal')?.value,
    otherDeductions: document.getElementById('cropOtherDed')?.value
  });
  lastCropResult = res;

  document.getElementById('cropResRevenue').textContent = Calculators.formatCurrency(res.netRevenue);
  document.getElementById('cropResGross').textContent = `${res.grossWeightKg} kg`;
  document.getElementById('cropResWastage').textContent = `- ${res.totalWastageKg} kg`;
  document.getElementById('cropResNetKg').textContent = `${res.netWeightKg} kg`;
  document.getElementById('cropResQuintals').textContent = `${res.totalQuintals} ${AppState.lang === 'te' ? 'క్వింటాళ్లు' : 'Quintals'}`;
  document.getElementById('cropResDed').textContent = `- ${Calculators.formatCurrency(res.otherDeductions)}`;
}

// 6. Bag Weight
let lastBagResult = null;
function updateBagWeightCalc() {
  const isEq = document.getElementById('bagModeEqual')?.classList.contains('active');
  let res;
  if (isEq) {
    res = Calculators.calcBagWeightEqual({
      numberOfBags: document.getElementById('bagEqCount')?.value,
      weightPerBag: document.getElementById('bagEqWeight')?.value
    });
  } else {
    res = Calculators.calcBagWeightVaried(AppState.bagWeightsList);
  }
  lastBagResult = res;

  document.getElementById('bagResTotalWeight').textContent = `${res.totalWeightKg} kg`;
  document.getElementById('bagResQuintals').textContent = `${res.totalQuintals} ${AppState.lang === 'te' ? 'క్వింటాళ్లు' : 'Quintals'}`;
  document.getElementById('bagResCount').textContent = res.totalBags;
  document.getElementById('bagResAvg').textContent = `${res.avgWeightKg} kg`;
}

function renderBagRows() {
  const container = document.getElementById('bagRowsList');
  if (!container) return;
  container.innerHTML = '';

  AppState.bagWeightsList.forEach((w, idx) => {
    const row = document.createElement('div');
    row.style = 'display:flex; gap:0.5rem; align-items:center;';
    row.innerHTML = `
      <span style="font-size:0.85rem; font-weight:700; width:65px;">#${idx + 1}</span>
      <input type="number" step="0.5" class="form-control" value="${w}" style="flex:1;">
      <button class="btn-control" style="color:var(--danger); border:none;" title="Delete">✕</button>
    `;
    const input = row.querySelector('input');
    input.addEventListener('input', (e) => {
      AppState.bagWeightsList[idx] = parseFloat(e.target.value) || 0;
      updateBagWeightCalc();
    });
    const delBtn = row.querySelector('button');
    delBtn.addEventListener('click', () => {
      AppState.bagWeightsList.splice(idx, 1);
      renderBagRows();
      updateBagWeightCalc();
    });
    container.appendChild(row);
  });
}

// 7. Interest
let lastInterestResult = null;
function updateInterestCalc() {
  const type = document.getElementById('intType')?.value || 'village';
  const durType = document.getElementById('intDurationType')?.value || 'months';

  const res = Calculators.calcInterest({
    principal: document.getElementById('intPrincipal')?.value,
    type,
    rupeeRate: document.getElementById('intRupeeRate')?.value,
    annualRate: document.getElementById('intAnnualRate')?.value,
    durationType: durType,
    startDate: document.getElementById('intStartDate')?.value,
    endDate: document.getElementById('intEndDate')?.value,
    years: document.getElementById('intYears')?.value,
    months: document.getElementById('intMonths')?.value,
    days: document.getElementById('intDays')?.value,
    freq: 12
  });
  lastInterestResult = res;

  document.getElementById('intResTotal').textContent = Calculators.formatCurrency(res.totalAmount);
  document.getElementById('intResDuration').textContent = `${res.durationMonths} ${AppState.lang === 'te' ? 'నెలలు' : 'Months'} (${res.durationYears} ${AppState.lang === 'te' ? 'సం' : 'Yrs'})`;
  document.getElementById('intResPrincipal').textContent = Calculators.formatCurrency(res.principal);
  document.getElementById('intResInterest').textContent = Calculators.formatCurrency(res.totalInterest);
  document.getElementById('intResRate').textContent = `${res.effectiveRate}%`;
}

// 8. EMI
let lastEMIResult = null;
function updateEMICalc() {
  const res = Calculators.calcEMI({
    loanAmount: document.getElementById('emiLoanAmount')?.value,
    annualRate: document.getElementById('emiRate')?.value,
    tenureMonths: document.getElementById('emiTenure')?.value
  });
  lastEMIResult = res;

  document.getElementById('emiResMonthly').textContent = Calculators.formatCurrency(res.monthlyEMI);
  document.getElementById('emiResPrincipal').textContent = Calculators.formatCurrency(res.principal);
  document.getElementById('emiResInterest').textContent = Calculators.formatCurrency(res.totalInterest);
  document.getElementById('emiResTotal').textContent = Calculators.formatCurrency(res.totalPayment);
}

// 9. SIP
let lastSIPResult = null;
function updateSIPCalc() {
  const res = Calculators.calcSIP({
    monthlyInvestment: document.getElementById('sipAmount')?.value,
    annualReturn: document.getElementById('sipRate')?.value,
    years: document.getElementById('sipYears')?.value
  });
  lastSIPResult = res;

  document.getElementById('sipResTotal').textContent = Calculators.formatCurrency(res.maturityValue);
  document.getElementById('sipResInvested').textContent = Calculators.formatCurrency(res.investedAmount);
  document.getElementById('sipResGain').textContent = '+ ' + Calculators.formatCurrency(res.wealthGain);
}

// ── Save & Share Controller ──
let activeShareRecord = null;

function getCurrentRecord(calcType) {
  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  let record = null;

  if (calcType === 'tractor' && lastTractorResult) {
    record = {
      calcType: 'tractor',
      title: t.calc_tractor_title,
      primaryResultLabel: t.net_payable,
      primaryResultValue: Calculators.formatCurrency(lastTractorResult.netPayable),
      details: {
        [t.duration_mode]: lastTractorResult.durationText,
        [t.total]: Calculators.formatCurrency(lastTractorResult.baseAmount),
        [t.extra_charges]: Calculators.formatCurrency(lastTractorResult.extra),
        [t.advance_paid]: Calculators.formatCurrency(lastTractorResult.advance)
      }
    };
  } else if (calcType === 'harvester' && lastHarvesterResult) {
    const isTe = AppState.lang === 'te';
    const machineLabel = lastHarvesterResult.machineType === 'track'
      ? (isTe ? 'చైన్ మిషన్' : 'Track Harvester')
      : (isTe ? 'టైర్ల మిషన్' : 'Wheel Harvester');
    record = {
      calcType: 'harvester',
      title: t.calc_harvester_title,
      primaryResultLabel: t.net_payable,
      primaryResultValue: Calculators.formatCurrency(lastHarvesterResult.netPayable),
      details: {
        [isTe ? "మిషన్" : "Machine"]: machineLabel,
        [isTe ? "కోత సమయం/పని" : "Work / Time"]: lastHarvesterResult.durationDetail || lastHarvesterResult.durationText,
        [isTe ? "ప్రాథమిక అద్దె" : "Base Rent"]: Calculators.formatCurrency(lastHarvesterResult.baseAmount),
        [isTe ? "గడ్డి కట్టర్" : "Straw Chopper"]: Calculators.formatCurrency(lastHarvesterResult.strawChopper),
        [t.advance_paid]: Calculators.formatCurrency(lastHarvesterResult.advance)
      }
    };
  } else if (calcType === 'land' && lastLandResult) {
    record = {
      calcType: 'land',
      title: t.calc_land_title,
      primaryResultLabel: t.acres,
      primaryResultValue: `${lastLandResult.acres} Acres`,
      details: {
        [t.guntas]: `${lastLandResult.guntas} Guntas`,
        [t.cents]: `${lastLandResult.cents} Cents`,
        [t.sq_yards]: `${lastLandResult.sq_yards} Gaj`,
        [t.sq_feet]: `${lastLandResult.sq_feet} Sq.Ft`
      }
    };
  } else if (calcType === 'crop' && lastCropResult) {
    record = {
      calcType: 'crop',
      title: t.calc_crop_title,
      primaryResultLabel: t.estimated_revenue,
      primaryResultValue: Calculators.formatCurrency(lastCropResult.netRevenue),
      details: {
        [t.number_of_bags]: lastCropResult.numberOfBags,
        [t.net_weight]: `${lastCropResult.netWeightKg} kg`,
        [t.quintals]: `${lastCropResult.totalQuintals} Qtl`,
        [t.price_per_quintal]: Calculators.formatCurrency(lastCropResult.pricePerQuintal)
      }
    };
  } else if (calcType === 'interest' && lastInterestResult) {
    record = {
      calcType: 'interest',
      title: t.calc_interest_title,
      primaryResultLabel: t.total_amount,
      primaryResultValue: Calculators.formatCurrency(lastInterestResult.totalAmount),
      details: {
        [t.principal_amount]: Calculators.formatCurrency(lastInterestResult.principal),
        [t.total_interest]: Calculators.formatCurrency(lastInterestResult.totalInterest),
        [t.annual_rate]: `${lastInterestResult.effectiveRate}%`
      }
    };
  } else if (calcType === 'emi' && lastEMIResult) {
    record = {
      calcType: 'emi',
      title: t.calc_emi_title,
      primaryResultLabel: t.monthly_emi,
      primaryResultValue: Calculators.formatCurrency(lastEMIResult.monthlyEMI),
      details: {
        [t.loan_amount]: Calculators.formatCurrency(lastEMIResult.principal),
        [t.total_interest_payable]: Calculators.formatCurrency(lastEMIResult.totalInterest),
        [t.total_payment]: Calculators.formatCurrency(lastEMIResult.totalPayment)
      }
    };
  } else if (calcType === 'sip' && lastSIPResult) {
    record = {
      calcType: 'sip',
      title: t.calc_sip_title,
      primaryResultLabel: t.maturity_value,
      primaryResultValue: Calculators.formatCurrency(lastSIPResult.maturityValue),
      details: {
        [t.invested_amount]: Calculators.formatCurrency(lastSIPResult.investedAmount),
        [t.wealth_gain]: Calculators.formatCurrency(lastSIPResult.wealthGain)
      }
    };
  } else if (calcType === 'jcb' && lastJCBResult) {
    record = {
      calcType: 'jcb',
      title: t.calc_jcb_title,
      primaryResultLabel: t.net_payable,
      primaryResultValue: Calculators.formatCurrency(lastJCBResult.netPayable),
      details: {
        "Duration": lastJCBResult.durationText,
        "Base Rent": Calculators.formatCurrency(lastJCBResult.baseAmount),
        "Fuel": Calculators.formatCurrency(lastJCBResult.fuel),
        "Advance": Calculators.formatCurrency(lastJCBResult.advance)
      }
    };
  } else if (calcType === 'tractor-area' && lastTractorAreaResult) {
    record = {
      calcType: 'tractor-area',
      title: t.calc_tractor_area_title,
      primaryResultLabel: t.net_payable,
      primaryResultValue: Calculators.formatCurrency(lastTractorAreaResult.netPayable),
      details: {
        "Total Acres": lastTractorAreaResult.totalAcres,
        "Base Rent": Calculators.formatCurrency(lastTractorAreaResult.baseAmount),
        "Advance": lastTractorAreaResult.advance ? Calculators.formatCurrency(lastTractorAreaResult.advance) : "₹0.00"
      }
    };
  } else if (calcType === 'bag-weight' && lastBagResult) {
    record = {
      calcType: 'bag-weight',
      title: t.calc_bag_weight_title,
      primaryResultLabel: "Total Weight",
      primaryResultValue: `${lastBagResult.totalWeightKg} kg`,
      details: {
        "Total Bags": lastBagResult.totalBags,
        "Quintals": `${lastBagResult.totalQuintals} Qtl`,
        "Average": `${lastBagResult.avgWeightKg} kg`
      }
    };
  }

  return record;
}

function saveCurrentCalc(calcType, notify = true) {
  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  const record = getCurrentRecord(calcType);

  if (record) {
    const saved = HistoryService.add(record);
    if (notify) {
      showToast(t.saved_success);
    }
    updateHistoryBadge();
    return saved;
  }
  return null;
}

function shareViaWhatsAppDirect(calcType) {
  let record = getCurrentRecord(calcType);
  if (!record) {
    record = saveCurrentCalc(calcType, false);
  } else {
    // Also save in history silently
    HistoryService.add(record);
    updateHistoryBadge();
  }
  if (record) {
    HistoryService.shareWhatsApp(record, AppState.lang);
  }
}

function openShareModal(target) {
  let record = null;
  if (typeof target === 'string') {
    record = getCurrentRecord(target);
    if (record) {
      // Save in history silently for future lookup
      HistoryService.add(record);
      updateHistoryBadge();
    }
  } else if (target && typeof target === 'object') {
    record = target;
  }

  if (!record) return;

  activeShareRecord = record;
  const previewEl = document.getElementById('shareReceiptPreview');
  if (previewEl) {
    previewEl.textContent = HistoryService.formatReceiptText(record, AppState.lang);
  }

  const modal = document.getElementById('shareModal');
  if (modal) {
    modal.classList.add('active');
  }
}

function closeShareModal() {
  document.getElementById('shareModal')?.classList.remove('active');
}

// ── History Modal Handlers ──
function openHistoryModal() {
  const modal = document.getElementById('historyModal');
  if (!modal) return;
  modal.classList.add('active');
  renderHistoryList();
}

function closeHistoryModal() {
  document.getElementById('historyModal')?.classList.remove('active');
}

function renderHistoryList() {
  const container = document.getElementById('historyListContainer');
  if (!container) return;
  const records = HistoryService.getAll();
  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;

  if (records.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:2.5rem 1rem; color:var(--text-muted);">
        <div style="font-size:3rem; margin-bottom:0.5rem;">📋</div>
        <p>${t.no_history}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  records.forEach(r => {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.style.cursor = 'pointer';
    const dateStr = new Date(r.timestamp).toLocaleDateString(AppState.lang === 'te' ? 'te-IN' : 'en-IN', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    });

    item.innerHTML = `
      <div class="history-info">
        <h4>${r.title}</h4>
        <div class="history-date">${dateStr}</div>
      </div>
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <div class="history-amount">${r.primaryResultValue}</div>
        <button class="btn-control" data-wa="${r.id}" title="WhatsApp" style="color:#1da851; border-color:#86efac; padding:0.3rem 0.6rem; font-size:0.9rem;">💬</button>
        <button class="btn-control" data-share="${r.id}" title="Share" style="color:var(--primary); padding:0.3rem 0.6rem; font-size:0.9rem;">📤</button>
        <button class="btn-control" data-del="${r.id}" title="Delete" style="color:var(--danger); border:none; padding:0.3rem 0.5rem;">✕</button>
      </div>
    `;

    // Direct WhatsApp share button on history card
    item.querySelector('button[data-wa]').addEventListener('click', (e) => {
      e.stopPropagation();
      HistoryService.shareWhatsApp(r, AppState.lang);
    });

    // Share modal button on history card
    item.querySelector('button[data-share]').addEventListener('click', (e) => {
      e.stopPropagation();
      openShareModal(r);
    });

    // Delete button
    item.querySelector('button[data-del]').addEventListener('click', (e) => {
      e.stopPropagation();
      HistoryService.delete(r.id);
      renderHistoryList();
      updateHistoryBadge();
    });

    // Clicking anywhere on the item opens the share modal
    item.addEventListener('click', () => {
      openShareModal(r);
    });

    container.appendChild(item);
  });
}

function handleClearHistory() {
  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  if (confirm(t.confirm_clear)) {
    HistoryService.clear();
    renderHistoryList();
    updateHistoryBadge();
  }
}

function updateHistoryBadge() {
  const badge = document.getElementById('historyCountBadge');
  if (badge) {
    const count = HistoryService.getAll().length;
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

// ── Toasts & PWA ──
function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((registration) => {
        // Whenever user opens or switches back to tab, check for updates
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            registration.update();
          }
        });

        // Auto reload when a new service worker takes over
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!refreshing) {
            refreshing = true;
            window.location.reload();
          }
        });

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('⚡ New updates installed! Refreshing...');
              }
            });
          }
        });
      }).catch(err => {
        console.log('ServiceWorker registration ignored (local file or unsecure):', err);
      });
    });
  }
}

// ── User Authentication Controller (Mobile & OTP) ──
let currentOtpCode = null;
let otpResendInterval = null;

function initAuth() {
  renderAuthUI();

  // Close dropdown on outside click
  document.addEventListener('click', (e) => {
    const wrapper = document.getElementById('userAuthWrapper');
    if (wrapper && !wrapper.contains(e.target)) {
      const menu = document.getElementById('userDropdownMenu');
      if (menu) menu.style.display = 'none';
    }
  });

  // OTP box auto-advance, backspace & paste handlers
  const otpBoxes = [
    document.getElementById('otpBox1'),
    document.getElementById('otpBox2'),
    document.getElementById('otpBox3'),
    document.getElementById('otpBox4')
  ];

  otpBoxes.forEach((box, idx) => {
    if (!box) return;

    box.addEventListener('input', (e) => {
      const val = e.target.value.replace(/[^0-9]/g, '');
      e.target.value = val ? val[val.length - 1] : '';
      if (e.target.value && idx < 3) {
        otpBoxes[idx + 1]?.focus();
      }
      const err = document.getElementById('otpErrorMsg');
      if (err) err.style.display = 'none';
    });

    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !e.target.value && idx > 0) {
        otpBoxes[idx - 1]?.focus();
      } else if (e.key === 'Enter') {
        handleVerifyOtp();
      }
    });

    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasteData = (e.clipboardData || window.clipboardData).getData('text').replace(/[^0-9]/g, '');
      if (pasteData.length >= 4) {
        for (let i = 0; i < 4; i++) {
          if (otpBoxes[i]) otpBoxes[i].value = pasteData[i];
        }
        otpBoxes[3]?.focus();
      }
    });
  });

  // Enter key on mobile input triggers Send OTP
  document.getElementById('loginMobileInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSendOtp();
  });
}

function renderAuthUI() {
  const btn = document.getElementById('loginHeaderBtn');
  const label = document.getElementById('loginBtnLabel');
  const icon = document.getElementById('userBtnIcon');
  const phoneDisplay = document.getElementById('userPhoneDisplay');
  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;

  // Drawer Elements
  const dTitle = document.getElementById('drawerUserTitle');
  const dPhone = document.getElementById('drawerUserPhone');
  const dAvatar = document.getElementById('drawerAvatarBadge');
  const dActionBtn = document.getElementById('drawerAuthActionBtn');
  const dActionIcon = document.getElementById('drawerAuthIcon');
  const dActionLabel = document.getElementById('drawerAuthLabel');

  if (AppState.user && AppState.user.loggedIn && AppState.user.phone) {
    if (btn) btn.classList.add('logged-in');
    if (icon) icon.textContent = '🌾';
    if (label) label.textContent = AppState.user.phone.slice(-4) ? `+91 •• ${AppState.user.phone.slice(-4)}` : t.login;
    if (phoneDisplay) phoneDisplay.textContent = `+91 ${AppState.user.phone.substring(0, 5)} ${AppState.user.phone.substring(5)}`;

    if (dTitle) dTitle.textContent = t.verified_farmer || 'ధృవీకరించబడిన రైతు';
    if (dPhone) dPhone.textContent = `+91 ${AppState.user.phone.substring(0, 5)} ${AppState.user.phone.substring(5)}`;
    if (dAvatar) dAvatar.textContent = '🌾';
    if (dActionIcon) dActionIcon.textContent = '🚪';
    if (dActionLabel) dActionLabel.textContent = t.logout || 'లాగ్ అవుట్';
    if (dActionBtn) {
      dActionBtn.style.background = 'var(--danger)';
    }
  } else {
    if (btn) btn.classList.remove('logged-in');
    if (icon) icon.textContent = '👤';
    if (label) label.textContent = t.login || 'లాగిన్';

    if (dTitle) dTitle.textContent = t.user_details || 'రైతు వివరాలు';
    if (dPhone) dPhone.textContent = AppState.lang === 'te' ? 'లాగిన్ కాలేదు (Login)' : 'Not Logged In';
    if (dAvatar) dAvatar.textContent = '👤';
    if (dActionIcon) dActionIcon.textContent = '🔑';
    if (dActionLabel) dActionLabel.textContent = t.login || 'లాగిన్ అవ్వండి';
    if (dActionBtn) {
      dActionBtn.style.background = 'var(--primary)';
    }
  }
}

// ── Left Drawer & Help Modal Controllers ──
function updateDrawerState() {
  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  const dThemeIcon = document.getElementById('drawerThemeIcon');
  const dThemeText = document.getElementById('drawerThemeText');
  const dLangText = document.getElementById('drawerLangText');

  if (dThemeIcon) dThemeIcon.textContent = AppState.theme === 'dark' ? '☀️' : '🌙';
  if (dThemeText) dThemeText.textContent = AppState.theme === 'dark' ? (AppState.lang === 'te' ? 'లైట్ మోడ్' : 'Light Mode') : (AppState.lang === 'te' ? 'డార్క్ మోడ్' : 'Dark Mode');
  if (dLangText) dLangText.textContent = AppState.lang === 'te' ? 'English' : 'తెలుగు';
}

function openDrawer() {
  document.getElementById('leftSlideDrawer')?.classList.add('active');
  document.getElementById('drawerBackdrop')?.classList.add('active');
  renderAuthUI();
  updateDrawerState();
}

function closeDrawer() {
  document.getElementById('leftSlideDrawer')?.classList.remove('active');
  document.getElementById('drawerBackdrop')?.classList.remove('active');
}

function openHelpModal() {
  document.getElementById('helpModal')?.classList.add('active');
}

function closeHelpModal() {
  document.getElementById('helpModal')?.classList.remove('active');
}

function handleLoginHeaderClick() {
  if (AppState.user && AppState.user.loggedIn) {
    const menu = document.getElementById('userDropdownMenu');
    if (menu) {
      menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
    }
  } else {
    openLoginModal();
  }
}

function openLoginModal() {
  const modal = document.getElementById('loginModal');
  if (!modal) return;
  modal.classList.add('active');

  // Reset to Step 1
  document.getElementById('loginStepMobile').style.display = 'block';
  document.getElementById('loginStepOtp').style.display = 'none';
  const mErr = document.getElementById('mobileErrorMsg');
  const oErr = document.getElementById('otpErrorMsg');
  if (mErr) mErr.style.display = 'none';
  if (oErr) oErr.style.display = 'none';

  const input = document.getElementById('loginMobileInput');
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 250);
  }
}

function closeLoginModal() {
  document.getElementById('loginModal')?.classList.remove('active');
  clearInterval(otpResendInterval);
}

function handleSendOtp() {
  const phoneInput = document.getElementById('loginMobileInput');
  const errorEl = document.getElementById('mobileErrorMsg');
  const phone = (phoneInput?.value || '').replace(/\D/g, '');

  if (phone.length !== 10) {
    if (errorEl) errorEl.style.display = 'block';
    phoneInput?.focus();
    return;
  }
  if (errorEl) errorEl.style.display = 'none';

  // Generate random 4-digit OTP
  currentOtpCode = Math.floor(1000 + Math.random() * 9000).toString();

  // Show Step 2
  document.getElementById('loginStepMobile').style.display = 'none';
  document.getElementById('loginStepOtp').style.display = 'block';
  document.getElementById('otpTargetPhoneDisplay').textContent = `+91 ${phone.substring(0, 5)} ${phone.substring(5)}`;
  document.getElementById('demoOtpNumber').textContent = currentOtpCode;

  // Clear OTP boxes
  for (let i = 1; i <= 4; i++) {
    const box = document.getElementById(`otpBox${i}`);
    if (box) box.value = '';
  }
  setTimeout(() => document.getElementById('otpBox1')?.focus(), 200);

  // Start 30s countdown for resend
  startOtpCountdown();

  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  showToast(`📲 OTP: ${currentOtpCode} (${t.demo_otp_label || 'OTP కోడ్'})`);
}

function startOtpCountdown() {
  clearInterval(otpResendInterval);
  let seconds = 30;
  const timerEl = document.getElementById('resendOtpCountdown');
  const resendBtn = document.getElementById('resendOtpBtn');
  if (resendBtn) resendBtn.disabled = true;

  if (timerEl) timerEl.innerHTML = `మళ్లీ పంపవచ్చు: <strong>${seconds}s</strong>`;

  otpResendInterval = setInterval(() => {
    seconds--;
    if (seconds <= 0) {
      clearInterval(otpResendInterval);
      if (timerEl) timerEl.innerHTML = `OTP రాలేదా?`;
      if (resendBtn) resendBtn.disabled = false;
    } else {
      if (timerEl) timerEl.innerHTML = `మళ్లీ పంపవచ్చు: <strong>${seconds}s</strong>`;
    }
  }, 1000);
}

function handleAutoFillOtp() {
  if (!currentOtpCode) return;
  for (let i = 0; i < 4; i++) {
    const box = document.getElementById(`otpBox${i + 1}`);
    if (box) box.value = currentOtpCode[i];
  }
  document.getElementById('otpBox4')?.focus();
  setTimeout(handleVerifyOtp, 300);
}

function handleVerifyOtp() {
  const enteredOtp = [
    document.getElementById('otpBox1')?.value || '',
    document.getElementById('otpBox2')?.value || '',
    document.getElementById('otpBox3')?.value || '',
    document.getElementById('otpBox4')?.value || ''
  ].join('');

  const errorEl = document.getElementById('otpErrorMsg');

  if (enteredOtp.length !== 4 || enteredOtp !== currentOtpCode) {
    if (errorEl) errorEl.style.display = 'block';
    return;
  }
  if (errorEl) errorEl.style.display = 'none';

  const rawPhone = (document.getElementById('loginMobileInput')?.value || '').replace(/\D/g, '');
  AppState.user = {
    phone: rawPhone,
    loggedIn: true,
    loginTime: new Date().toISOString()
  };
  localStorage.setItem('mana_rythu_user', JSON.stringify(AppState.user));

  renderAuthUI();
  closeLoginModal();

  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  showToast(t.login_success || 'స్వాగతం! మీరు విజయవంతంగా లాగిన్ అయ్యారు.');
}

function handleLogout() {
  localStorage.removeItem('mana_rythu_user');
  AppState.user = null;
  const menu = document.getElementById('userDropdownMenu');
  if (menu) menu.style.display = 'none';

  renderAuthUI();
  const t = TRANSLATIONS[AppState.lang] || TRANSLATIONS.en;
  showToast(t.logout_success || 'లాగ్ అవుట్ చేయబడింది.');
}
