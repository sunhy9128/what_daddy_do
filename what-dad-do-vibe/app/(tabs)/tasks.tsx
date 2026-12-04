import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, Task } from '../../src/context/AppContext';
import { useAuth } from '../../src/context/AuthContext';
import { PregnancyStage, STAGE_LABELS } from '../../src/lib/stages';

import { Card, ProgressBar } from '../../src/components/atoms';
import { TaskCard, StageTabs } from '../../src/components/molecules';
import { CollapsibleGroup } from '../../src/components/organisms';
// 物品准备/心理支持已迁移到首页（index.tsx）
import { useColors } from '../../src/context/ThemeContext';
import { spacing, MAX_FONT_SCALE } from '../../src/styles/tokens';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { TaskCalendar } from '../../src/components/tools/TaskCalendar';
import { createTasksStyles } from '../../src/components/tasks/tasks.styles';
import { AddTaskModal, type TaskTypeOption, type TaskTypeValue } from '../../src/components/tasks/AddTaskModal';
import { TaskInfoModal } from '../../src/components/tasks/TaskInfoModal';

// 孕期阶段顺序（用于判断是否为已过阶段）
const STAGE_ORDER: PregnancyStage[] = ['preconception', 'first', 'second', 'third', 'postpartum'];

// 阶段标签列表（供 StageTabs 使用）
const STAGE_LABEL_LIST: string[] = Object.values(STAGE_LABELS);

// 阶段映射
const STAGE_MAP: Record<string, PregnancyStage> = {
  '备孕': 'preconception',
  '孕早期': 'first',
  '孕中期': 'second',
  '孕晚期': 'third',
  '产后': 'postpartum',
};

