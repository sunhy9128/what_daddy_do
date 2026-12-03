import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ChildCheckupRecord } from '../../lib/storage';
import type { WellChildCheckupItem, WellChildVisit } from '../../lib/supabase';
import { spacing, typography } from '../../styles/tokens';
import type { ChildCheckupStyles, ThemeColors } from './ChildCheckup.styles';
import { CATEGORY_LABELS } from './ChildCheckup.utils';

interface ChildCheckupVisitCardProps {
  visit: WellChildVisit;
  record?: ChildCheckupRecord;
  items: WellChildCheckupItem[];
  isExpanded: boolean;
  colors: ThemeColors;
  styles: ChildCheckupStyles;
  onToggle: () => void;
  onStartEdit: () => void;
  onDelete: () => void;
}

export function ChildCheckupVisitCard({
  visit, record, items, isExpanded, colors, styles, onToggle, onStartEdit, onDelete,
}: ChildCheckupVisitCardProps) {
  const isDone = !!record;

  return (
                  <View style={styles.card}>
                    {/* 时间轴左侧 */}
                    <View style={styles.timelineGutter}>
                      <View style={[styles.timelineDot, {
                        borderColor: isDone ? colors.success : colors.accent,
                        backgroundColor: isDone ? colors.success : colors.surface,
                      }]} />
                    </View>

                    {/* 卡片主体 */}
                    <View style={styles.cardBody}>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={onToggle}
                        style={styles.cardHeader}
                      >
                        <View style={styles.cardInfo}>
                          <Text style={styles.cardLabel}>{visit.name}</Text>
                          <Text style={styles.cardAge}>{visit.age_label}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                          <View style={[styles.statusBadge, isDone ? styles.badgeDone : styles.badgePending]}>
                            <Ionicons
                              name={isDone ? 'checkmark-circle' : 'ellipse-outline'}
                              size={12}
                              color={isDone ? colors.success : colors.accent}
                            />
                            <Text style={[styles.statusText, isDone ? styles.statusTextDone : styles.statusTextPending]}>
                              {isDone ? '已完成' : '待检查'}
                            </Text>
                          </View>
                          <Ionicons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={14}
                            color={colors.muted}
                          />
                        </View>
                      </TouchableOpacity>

                      {isExpanded && (<>
                      {visit.is_key_visit && !isDone && (
                        <View style={styles.keyTag}>
                          <Text style={styles.keyTagText}>关键节点 · 含血检/筛查</Text>
                        </View>
                      )}

                      {isDone && record && (
                        <View style={styles.metricsRow}>
                          {record.weight && (
                            <View style={styles.metricItem}>
                              <Text style={styles.metricLabel}>体重</Text>
                              <Text style={styles.metricValue}>{record.weight} kg</Text>
                            </View>
                          )}
                          {record.height && (
                            <View style={styles.metricItem}>
                              <Text style={styles.metricLabel}>身长</Text>
                              <Text style={styles.metricValue}>{record.height} cm</Text>
                            </View>
                          )}
                          {record.headCircumference && (
                            <View style={styles.metricItem}>
                              <Text style={styles.metricLabel}>头围</Text>
                              <Text style={styles.metricValue}>{record.headCircumference} cm</Text>
                            </View>
                          )}
                          {record.hemoglobin && (
                            <View style={styles.metricItem}>
                              <Text style={styles.metricLabel}>血红蛋白</Text>
                              <Text style={styles.metricValue}>{record.hemoglobin} g/L</Text>
                            </View>
                          )}
                        </View>
                      )}

                      {/* 展开检查项清单 */}
                      {items.length > 0 && (
                        <View style={styles.checklist}>
                          <Text style={styles.checklistTitle}>
                            标准检查项目（{items.length} 项）
                          </Text>
                          {items.map(item => (
                            <View key={item.id} style={styles.checklistItem}>
                              <View style={styles.checklistDot} />
                              <View style={{ flex: 1 }}>
                                <Text style={styles.checklistName}>{item.name}</Text>
                                {item.description && (
                                  <Text style={styles.checklistNote}>{item.description}</Text>
                                )}
                                <Text style={styles.checklistCategory}>
                                  {CATEGORY_LABELS[item.category] || item.category}
                                </Text>
                              </View>
                            </View>
                          ))}
                        </View>
                      )}

                      {isDone && record && (record.milestones || record.notes) && (
                        <Text style={{
                          ...typography.footnote, color: colors.fgSecondary,
                          marginTop: spacing.sm, lineHeight: 18,
                          paddingTop: spacing.sm,
                          borderTopWidth: StyleSheet.hairlineWidth,
                          borderTopColor: colors.divider,
                        }}>
                          {record.milestones ? `发育: ${record.milestones}` : ''}
                          {record.notes ? `\n备注: ${record.notes}` : ''}
                        </Text>
                      )}

                      <View style={styles.actionRow}>
                        <TouchableOpacity
                          style={styles.actionBtn}
                          onPress={onStartEdit}
                          activeOpacity={0.7}
                        >
                          <Ionicons name={isDone ? 'create-outline' : 'add'} size={13} color={colors.accent} />
                          <Text style={styles.actionBtnText}>{isDone ? '编辑' : '记录'}</Text>
                        </TouchableOpacity>
                        {isDone && (
                          <TouchableOpacity
                            style={styles.deleteBtn}
                            onPress={onDelete}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="trash-outline" size={13} color={colors.error} />
                            <Text style={styles.deleteBtnText}>删除</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                      </>)}
                    </View>
                  </View>

  );
}
