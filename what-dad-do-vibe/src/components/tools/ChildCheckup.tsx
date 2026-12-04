import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { spacing } from '../../styles/tokens';
import { loadChildCheckupRecords, saveChildCheckupRecords, ChildCheckupRecord } from '../../lib/storage';
import { getWellChildVisits, getAllCheckupItems } from '../../lib/api';
import { WellChildVisit, WellChildCheckupItem } from '../../lib/supabase';
import { LoadingDot } from './ToolBase';

import { createChildCheckupStyles } from './ChildCheckup.styles';
import { ChildCheckupEditModal } from './ChildCheckupEditModal';
import { ChildCheckupVisitCard } from './ChildCheckupVisitCard';
import { generateId, getTodayStr } from './ChildCheckup.utils';

// ─── 组件 ───
export function ChildCheckupTool({ userId, expanded }: { userId: string; babyGender?: string; expanded?: boolean }) {
  const colors = useColors();
  const { state } = useApp();

  // DB 参考数据
  const [visits, setVisits] = useState<WellChildVisit[]>([]);
  const [checkupItems, setCheckupItems] = useState<WellChildCheckupItem[]>([]);
  const [dbLoading, setDbLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // 用户记录（AsyncStorage 本地）
  const [records, setRecords] = useState<ChildCheckupRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(true);

  // UI 状态
  const [editingVisitId, setEditingVisitId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Partial<ChildCheckupRecord>>({});
  const [showCompleted, setShowCompleted] = useState(true);
  // 每个节点展开/折叠状态（默认仅第一个未进行的展开）
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());

  // ─── 加载 DB 参考数据 ───
  useEffect(() => {
    (async () => {
      try {
        const [v, items] = await Promise.all([
          getWellChildVisits(),
          getAllCheckupItems(),
        ]);
        setVisits(v);
        setCheckupItems(items);
      } catch (e) {
        console.error('加载儿保参考数据失败:', e);
        setDbError('网络异常，无法加载儿保检查项目');
      } finally {
        setDbLoading(false);
      }
    })();
  }, []);

  // ─── 加载用户记录 ───
  useEffect(() => {
    if (!userId) { setRecordsLoading(false); return; }
    (async () => {
      try {
        const data = await loadChildCheckupRecords(userId, state.currentBabyId!);
        setRecords(data);
      } catch (e) {
        console.error('loadChildCheckupRecords error:', e);
      } finally {
        setRecordsLoading(false);
      }
    })();
  }, [userId, state.currentBabyId]);

  const getRecord = useCallback((visitId: number) =>
    records.find(r => r.visitId === visitId),
    [records]
  );

  // ─── 数据就绪后，自动展开第一个未进行的节点 ───
  useEffect(() => {
    if (visits.length === 0 || dbLoading) return;
    const firstPending = visits.find(v => !getRecord(v.id));
    if (firstPending && !expandedCards.has(firstPending.id)) {
      setExpandedCards(new Set([firstPending.id]));
    }
  }, [visits, records, dbLoading, expandedCards, getRecord]);

  const persist = useCallback((data: ChildCheckupRecord[]) => {
    setRecords(data);
    saveChildCheckupRecords(userId, state.currentBabyId!, data);
  }, [userId, state.currentBabyId]);

  const getItemsForVisit = useCallback((visitId: number) =>
    checkupItems.filter(i => i.visit_id === visitId),
    [checkupItems]
  );

  // ─── 表单操作 ───
  const handleStartEdit = (visitId: number) => {
    const existing = getRecord(visitId);
    setEditingVisitId(visitId);
    setFormData(existing ? { ...existing } : {
      date: getTodayStr(),
      weight: undefined,
      height: undefined,
      headCircumference: undefined,
      hemoglobin: undefined,
      visionLeft: undefined,
      visionRight: undefined,
      milestones: '',
      notes: '',
    });
  };

  const handleSave = () => {
    if (editingVisitId === null || !formData.date) return;
    const existing = records.find(r => r.visitId === editingVisitId);
    let newRecords: ChildCheckupRecord[];
    if (existing) {
      newRecords = records.map(r =>
        r.visitId === editingVisitId
          ? { ...r, ...formData, id: r.id, visitId: editingVisitId, createdAt: new Date().toISOString() }
          : r
      );
    } else {
      const record: ChildCheckupRecord = {
        id: generateId(),
        visitId: editingVisitId,
        date: formData.date || getTodayStr(),
        weight: formData.weight,
        height: formData.height,
        headCircumference: formData.headCircumference,
        hemoglobin: formData.hemoglobin,
        visionLeft: formData.visionLeft,
        visionRight: formData.visionRight,
        milestones: formData.milestones || '',
        notes: formData.notes || '',
        createdAt: new Date().toISOString(),
      };
      newRecords = [...records, record];
    }
    persist(newRecords);
    setEditingVisitId(null);
    setFormData({});
  };

  const handleDelete = (visitId: number) => {
    persist(records.filter(r => r.visitId !== visitId));
  };

  const toggleCard = (visitId: number) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(visitId)) next.delete(visitId);
      else next.add(visitId);
      return next;
    });
  };

  // ─── 派生数据 ───
  const completedCount = records.length;
  const totalCount = visits.length;
  const displayVisits = showCompleted
    ? visits
    : visits.filter(v => !getRecord(v.id));

  const styles = useMemo(() => createChildCheckupStyles(colors, expanded), [colors, expanded]);


  // ─── 加载中 ───
  if (dbLoading || recordsLoading) {
    return (
      <View style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
        <LoadingDot />
      </View>
    );
  }

  // ─── 网络错误（参考数据加载失败） ───
  if (dbError || visits.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="cloud-offline-outline" size={36} color={colors.muted} />
        <Text style={styles.errorText}>{dbError || '暂无儿保数据'}</Text>
      </View>
    );
  }

  // ─── VisitCard 子组件 ───
  const editingVisit = editingVisitId ? visits.find(v => v.id === editingVisitId) : null;

  return (
    <View style={styles.container}>
      {/* 进度概览 */}
      <View style={styles.overview}>
        <View style={styles.progressCircle}>
          <View style={styles.progressCircleInner}>
            <Text style={styles.progressNumber}>{completedCount}</Text>
          </View>
        </View>
        <View style={styles.overviewInfo}>
          <Text style={styles.overviewTitle}>儿保记录</Text>
          <Text style={styles.overviewDesc}>
            已完成 {completedCount}/{totalCount} 次 · 共 {totalCount} 次标准访视
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, !showCompleted && styles.filterBtnActive]}
          onPress={() => setShowCompleted(!showCompleted)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={showCompleted ? 'eye-outline' : 'eye-off-outline'}
            size={14}
            color={showCompleted ? colors.muted : colors.accent}
          />
          <Text style={[styles.filterText, !showCompleted && styles.filterTextActive]}>
            {showCompleted ? '全部' : '待检'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 时间轴列表 */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        <View style={styles.timelineWrapper}>
          {displayVisits.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="checkmark-done-circle-outline" size={40} color={colors.success} />
              <Text style={styles.emptyText}>所有儿保都已记录 <Ionicons name="checkmark-circle" size={14} color={colors.success} /></Text>
              <TouchableOpacity
                style={styles.filterBtn}
                onPress={() => setShowCompleted(true)}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterText, { color: colors.accent }]}>查看全部</Text>
              </TouchableOpacity>
            </View>
          ) : (
            displayVisits.map(visit => {
              const record = getRecord(visit.id);
              const items = getItemsForVisit(visit.id);

              return (
                <React.Fragment key={visit.id}>
                  <ChildCheckupVisitCard
                    visit={visit}
                    record={record}
                    items={items}
                    isExpanded={expandedCards.has(visit.id)}
                    colors={colors}
                    styles={styles}
                    onToggle={() => toggleCard(visit.id)}
                    onStartEdit={() => handleStartEdit(visit.id)}
                    onDelete={() => handleDelete(visit.id)}
                  />
                </React.Fragment>
              );
            })
          )}
        </View>

        {expanded && (
          <View style={styles.keyNote}>
            <Ionicons name="information-circle-outline" size={16} color={colors.accent} style={{ marginTop: 1 }} />
            <Text style={styles.keyNoteText}>
              数据来源：国家卫健委《0-6岁儿童健康管理服务规范》+ 小红书儿保高频帖子共识交叉验证。共 {totalCount} 次标准访视，6月龄、1岁、3岁、6岁为关键节点（含血常规和专项筛查）。
            </Text>
          </View>
        )}

        {!expanded && completedCount > 0 && completedCount < totalCount && (
          <View style={styles.expandHint}>
            <Ionicons name="chevron-down" size={12} color={colors.muted} />
            <Text style={styles.expandHintText}>滚动查看更多</Text>
          </View>
        )}
      </ScrollView>

      {/* ─── 记录/编辑 Modal ─── */}
      <ChildCheckupEditModal
        visible={editingVisitId !== null}
        visitName={editingVisit?.name || ''}
        formData={formData}
        setFormData={setFormData}
        colors={colors}
        styles={styles}
        onSave={handleSave}
        onCancel={() => { setEditingVisitId(null); setFormData({}); }}
      />
    </View>
  );
}

export default ChildCheckupTool;