// 物品准备/心理支持已迁移到首页（index.tsx）

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const { state, toggleTask, addTask, removeTask, updateTask } = useApp();
  const { user } = useAuth();
  const [selectedStage, setSelectedStage] = useState(STAGE_LABELS[state.stage] || '孕晚期');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskType, setNewTaskType] = useState<TaskTypeValue>('daily');
  const [newTaskDate, setNewTaskDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editType, setEditType] = useState<TaskTypeValue>('daily');
  const [editDate, setEditDate] = useState('');
  const [savingTask, setSavingTask] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const taskBusy = useRef(false);
  const colors = useColors();

  const styles = useMemo(() => createTasksStyles(colors), [colors]);

  // 根据任务标题自动分类（产后阶段不返回 prenatal）
  const detectTaskType = (title: string): 'prenatal' | 'daily' | 'checkin' => {
    const prenatalKeywords = ['产检', '检查', '筛查', 'B超', '胎心', '唐筛', '糖耐', '四维', 'NT', '彩超', '大排畸', '小排畸', '血常规', '尿常规'];
    const checkinKeywords = ['打卡'];
    const dailyKeywords = ['每天', '每日', '运动', '散步', '喝水', '体重', '血压', '血糖', '测', '量', '记录'];
    if (currentStageKey !== 'postpartum') {
      for (const kw of prenatalKeywords) { if (title.includes(kw)) return 'prenatal'; }
    }
    for (const kw of checkinKeywords) { if (title.includes(kw)) return 'checkin'; }
    for (const kw of dailyKeywords) { if (title.includes(kw)) return 'daily'; }
    return 'daily';
  };

  const safeAlert = useCallback((title: string, msg?: string) => {
    if (Platform.OS === 'web') { window.alert(msg || title); }
    else { Alert.alert(title, msg || ''); }
  }, []);

  const TASK_TYPE_OPTIONS: readonly TaskTypeOption[] = [
    { value: 'checkin', label: '每日打卡', color: colors.accent },
    { value: 'prenatal', label: '产检任务', color: colors.accent },
    { value: 'daily', label: '日常任务', color: colors.accent },
  ] as const;

  // 当自动计算的孕期变化时，同步切换
  useEffect(() => {
    const label = STAGE_LABELS[state.stage];
    if (label) {
      setSelectedStage(label);
    }
  }, [state.stage]);

  const currentStageKey = STAGE_MAP[selectedStage] || 'third';

  // 判断任务是否为已过阶段（当前阶段之前）
  const currentStageIndex = STAGE_ORDER.indexOf(state.stage);
  const isPastStage = currentStageIndex > 0 && STAGE_ORDER.indexOf(currentStageKey as PregnancyStage) < currentStageIndex;
  const isPastStageTask = (taskStage: string) => {
    const taskIndex = STAGE_ORDER.indexOf(taskStage as PregnancyStage);
    return taskIndex >= 0 && taskIndex < currentStageIndex;
  };

  // 当前阶段的所有任务
  const filteredTasks = state.tasks.filter(t => t.stage === currentStageKey);

  // 进度只统计当前阶段的一次性任务（排除日常/打卡等重复任务）
  const oneTimeTasks = filteredTasks.filter(t => t.type !== 'daily' && t.type !== 'checkin' && t.taskSubtype !== 'recurring');
  const totalTasks = oneTimeTasks.length;
  const completedTasks = oneTimeTasks.filter(t => t.isCompleted).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // 当前阶段的产检任务（一次性任务）
  const prenatalTasks = filteredTasks.filter(t => t.type === 'prenatal');

  // 当前阶段的日常任务（重复任务）
  const dailyTasks = filteredTasks.filter(t => t.type === 'daily');

  // 自定义任务分组已合并到日常/产检/打卡中

  // 当前阶段的日打卡任务
  const checkinTasks = filteredTasks.filter(t => t.type === 'checkin');

  // 各列表是否可见（无待办时隐藏）
  const showPrenatal = currentStageKey !== 'postpartum' && prenatalTasks.length > 0;
  const showCheckin = checkinTasks.length > 0;
  const showDaily = dailyTasks.length > 0;
  // 排在前面的有实际内容的列表默认展开
  const firstVisible =
    (showPrenatal && 'prenatal') ||
    (showCheckin && 'checkin') ||
    (showDaily && 'daily') ||
    null;

  // 获取该任务所在阶段之前的所有产检中最晚的日期（作为最小允许日期）
  const getMinPrenatalDate = useCallback((stage: string, excludeTaskId?: string) => {
    const currentIdx = STAGE_ORDER.indexOf(stage as PregnancyStage);
    if (currentIdx <= 0) return '';
    const earlier = state.tasks
      .filter(t => t.type === 'prenatal' && t.dueDate && t.id !== excludeTaskId)
      .filter(t => STAGE_ORDER.indexOf(t.stage as PregnancyStage) < currentIdx)
      .map(t => t.dueDate!);
    if (earlier.length === 0) return '';
    return earlier.reduce((max, d) => d > max ? d : max, earlier[0]);
  }, [state.tasks]);

  const handleAddCustom = async () => {
    if (!newTaskTitle.trim()) {
      safeAlert('错误', '请输入任务标题');
      return;
    }
    setSavingTask(true);
    const detectedType = detectTaskType(newTaskTitle.trim());
    // 构建日期
    let dueDate: string | undefined;
    if (newTaskDate) {
      dueDate = newTaskDate;
    }
    try {
      await addTask({
        title: newTaskTitle.trim(),
        stage: currentStageKey,
        type: detectedType,
        description: newTaskDesc.trim() || undefined,
        ...(dueDate ? { dueDate } : {}),
      });
      setNewTaskTitle('');
      setNewTaskDesc('');
      setNewTaskDate(new Date().toISOString().split('T')[0]);
      setShowAddModal(false);
      const typeLabelMap: Record<string, string> = { prenatal: '产检', daily: '日常', checkin: '打卡' };
      safeAlert('成功', `任务已添加（${typeLabelMap[detectedType] || '日常'}）`);
    } catch (error) {
      safeAlert('错误', error instanceof Error ? error.message : '操作失败');
    } finally {
      setSavingTask(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!taskId || taskBusy.current) return;
    taskBusy.current = true;
    try {
      await removeTask(taskId);
      setIsEditMode(false);
      setShowInfoModal(false);
    } catch (error) {
      safeAlert('错误', error instanceof Error ? error.message : '操作失败');
    } finally {
      taskBusy.current = false;
    }
  };

  const handleInfoPress = (task: Task) => {
    setSelectedTask(task);
    setIsEditMode(false);
    setShowInfoModal(true);
  };

  const handleNavigateToHospital = useCallback(() => {
    const currentBaby = state.babies.find(b => b.id === state.currentBabyId);
    const hName = currentBaby?.hospitalName;
    const hLoc = currentBaby?.hospitalLocation;
    let hAddr = '';
    let hLat: number | undefined;
    let hLng: number | undefined;
    if (hLoc) {
      hAddr = hLoc.address || '';
      hLat = hLoc.lat;
      hLng = hLoc.lng;
    }
    if (!hName && !hAddr) return;

    const encoded = encodeURIComponent(hAddr);
    const url = hLat != null && hLng != null
      ? (Platform.OS === 'ios'
        ? `https://maps.apple.com/?ll=${hLat},${hLng}&q=${encoded}`
        : `https://maps.google.com/?q=${hLat},${hLng}`)
      : (Platform.OS === 'ios'
        ? `https://maps.apple.com/?q=${encoded}`
        : `https://maps.google.com/?q=${encoded}`);
    Linking.openURL(url);
  }, [state.babies, state.currentBabyId]);

  const handleEditTask = () => {
    if (selectedTask) {
      setEditTitle(selectedTask.title);
      setEditDesc(selectedTask.description || '');
      setEditType(selectedTask.type as TaskTypeValue);
      setEditDate(selectedTask.dueDate || new Date().toISOString().split('T')[0]);
      setIsEditMode(true);
    }
  };

  const handleSaveEdit = async () => {
    if (taskBusy.current) return;
    if (!editTitle.trim()) {
      safeAlert('错误', '请输入任务标题');
      return;
    }
    if (!selectedTask) return;
    // 产检任务日期校验：不能早于前面阶段的最晚产检日期
    if (selectedTask.type === 'prenatal' && editDate) {
      const minDate = getMinPrenatalDate(selectedTask.stage, selectedTask.id);
      if (minDate && editDate < minDate) {
        safeAlert('日期无效', `该产检的预约日期不能早于 ${minDate}（前面阶段的产检日期）`);
        return;
      }
    }
    taskBusy.current = true;
    try {
      const editUpdates: { title: string; type: 'checkin' | 'prenatal' | 'daily'; description?: string; dueDate?: string } = {
        title: editTitle.trim(),
        type: editType,
        description: editDesc.trim() || undefined,
      };
      if (editDate) {
        editUpdates.dueDate = editDate;
      }
      await updateTask(selectedTask.id, editUpdates);
      setIsEditMode(false);
      setShowInfoModal(false);
    } catch (error) {
      safeAlert('错误', error instanceof Error ? error.message : '操作失败');
    } finally {
      taskBusy.current = false;
    }
  };

  const TASK_TYPE_LABELS: Record<string, string> = {
    prenatal: '产检任务',
    daily: '日常任务',
    // custom 已合并到日常/产检/打卡中
    checkin: '每日打卡',
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View style={styles.titleIcon}>
              <Ionicons name="checkbox-outline" size={24} color={colors.accent} allowFontScaling={false} />
            </View>
            <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>待办清单</Text>
          </View>
          <Text style={styles.subtitle} maxFontSizeMultiplier={MAX_FONT_SCALE}>当前阶段：{selectedStage}</Text>
          {/* 视图切换 */}
          <View style={styles.viewToggle}>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'list' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('list')}
            >
              <Ionicons name="list-outline" size={14} color={viewMode === 'list' ? colors.accent : colors.muted} allowFontScaling={false} />
              <Text style={viewMode === 'list' ? styles.viewToggleTxtActive : styles.viewToggleTxt} maxFontSizeMultiplier={MAX_FONT_SCALE}>列表</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'calendar' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('calendar')}
            >
              <Ionicons name="calendar-outline" size={14} color={viewMode === 'calendar' ? colors.accent : colors.muted} allowFontScaling={false} />
              <Text style={viewMode === 'calendar' ? styles.viewToggleTxtActive : styles.viewToggleTxt} maxFontSizeMultiplier={MAX_FONT_SCALE}>日历</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 日历视图 */}
        {viewMode === 'calendar' && (
          <View style={{ paddingHorizontal: spacing.lg }}>
            <TaskCalendar userId={user?.id || ''} expanded />
          </View>
        )}

        {/* Stage Tabs */}
        {viewMode === 'list' && (
        <>
        <StageTabs
          stages={STAGE_LABEL_LIST}
          activeStage={selectedStage}
          onStageChange={setSelectedStage}
        />

        {/* Progress */}
        <Card style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle} maxFontSizeMultiplier={MAX_FONT_SCALE}>{selectedStage}完成进度</Text>
            <Text style={styles.progressValue} maxFontSizeMultiplier={MAX_FONT_SCALE}>{completedTasks}/{totalTasks}</Text>
          </View>
          <ProgressBar value={progress} />
        </Card>

        {/* 产检任务 — 产后阶段不显示；无待办时隐藏 */}
        {currentStageKey !== 'postpartum' && prenatalTasks.length > 0 && (
          <CollapsibleGroup
            title="产检任务"
            count={prenatalTasks.length}
            defaultExpanded={firstVisible === 'prenatal'}
            headerAction={
              <TouchableOpacity
                style={styles.headerNavButton}
                onPress={handleNavigateToHospital}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="导航到产检医院"
              >
                <Ionicons name="navigate-outline" size={16} color={colors.accent} allowFontScaling={false} />
              </TouchableOpacity>
            }
          >
            <ScrollView style={styles.taskScroll} nestedScrollEnabled showsVerticalScrollIndicator={false}>
              {prenatalTasks.map(task => (
                <TaskCard key={task.id} title={task.title} description={task.description} type={task.type} dueDate={task.dueDate} isCompleted={task.isCompleted} dailyCount={0} onToggle={isPastStageTask(task.stage) ? undefined : () => toggleTask(task.id)} onInfo={() => handleInfoPress(task)} onDelete={isPastStageTask(task.stage) ? undefined : () => handleDeleteTask(task.id)} readOnly={isPastStageTask(task.stage)} />
              ))}
            </ScrollView>
          </CollapsibleGroup>
        )}

        {/* 每日打卡 — 无待办时隐藏 */}
        {checkinTasks.length > 0 && (
          <CollapsibleGroup title="每日打卡" count={checkinTasks.length} defaultExpanded={firstVisible === 'checkin'}>
            <ScrollView style={styles.taskScroll} nestedScrollEnabled showsVerticalScrollIndicator={false}>
              {checkinTasks.map(task => (
                <TaskCard key={task.id} title={task.title} description={task.description} type={task.type} dueDate={task.dueDate} isCompleted={task.isCompleted} dailyCount={task.dailyCount} streakCount={task.streakCount} onToggle={isPastStageTask(task.stage) ? undefined : () => toggleTask(task.id)} onInfo={() => handleInfoPress(task)} onDelete={isPastStageTask(task.stage) ? undefined : () => handleDeleteTask(task.id)} readOnly={isPastStageTask(task.stage)} />
              ))}
            </ScrollView>
          </CollapsibleGroup>
        )}

        {/* 日常任务 — 无待办时隐藏 */}
        {dailyTasks.length > 0 && (
          <CollapsibleGroup title="日常任务" count={dailyTasks.length} defaultExpanded={firstVisible === 'daily'}>
            <ScrollView style={styles.taskScroll} nestedScrollEnabled showsVerticalScrollIndicator={false}>
              {dailyTasks.map(task => (
                <TaskCard key={task.id} title={task.title} description={task.description} type={task.type} dueDate={task.dueDate} isCompleted={false} dailyCount={task.dailyCount} onToggle={isPastStageTask(task.stage) ? undefined : () => toggleTask(task.id)} onInfo={() => handleInfoPress(task)} onDelete={isPastStageTask(task.stage) ? undefined : () => handleDeleteTask(task.id)} readOnly={isPastStageTask(task.stage)} />
              ))}
            </ScrollView>
          </CollapsibleGroup>
        )}
        </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB — 添加任务（过去阶段隐藏） */}
      {!isPastStage && (
        <TouchableOpacity style={styles.fab} onPress={() => setShowAddModal(true)} activeOpacity={0.8}>
          <Ionicons name="add" size={28} color="#fff" allowFontScaling={false} />
        </TouchableOpacity>
      )}

      {/* 添加任务弹窗 */}
      <AddTaskModal
        visible={showAddModal}
        styles={styles}
        typeOptions={TASK_TYPE_OPTIONS}
        title={newTaskTitle}
        description={newTaskDesc}
        taskType={newTaskType}
        date={newTaskDate}
        minDate={getMinPrenatalDate(currentStageKey)}
        isPostpartum={currentStageKey === 'postpartum'}
        closeIconColor={colors.fgSecondary}
        placeholderColor={colors.muted}
        saving={savingTask}
        onClose={() => setShowAddModal(false)}
        onTitleChange={setNewTaskTitle}
        onDescriptionChange={setNewTaskDesc}
        onTypeChange={setNewTaskType}
        onDateChange={setNewTaskDate}
        onSave={handleAddCustom}
      />

      {/* 任务详情 / 编辑弹窗 */}
      <TaskInfoModal
        visible={showInfoModal}
        styles={styles}
        isEditMode={isEditMode}
        task={selectedTask}
        typeOptions={TASK_TYPE_OPTIONS}
        typeLabels={TASK_TYPE_LABELS}
        editTitle={editTitle}
        editDescription={editDesc}
        editType={editType}
        editDate={editDate}
        editMinDate={selectedTask ? getMinPrenatalDate(selectedTask.stage, selectedTask.id) : ''}
        isPostpartum={currentStageKey === 'postpartum'}
        closeIconColor={colors.fgSecondary}
        placeholderColor={colors.muted}
        fgSecondaryColor={colors.fgSecondary}
        mutedColor={colors.muted}
        successColor={colors.success}
        surfaceSecondaryColor={colors.surfaceSecondary}
        isPastStage={isPastStageTask}
        hospitalName={currentStageKey === 'postpartum' || selectedTask?.type !== 'prenatal' ? undefined : (state.babies.find(b => b.id === state.currentBabyId)?.hospitalName || undefined)}
        hospitalAddress={currentStageKey === 'postpartum' || selectedTask?.type !== 'prenatal' ? undefined : (state.babies.find(b => b.id === state.currentBabyId)?.hospitalLocation?.address || '')}
        onClose={() => { setShowInfoModal(false); setIsEditMode(false); }}
        onEditTitleChange={setEditTitle}
        onEditDescriptionChange={setEditDesc}
        onEditTypeChange={setEditType}
        onEditDateChange={setEditDate}
        onSaveEdit={handleSaveEdit}
        onStartEdit={handleEditTask}
        onDelete={handleDeleteTask}
      />
    </View>
  );
}
