import { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform, Modal, TextInput, Animated, PixelRatio, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { useApp } from '../../src/context/AppContext';
import { ToolGrid } from '../../src/components/tools/ToolGrid';
import { BabySwitcher } from '../../src/components/BabySwitcher';
import { useAuth } from '../../src/context/AuthContext';
import { getPresetItemsByPeriods, getUserPreparations, setUserPreparation, getPsychologicalSupportByPeriods, getDailyTipsByStage } from '../../src/lib/api';
import { PresetItem, UserPreparation, PsychologicalSupport, DailyTip } from '../../src/lib/supabase';
import { getFallbackDailyTip } from '../../src/lib/fallback-daily-tips';
import { countUnpreparedItems } from '../../src/lib/preparation-progress';
import { orderItemsByUnpreparedFirst } from '../../src/lib/preparation-order';
import { useColors, useTheme } from '../../src/context/ThemeContext';
import { spacing, typography, MAX_FONT_SCALE } from '../../src/styles/tokens';
import { STAGES } from '../../src/lib/stages';
import { BUMP_SIZE_DATA } from '../../src/lib/bump-size-data';
import { PrepDeckCard, SupportDeckCard, UrgentDeckCard } from '../../src/components/home/DeckCards';
import { DeckToggleButton, FlatPager } from '../../src/components/home/DeckControls';
import { createHomeStyles } from '../../src/components/home/homeStyles';
import { useActiveTools } from '../../src/components/home/useActiveTools';
import { useDeck } from '../../src/components/home/useDeck';
import { CardOverlay } from '../../src/components/home/CardOverlay';



export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { state, dismissUrgentNote, addUrgentNote } = useApp();
  const { session, loading: authLoading, user } = useAuth();
  const router = useRouter();

  // 检测已出生但未确认性别的宝宝，跳转恭喜页面
  useEffect(() => {
    if (!session || !state.currentBabyId) return;
    if (state.stage !== 'postpartum') return;
    const baby = state.babies.find(b => b.id === state.currentBabyId);
    if (!baby || baby.gender) return;
    router.replace(`/congratulations?babyId=${baby.id}`);
  }, [session, state.currentBabyId, state.babies, state.stage, router]);

  const [showUrgentModal, setShowUrgentModal] = useState(false);
  const [showUrgentPanel, setShowUrgentPanel] = useState(false);
  const [showPrepPanel, setShowPrepPanel] = useState(false);
  const [showSupportPanel, setShowSupportPanel] = useState(false);
  const [urgentText, setUrgentText] = useState('');
  const [urgentLoading, setUrgentLoading] = useState(false);
  const [activeTools, setActiveTools] = useActiveTools(user?.id);

  // 悬浮闹铃：有紧急关注时周期性抖动，数量为 0 时静止归位
  const bellRotate = useRef(new Animated.Value(0)).current;
  const hasUrgentNotes = state.urgentNotes.length > 0;
  useEffect(() => {
    if (!hasUrgentNotes) {
      bellRotate.setValue(0);
      return;
    }
    const shake = Animated.loop(
      Animated.sequence([
        Animated.delay(2000),
        Animated.timing(bellRotate, { toValue: 1, duration: 90, useNativeDriver: true }),
        Animated.timing(bellRotate, { toValue: -0.8, duration: 90, useNativeDriver: true }),
        Animated.timing(bellRotate, { toValue: 0.6, duration: 90, useNativeDriver: true }),
        Animated.timing(bellRotate, { toValue: -0.35, duration: 90, useNativeDriver: true }),
        Animated.timing(bellRotate, { toValue: 0.15, duration: 90, useNativeDriver: true }),
        Animated.timing(bellRotate, { toValue: 0, duration: 90, useNativeDriver: true }),
      ]),
    );
    shake.start();
    return () => shake.stop();
  }, [bellRotate, hasUrgentNotes]);
  const bellRotation = bellRotate.interpolate({ inputRange: [-1, 1], outputRange: ['-14deg', '14deg'] });

  // 弹窗浮动出现
  const urgentModalAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!showUrgentModal) return;
    urgentModalAnim.setValue(0);
    Animated.spring(urgentModalAnim, { toValue: 1, friction: 8, tension: 70, useNativeDriver: true }).start();
  }, [showUrgentModal, urgentModalAnim]);

  // 三套牌堆共用的平铺布局参数由 useDeck 统一计算（见下方 urgentDeck）
  const { width: windowW } = useWindowDimensions();
  const effectiveW = windowW / Math.max(1, Math.min(PixelRatio.getFontScale(), MAX_FONT_SCALE));

  const colors = useColors();
  const { isDark } = useTheme();
  const urgentDeck = useDeck(state.urgentNotes, showUrgentPanel);
  const { flatRowW, flatCols, flatCardW, flatCardH, flatPanelMaxH } = urgentDeck;

  // 下次产检倒计时
  const nextPrenatal = useMemo(() => {
    if (state.stage === 'postpartum' || state.stage === 'preconception') return null;
    const upcoming = state.tasks
      .filter(t => t.type === 'prenatal' && !t.isCompleted && t.dueDate)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
    return upcoming[0] || null;
  }, [state.tasks, state.stage]);

  const daysUntilNextPrenatal = useMemo(() => {
    if (!nextPrenatal?.dueDate) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(nextPrenatal.dueDate);
    due.setHours(0, 0, 0, 0);
    return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }, [nextPrenatal]);

  const bumpEntry = useMemo(() => {
    if (state.stage === 'preconception' || state.stage === 'postpartum' || !(state.weeksPregnant > 0)) return null;
    return BUMP_SIZE_DATA.reduce((best, curr) =>
      !best || Math.abs(curr.week - state.weeksPregnant) < Math.abs(best.week - state.weeksPregnant) ? curr : best
    , null as typeof BUMP_SIZE_DATA[0] | null);
  }, [state.stage, state.weeksPregnant]);

  const styles = useMemo(
    () => createHomeStyles(colors, isDark, flatRowW, flatCols, flatCardW),
    [colors, isDark, flatRowW, flatCols, flatCardW],
  );

  // 物品准备 + 心理支持
  const [presetItems, setPresetItems] = useState<PresetItem[]>([]);
  const [userPreparations, setUserPreparations] = useState<UserPreparation[]>([]);
  const [supportTips, setSupportTips] = useState<PsychologicalSupport[]>([]);
  const [dailyTips, setDailyTips] = useState<DailyTip[]>([]);

  const dailyTip = useMemo(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    // 数据库成功时优先使用 DB 贴士；失败或为空时回退到本地静态贴士
    if (dailyTips.length === 0) return getFallbackDailyTip(state.stage, dayOfYear);
    return dailyTips[dayOfYear % dailyTips.length].content;
  }, [dailyTips, state.stage]);

  // 心理支持详情（在支持浮层内切换）
  const [selectedTip, setSelectedTip] = useState<PsychologicalSupport | null>(null);

  // 可见物品：右滑「删除」= 标记 not_needed，从牌堆中隐藏
  const visiblePresetItems = useMemo(() => {
    const hidden = new Set(
      userPreparations.filter(p => p.status === 'not_needed').map(p => p.item_id),
    );
    return presetItems.filter(item => !hidden.has(item.id));
  }, [presetItems, userPreparations]);

  const unpreparedItemCount = useMemo(
    () => countUnpreparedItems(visiblePresetItems, userPreparations),
    [visiblePresetItems, userPreparations],
  );

  const orderedPresetItems = useMemo(
    () => orderItemsByUnpreparedFirst(visiblePresetItems, userPreparations),
    [visiblePresetItems, userPreparations],
  );
  const prepDeck = useDeck(orderedPresetItems, showPrepPanel);
  const supportDeck = useDeck(supportTips, showSupportPanel, !selectedTip);

  const openPrepPanel = () => setShowPrepPanel(true);
  const openSupportPanel = () => {
    setSelectedTip(null);
    setShowSupportPanel(true);
  };

  // 删除到最后一件时收起物品浮层
  useEffect(() => {
    if (showPrepPanel && visiblePresetItems.length === 0) setShowPrepPanel(false);
  }, [showPrepPanel, visiblePresetItems.length]);

  useEffect(() => {
    if (!user) return;
    // state.stage 初始化时是默认阶段，随后才切到实际阶段，两轮请求会竞态：
    // 旧响应可能后到并覆盖新数据，因此用 cancelled 丢弃过期结果
    let cancelled = false;
    (async () => {
      try {
        const babyId = state.currentBabyId;
        const [items, support, preps, tips] = await Promise.all([
          getPresetItemsByPeriods([state.stage]),
          getPsychologicalSupportByPeriods([state.stage]),
          babyId ? getUserPreparations(user.id, babyId) : Promise.resolve([]),
          getDailyTipsByStage(state.stage).catch(() => [] as DailyTip[]),
        ]);
        if (cancelled) return;
        setPresetItems(items);
        setSupportTips(support);
        setUserPreparations(preps);
        setDailyTips(tips);
      } catch (e) {
        console.error('Failed to load items/support:', e);
      }
    })();
    return () => { cancelled = true; };
  }, [user, state.stage, state.currentBabyId]);

  const applyPreparation = async (itemId: string, status: 'prepared' | 'not_prepared' | 'not_needed') => {
    if (!user || !state.currentBabyId) return;
    try {
      const updated = await setUserPreparation(user.id, state.currentBabyId, itemId, status);
      setUserPreparations(prev => {
        const filtered = prev.filter(p => p.item_id !== itemId);
        return [...filtered, updated];
      });
    } catch (e) {
      console.error('Failed to update item:', e);
    }
  };

  const handleToggleItem = (itemId: string) => {
    const existing = userPreparations.find(p => p.item_id === itemId);
    applyPreparation(itemId, existing?.status === 'prepared' ? 'not_prepared' : 'prepared');
  };

  const handleRemoveItem = (itemId: string) => {
    const item = presetItems.find(i => i.id === itemId);
    const name = item?.name || '该物品';
    const message = `确定删除"${name}"吗？删除后将从列表移除。`;
    if (Platform.OS === 'web') {
      if (window.confirm(message)) applyPreparation(itemId, 'not_needed');
    } else {
      Alert.alert('删除物品', message, [
        { text: '取消', style: 'cancel' },
        { text: '删除', style: 'destructive', onPress: () => applyPreparation(itemId, 'not_needed') },
      ]);
    }
  };

  const handleDismissUrgentNote = (noteId: string) => {
    const removeWithAnimation = () => {
      urgentDeck.advanceWith(200, () => dismissUrgentNote(noteId));
    };
    if (Platform.OS === 'web') {
      if (window.confirm('关闭后将不再展示，确定要关闭吗？')) removeWithAnimation();
    } else {
      Alert.alert('关闭提醒', '关闭后将不再展示，确定要关闭吗？', [
        { text: '取消', style: 'cancel' },
        { text: '确定关闭', style: 'destructive', onPress: removeWithAnimation },
      ]);
    }
  };


  if (authLoading || state.loading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.notLoggedIn}>请先登录</Text>
        <Link href="/login">
          <Text style={styles.loginLink}>去登录</Text>
        </Link>
      </View>
    );
  }

  const stageLabel = STAGES.find(s => s.key === state.stage)?.label || '孕晚期';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.topBar}>
          <Text style={styles.greeting} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {state.stage === 'postpartum' ? '新晋奶爸，辛苦了' : '准爸爸，你好'}
          </Text>
          <View style={styles.topBarRight}>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() => setShowUrgentPanel(true)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="紧急关注"
            >
              <Animated.View style={{ transform: [{ rotate: bellRotation }], transformOrigin: '50% 0%' }}>
                <Ionicons
                  name="notifications-outline"
                  size={18}
                  color={hasUrgentNotes ? colors.error : colors.muted}
                  allowFontScaling={false}
                />
              </Animated.View>
              {state.urgentNotes.length > 0 && (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText} maxFontSizeMultiplier={MAX_FONT_SCALE}>{state.urgentNotes.length > 9 ? '9+' : state.urgentNotes.length}</Text>
                </View>
              )}
            </TouchableOpacity>
            <View style={{ flexShrink: 1 }}>
              <BabySwitcher />
            </View>
          </View>
        </View>

        {/* ===== 孕期 / 宝宝大小 并排卡片 ===== */}
        <View style={[styles.topCardsRow, windowW < 360 && styles.topCardsRowStacked]}>
          <View style={styles.topCard}>
            <View style={styles.topCardBody}>
              <View style={styles.topCardIconCol}>
                <Ionicons name="heart-outline" size={36} color={colors.accent} allowFontScaling={false} />
              </View>
              <View style={styles.topCardInfo}>
                <View style={styles.stageRow}>
                  <Text style={styles.stageText} maxFontSizeMultiplier={MAX_FONT_SCALE}>{stageLabel}</Text>
                  {state.babies.length > 0 && (
                    <Text style={styles.weekText} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                      {state.stage === 'postpartum' ? state.birthAgeLabel : `第 ${state.weeksPregnant} 周`}
                    </Text>
                  )}
                </View>
                <Text style={styles.stageMotto} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                  {state.stage === 'preconception' && '调整身心，迎接新生命的到来'}
                  {state.stage === 'first' && '孕早期要格外注意休息和营养均衡'}
                  {state.stage === 'second' && '宝宝正在快速发育，保持愉悦心情'}
                  {state.stage === 'third' && '胜利在望，为宝宝的到来做最后准备'}
                  {state.stage === 'postpartum' && '新的人生阶段开始了，享受每一刻'}
                </Text>
              </View>
            </View>
          </View>
          {bumpEntry && (
            <View style={styles.topCard}>
              <View style={styles.topCardBody}>
                <View style={styles.topCardIconCol}>
                  <Ionicons name={bumpEntry.iconName} size={36} color={colors.accent} allowFontScaling={false} />
                </View>
                <View style={styles.topCardInfo}>
                  <Text style={styles.bumpFruit} maxFontSizeMultiplier={MAX_FONT_SCALE}>像 {bumpEntry.fruit} 一样大</Text>
                  <Text style={styles.bumpWeekSm} maxFontSizeMultiplier={MAX_FONT_SCALE}>第 {state.weeksPregnant} 周</Text>
                  <View style={styles.bumpMeta}>
                    <View style={styles.bumpMetaItem}>
                      <Text style={styles.bumpMetaLabel} maxFontSizeMultiplier={MAX_FONT_SCALE}>身长</Text>
                      <Text style={styles.bumpMetaValue} maxFontSizeMultiplier={MAX_FONT_SCALE}>{bumpEntry.lengthCm} cm</Text>
                    </View>
                    <View style={styles.bumpMetaDivider} />
                    <View style={styles.bumpMetaItem}>
                      <Text style={styles.bumpMetaLabel} maxFontSizeMultiplier={MAX_FONT_SCALE}>体重</Text>
                      <Text style={styles.bumpMetaValue} maxFontSizeMultiplier={MAX_FONT_SCALE}>{bumpEntry.weightG} g</Text>
                    </View>
                  </View>
                  <Text style={styles.bumpDesc} maxFontSizeMultiplier={MAX_FONT_SCALE}>{bumpEntry.description}</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* ===== 每日小贴士 ===== */}
        <View style={styles.tipCard}>
          <View style={styles.tipIconWrap}>
            <Ionicons name="bulb-outline" size={17} color={colors.accent} allowFontScaling={false} />
          </View>
          <View style={styles.tipBody}>
            <Text style={styles.tipLabelText} maxFontSizeMultiplier={MAX_FONT_SCALE}>今日贴士</Text>
            <Text style={styles.tipText} maxFontSizeMultiplier={MAX_FONT_SCALE}>{dailyTip}</Text>
          </View>
        </View>

        {/* ===== 下次产检倒计时 ===== */}
        {state.stage !== 'preconception' && state.stage !== 'postpartum' && nextPrenatal && (
          <TouchableOpacity
            style={styles.checkupCard}
            onPress={() => router.push('/tasks')}
            activeOpacity={0.7}
          >
            <View style={styles.checkupHeader}>
              <Ionicons name="calendar-outline" size={14} color={colors.accent} allowFontScaling={false} />
              <Text style={styles.checkupHeaderTitle} maxFontSizeMultiplier={MAX_FONT_SCALE}>下次产检</Text>
            </View>
            <View style={styles.checkupBody}>
              <View style={styles.checkupRow}>
                <View style={styles.checkupIconWrap}>
                  <Ionicons name="document-text-outline" size={22} color={colors.accent} allowFontScaling={false} />
                </View>
                <View style={styles.checkupInfo}>
                  <Text style={styles.checkupLabel} maxFontSizeMultiplier={MAX_FONT_SCALE}>检查项目</Text>
                  <Text style={styles.checkupName} numberOfLines={2} maxFontSizeMultiplier={MAX_FONT_SCALE}>{nextPrenatal.title}</Text>
                </View>
                <View style={[
                  styles.checkupCountdownWrap,
                  daysUntilNextPrenatal! <= 0 && styles.checkupCountdownUrgent,
                  daysUntilNextPrenatal! <= 3 && daysUntilNextPrenatal! > 0 && styles.checkupCountdownSoon,
                ]}>
                  <Text style={[
                    styles.checkupDaysNum,
                    daysUntilNextPrenatal! <= 0 && styles.checkupDaysUrgent,
                    daysUntilNextPrenatal! <= 3 && daysUntilNextPrenatal! > 0 && styles.checkupDaysSoon,
                  ]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                    {daysUntilNextPrenatal! <= 0 ? '今天' : `${daysUntilNextPrenatal}`}
                  </Text>
                  <Text style={[
                    styles.checkupDaysLabel,
                    daysUntilNextPrenatal! <= 0 && styles.checkupDaysLabelUrgent,
                  ]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                    {daysUntilNextPrenatal! <= 0 ? '检查日' : '天后'}
                  </Text>
                </View>
              </View>
              {nextPrenatal.description ? (
                <Text style={styles.checkupDesc} maxFontSizeMultiplier={MAX_FONT_SCALE}>{nextPrenatal.description}</Text>
              ) : null}
            </View>
            <View style={styles.checkupFooter}>
              <Text style={styles.checkupHint} maxFontSizeMultiplier={MAX_FONT_SCALE}>点击查看全部产检</Text>
              <Ionicons name="chevron-forward" size={12} color={colors.muted} allowFontScaling={false} />
            </View>
          </TouchableOpacity>
        )}

        {/* ===== 物品准备 / 心理支持 入口 ===== */}
        {(visiblePresetItems.length > 0 || supportTips.length > 0) && (
          <View style={[styles.sectionRow, (windowW < 360 || effectiveW < 340) && styles.sectionRowStacked]}>
            {visiblePresetItems.length > 0 && (
              <TouchableOpacity
                style={styles.sectionBtn}
                onPress={openPrepPanel}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`物品准备，未完成 ${unpreparedItemCount} 项，共 ${visiblePresetItems.length} 项`}
              >
                <Ionicons name="bag-handle-outline" size={18} color={colors.accent} allowFontScaling={false} />
                <Text style={styles.sectionBtnTitle} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>物品准备</Text>
                <View style={styles.sectionBtnBadge}>
                  <Text style={styles.sectionBtnBadgeText} maxFontSizeMultiplier={MAX_FONT_SCALE}>{unpreparedItemCount}/{visiblePresetItems.length}</Text>
                </View>
              </TouchableOpacity>
            )}
            {supportTips.length > 0 && (
              <TouchableOpacity
                style={styles.sectionBtn}
                onPress={openSupportPanel}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`心理支持，共 ${supportTips.length} 条`}
              >
                <Ionicons name="heart-outline" size={18} color={colors.info} allowFontScaling={false} />
                <Text style={styles.sectionBtnTitle} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>心理支持</Text>
                <View style={styles.sectionBtnBadge}>
                  <Text style={styles.sectionBtnBadgeText} maxFontSizeMultiplier={MAX_FONT_SCALE}>{supportTips.length}</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* ===== 工具箱九宫格 ===== */}
        <View>
          <ToolGrid
            tools={activeTools}
            currentStage={state.stage}
            onToolPress={(toolId) => router.push(`/tool-detail?toolId=${toolId}`)}
            onAddTool={(toolId) => {
              if (activeTools.some(t => t.toolId === toolId)) return;
              setActiveTools(prev => [...prev, { instanceId: `tool-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, toolId }]);
            }}
            onRemoveTool={(instanceId) => setActiveTools(prev => prev.filter(t => t.instanceId !== instanceId))}
          />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* 新增紧急关注（悬浮按钮） */}
      <TouchableOpacity
        style={styles.urgentFab}
        onPress={() => { setUrgentText(''); setShowUrgentModal(true); }}
        activeOpacity={0.85}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="新增紧急关注"
      >
        <Ionicons name="add" size={28} color="#fff" allowFontScaling={false} />
      </TouchableOpacity>

      {/* 新增紧急关注弹窗 */}
      <Modal visible={showUrgentModal} animationType="fade" transparent>
        <View style={styles.urgentModalOverlay}>
          <Animated.View
            style={[
              styles.urgentModalContent,
              {
                opacity: urgentModalAnim,
                transform: [
                  { translateY: urgentModalAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
                  { scale: urgentModalAnim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
                ],
              },
            ]}
          >
            <Text style={styles.urgentModalTitle} maxFontSizeMultiplier={MAX_FONT_SCALE}>新增紧急关注</Text>
            <TextInput
              style={styles.urgentModalInput}
              placeholder="如：观察明天是否还有红疹"
              placeholderTextColor={colors.muted}
              value={urgentText}
              onChangeText={setUrgentText}
              multiline
              autoFocus
            />
            <View style={styles.urgentModalActions}>
              <TouchableOpacity
                style={styles.urgentModalCancel}
                onPress={() => setShowUrgentModal(false)}
              >
                <Text style={styles.urgentModalCancelText} maxFontSizeMultiplier={MAX_FONT_SCALE}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.urgentModalSave, (!urgentText.trim() || urgentLoading) && styles.urgentModalSaveDisabled]}
                onPress={async () => {
                  if (!urgentText.trim()) return;
                  setUrgentLoading(true);
                  try {
                    await addUrgentNote(urgentText.trim());
                    setUrgentText('');
                    setShowUrgentModal(false);
                  } finally {
                    setUrgentLoading(false);
                  }
                }}
                disabled={!urgentText.trim() || urgentLoading}
              >
                {urgentLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.urgentModalSaveText} maxFontSizeMultiplier={MAX_FONT_SCALE}>保存</Text>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* 紧急关注浮层：卡牌直接堆叠，无外层容器 */}
      <CardOverlay
        visible={showUrgentPanel}
        onClose={() => setShowUrgentPanel(false)}
        panelAnim={urgentDeck.panelAnim}
        modeAnim={urgentDeck.modeAnim}
        flat={urgentDeck.flat}
        wide={urgentDeck.flat}
        swipeHandlers={urgentDeck.swipeHandlers}
        swipeAnim={urgentDeck.swipeAnim}
        flatPanelMaxH={flatPanelMaxH}
        styles={styles}
        modeAnimatedContent={state.urgentNotes.length === 0 ? (
          <View style={styles.urgentEmptyCard}>
            <View style={styles.urgentEmptyIcon}>
              <Ionicons name="notifications-off-outline" size={22} color={colors.muted} />
            </View>
            <Text style={styles.urgentEmptyText}>暂无紧急关注</Text>
            <Text style={styles.urgentEmptyHint}>记录需要特别留意的事，随时点铃铛查看</Text>
          </View>
        ) : (
          <>
            {urgentDeck.flat ? (
              <>
                <View style={styles.flatRowWrap}>
                  <View style={styles.flatRow}>
                    {urgentDeck.pageItems.map(note => (
                      <UrgentDeckCard
                        key={note.id}
                        note={note}
                        depth={0}
                        isFront
                        flat
                        flatWidth={flatCardW}
                        flatHeight={flatCardH}
                        exiting={false}
                        exitAnim={urgentDeck.deckExit}
                        onAdvance={urgentDeck.advance}
                        onDismiss={() => handleDismissUrgentNote(note.id)}
                        colors={colors}
                      />
                    ))}
                  </View>
                </View>
                <FlatPager page={urgentDeck.page} pageCount={urgentDeck.pageCount} onChange={urgentDeck.animateToPage} />
              </>
            ) : (
              <>
                <View style={styles.deckContainer}>
                  {urgentDeck.deckItems.map((note, i) => (
                    <UrgentDeckCard
                      key={note.id}
                      note={note}
                      depth={i}
                      isFront={i === 0}
                      exiting={i === 0 && urgentDeck.deckExiting}
                      exitAnim={urgentDeck.deckExit}
                      onAdvance={urgentDeck.advance}
                      onDismiss={() => handleDismissUrgentNote(note.id)}
                      colors={colors}
                    />
                  ))}
                </View>
                {urgentDeck.deckItems.length > 1 && (
                  <Text style={styles.deckHint}>
                    {(urgentDeck.deckIndex % state.urgentNotes.length) + 1} / {state.urgentNotes.length} · 轻点卡片翻看下一条
                  </Text>
                )}
              </>
            )}
          </>
        )}
        >
          {state.urgentNotes.length > 0 && (
            <DeckToggleButton expanded={urgentDeck.flat} onPress={urgentDeck.toggleMode} />
          )}
          <TouchableOpacity
            style={styles.urgentAddPill}
            onPress={() => {
              setShowUrgentPanel(false);
              setUrgentText('');
              setShowUrgentModal(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={15} color={colors.error} />
            <Text style={styles.urgentAddPillText}>新增关注</Text>
          </TouchableOpacity>
        </CardOverlay>

      {/* 物品准备浮层 */}
      <CardOverlay
        visible={showPrepPanel}
        onClose={() => setShowPrepPanel(false)}
        panelAnim={prepDeck.panelAnim}
        modeAnim={prepDeck.modeAnim}
        flat={prepDeck.flat}
        wide={prepDeck.flat}
        swipeHandlers={prepDeck.swipeHandlers}
        swipeAnim={prepDeck.swipeAnim}
        flatPanelMaxH={flatPanelMaxH}
        styles={styles}
        modeAnimatedContent={prepDeck.flat ? (
          <>
            <View style={styles.flatRowWrap}>
              <View style={styles.flatRow}>
                {prepDeck.pageItems.map(item => {
                  const prep = userPreparations.find(p => p.item_id === item.id);
                  return (
                    <PrepDeckCard
                      key={item.id}
                      item={item}
                      isPrepared={prep?.status === 'prepared'}
                      depth={0}
                      isFront
                      flat
                      flatWidth={flatCardW}
                      flatHeight={flatCardH}
                      canAdvance={false}
                      exiting={false}
                      exitAnim={prepDeck.deckExit}
                      onAdvance={prepDeck.advance}
                      onToggle={() => handleToggleItem(item.id)}
                      onRemove={() => handleRemoveItem(item.id)}
                      colors={colors}
                    />
                  );
                })}
              </View>
            </View>
            <FlatPager page={prepDeck.page} pageCount={prepDeck.pageCount} onChange={prepDeck.animateToPage} />
          </>
        ) : (
          <>
            <View style={styles.deckContainer}>
              {prepDeck.deckItems.map((item, i) => {
                const prep = userPreparations.find(p => p.item_id === item.id);
                return (
                  <PrepDeckCard
                    key={item.id}
                    item={item}
                    isPrepared={prep?.status === 'prepared'}
                    depth={i}
                    isFront={i === 0}
                    canAdvance={visiblePresetItems.length > 1}
                    exiting={i === 0 && prepDeck.deckExiting}
                    exitAnim={prepDeck.deckExit}
                    onAdvance={prepDeck.advance}
                    onToggle={() => handleToggleItem(item.id)}
                    onRemove={() => handleRemoveItem(item.id)}
                    colors={colors}
                  />
                );
              })}
            </View>
            {visiblePresetItems.length > 1 && (
              <Text style={styles.deckHint}>
                {(prepDeck.deckIndex % visiblePresetItems.length) + 1} / {visiblePresetItems.length} · 轻点卡片翻看下一件
              </Text>
            )}
          </>
        )}
        >
          <Text style={styles.deckSubHint}>
            {prepDeck.flat ? '点按卡片切换完成状态' : '左滑标记完成 · 右滑删除'}
          </Text>
          <DeckToggleButton expanded={prepDeck.flat} onPress={prepDeck.toggleMode} />
        </CardOverlay>

      {/* 心理支持浮层 */}
      <CardOverlay
        visible={showSupportPanel}
        onClose={() => setShowSupportPanel(false)}
        panelAnim={supportDeck.panelAnim}
        modeAnim={supportDeck.modeAnim}
        flat={supportDeck.flat}
        wide={supportDeck.flat && !selectedTip}
        scrollable={!!selectedTip}
        swipeHandlers={supportDeck.swipeHandlers}
        swipeAnim={supportDeck.swipeAnim}
        flatPanelMaxH={flatPanelMaxH}
        styles={styles}
        modeAnimatedContent={selectedTip ? (
          <View style={styles.urgentModalContent}>
            {(() => {
              const typeLabel = selectedTip.support_type === 'emotion' ? '情绪' : selectedTip.support_type === 'communication' ? '沟通' : selectedTip.support_type === 'action' ? '行动' : '知识';
              const badgeStyle = selectedTip.support_type === 'emotion' ? styles.supportTypeEmotion
                : selectedTip.support_type === 'communication' ? styles.supportTypeCommunication
                : selectedTip.support_type === 'action' ? styles.supportTypeAction
                : styles.supportTypeKnowledge;
              return (
                <>
                  <View style={styles.supportDetailTitleRow}>
                    <Text style={styles.supportDetailTitle} maxFontSizeMultiplier={MAX_FONT_SCALE}>{selectedTip.title}</Text>
                    <Text style={[styles.supportTypeBadge, badgeStyle]} maxFontSizeMultiplier={MAX_FONT_SCALE}>{typeLabel}</Text>
                  </View>
                  <View style={{ borderLeftWidth: 2, borderLeftColor: colors.accentLight, paddingLeft: spacing.md, marginBottom: spacing.md }}>
                    <Text style={styles.supportContent} maxFontSizeMultiplier={MAX_FONT_SCALE}>{selectedTip.content}</Text>
                  </View>
                  {selectedTip.tips && selectedTip.tips.length > 0 && (
                    <View style={styles.supportTips}>
                      <Text style={{ ...typography.callout, fontWeight: '600', marginBottom: spacing.sm }} maxFontSizeMultiplier={MAX_FONT_SCALE}>具体建议：</Text>
                      {selectedTip.tips.map((t, i) => (
                        <View key={i} style={styles.supportTipRow}>
                          <Text style={styles.supportTipIndex} maxFontSizeMultiplier={MAX_FONT_SCALE}>{String(i + 1).padStart(2, '0')}</Text>
                          <Text style={styles.supportTipText} maxFontSizeMultiplier={MAX_FONT_SCALE}>{t}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <TouchableOpacity style={[styles.urgentModalSave, { marginTop: spacing.md }]} onPress={() => setSelectedTip(null)}>
                    <Text style={styles.urgentModalSaveText} maxFontSizeMultiplier={MAX_FONT_SCALE}>返回</Text>
                  </TouchableOpacity>
                </>
              );
            })()}
          </View>
        ) : (
          <>
            {supportDeck.flat ? (
              <>
                <View style={styles.flatRowWrap}>
                  <View style={styles.flatRow}>
                    {supportDeck.pageItems.map(tip => (
                      <SupportDeckCard
                        key={tip.id}
                        tip={tip}
                        depth={0}
                        isFront
                        flat
                        flatWidth={flatCardW}
                        flatHeight={flatCardH}
                        canAdvance={false}
                        exiting={false}
                        exitAnim={supportDeck.deckExit}
                        onAdvance={supportDeck.advance}
                        onOpenDetail={() => setSelectedTip(tip)}
                        colors={colors}
                      />
                    ))}
                  </View>
                </View>
                <FlatPager page={supportDeck.page} pageCount={supportDeck.pageCount} onChange={supportDeck.animateToPage} />
              </>
            ) : (
              <>
                <View style={styles.deckContainer}>
                  {supportDeck.deckItems.map((tip, i) => (
                    <SupportDeckCard
                      key={tip.id}
                      tip={tip}
                      depth={i}
                      isFront={i === 0}
                      canAdvance={supportTips.length > 1}
                      exiting={i === 0 && supportDeck.deckExiting}
                      exitAnim={supportDeck.deckExit}
                      onAdvance={supportDeck.advance}
                      onOpenDetail={() => setSelectedTip(tip)}
                      colors={colors}
                    />
                  ))}
                </View>
                {supportTips.length > 1 && (
                  <Text style={styles.deckHint}>
                    {(supportDeck.deckIndex % supportTips.length) + 1} / {supportTips.length} · 轻点卡片翻看下一条
                  </Text>
                )}
              </>
            )}
          </>
        )}
        >
          {!selectedTip && (
            <>
              <Text style={styles.deckSubHint}>点击「查看详情」阅读全文</Text>
              <DeckToggleButton expanded={supportDeck.flat} onPress={supportDeck.toggleMode} />
            </>
          )}
        </CardOverlay>
    </View>
  );
}
