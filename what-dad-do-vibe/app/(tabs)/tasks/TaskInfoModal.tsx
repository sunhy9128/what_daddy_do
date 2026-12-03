/**
 * 任务详情 / 编辑弹窗（从 tasks.tsx 拆出，P1-2）
 *
 * 只负责展示与输入收集，保存/删除/切换编辑态由页面通过回调处理，文案与视觉保持不变。
 */
import { Modal, View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Tag } from '../../../src/components/atoms';
import { DatePicker } from '../../../src/components/DatePicker';
import { Task } from '../../../src/context/AppContext';
import { spacing } from '../../../src/styles/tokens';
import type { TasksStyles } from '../tasks.styles';
import type { TaskTypeOption, TaskTypeValue } from './AddTaskModal';

interface TaskInfoModalProps {
  visible: boolean;
  styles: TasksStyles;
  isEditMode: boolean;
  task: Task | null;
  typeOptions: readonly TaskTypeOption[];
  typeLabels: Record<string, string>;
  editTitle: string;
  editDescription: string;
  editType: TaskTypeValue;
  editDate: string;
  editMinDate: string;
  isPostpartum: boolean;
  closeIconColor: string;
  placeholderColor: string;
  fgSecondaryColor: string;
  mutedColor: string;
  successColor: string;
  surfaceSecondaryColor: string;
  isPastStage: (stage: string) => boolean;
  // 产检医院信息（由页面按当前宝宝传入）
  hospitalName?: string;
  hospitalAddress?: string;
  onClose: () => void;
  onEditTitleChange: (value: string) => void;
  onEditDescriptionChange: (value: string) => void;
  onEditTypeChange: (value: TaskTypeValue) => void;
  onEditDateChange: (value: string) => void;
  onSaveEdit: () => void;
  onStartEdit: () => void;
  onDelete: (id: string) => void;
}

export function TaskInfoModal({
  visible,
  styles,
  isEditMode,
  task,
  typeOptions,
  typeLabels,
  editTitle,
  editDescription,
  editType,
  editDate,
  editMinDate,
  isPostpartum,
  closeIconColor,
  placeholderColor,
  fgSecondaryColor,
  mutedColor,
  successColor,
  surfaceSecondaryColor,
  isPastStage,
  hospitalName,
  hospitalAddress,
  onClose,
  onEditTitleChange,
  onEditDescriptionChange,
  onEditTypeChange,
  onEditDateChange,
  onSaveEdit,
  onStartEdit,
  onDelete,
}: TaskInfoModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{isEditMode ? '编辑任务' : '任务详情'}</Text>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={18} color={closeIconColor} />
            </TouchableOpacity>
          </View>

          {task && (
            <View>
              {isEditMode ? (
                <>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="任务标题"
                    placeholderTextColor={placeholderColor}
                    value={editTitle}
                    onChangeText={onEditTitleChange}
                  />
                  <View style={styles.typeSelector}>
                    {typeOptions
                      .filter(opt => !(isPostpartum && opt.value === 'prenatal'))
                      .map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.typeOption,
                          editType === option.value && styles.typeOptionActive,
                        ]}
                        onPress={() => onEditTypeChange(option.value)}
                      >
                        <Text
                          style={[
                            styles.typeOptionText,
                            editType === option.value && styles.typeOptionTextActive,
                          ]}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* 预约日期 */}
                  <Text style={styles.modalLabel}>预约日期</Text>
                  <DatePicker
                    value={editDate}
                    onChange={onEditDateChange}
                    minDate={editMinDate}
                    label="预约日期"
                  />

                  {/* 温馨提示 */}
                  {editType === 'prenatal' && (
                    <>
                      <Text style={[styles.modalLabel, { marginTop: spacing.md }]}>温馨提示</Text>
                      <TextInput
                        style={[styles.modalInput, { minHeight: 60, textAlignVertical: 'top' }]}
                        placeholder="填写注意事项，如：需空腹、携带身份证/医保卡……"
                        placeholderTextColor={placeholderColor}
                        value={editDescription}
                        onChangeText={onEditDescriptionChange}
                        multiline
                      />
                    </>
                  )}

                  <Button title="保存" variant="primary" onPress={onSaveEdit} />
                </>
              ) : (
                <>
                  <ScrollView style={{ maxHeight: 400 }} showsVerticalScrollIndicator={false}>
                    {/* 任务标题 + 完成状态 */}
                    <View style={styles.detailHeader}>
                      <Text style={styles.detailTitle}>{task.title}</Text>
                      {(!(task.type === 'daily') || task.isCompleted) && (
                        <View style={[styles.detailStatusBadge, { backgroundColor: task.isCompleted ? successColor + '20' : surfaceSecondaryColor }]}>
                          <Text style={[styles.detailStatusText, { color: task.isCompleted ? successColor : mutedColor }]}>
                            {task.isCompleted ? '✓ 已完成' : '待完成'}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* 类型标签 */}
                    <View style={styles.detailTagRow}>
                      <Tag label={typeLabels[task.type] || task.type} variant={task.type === 'prenatal' ? 'short' : 'long'} />
                    </View>

                    {/* 描述 — 单独区块 */}
                    {task.description ? (
                      <View style={styles.detailSection}>
                        <Text style={styles.detailSectionLabel}>任务描述</Text>
                        <Text style={styles.detailDesc}>{task.description}</Text>
                      </View>
                    ) : null}

                    {/* 信息行 */}
                    <View style={styles.detailInfoGroup}>
                      <View style={styles.detailInfoRow}>
                        <Text style={styles.detailInfoLabel}>截止日期</Text>
                        <Text style={[styles.detailInfoValue, !task.dueDate && { color: mutedColor }]}>
                          {task.dueDate || '未预约'}
                        </Text>
                      </View>
                      {task.type === 'checkin' && (
                        <View style={styles.detailInfoRow}>
                          <Text style={styles.detailInfoLabel}>连续打卡</Text>
                          <Text style={styles.detailInfoValue}>{task.streakCount} 天</Text>
                        </View>
                      )}
                      {task.type === 'daily' && (
                        <View style={styles.detailInfoRow}>
                          <Text style={styles.detailInfoLabel}>今日完成</Text>
                          <Text style={styles.detailInfoValue}>{task.dailyCount} 次</Text>
                        </View>
                      )}
                    </View>

                    {/* 产检医院信息（仅产检任务） */}
                    {task.type === 'prenatal' && (hospitalName || hospitalAddress) && (
                      <View style={[styles.detailSection, { marginTop: spacing.sm }]}>
                        <View style={styles.detailInfoGroup}>
                          {hospitalName ? (
                            <View style={styles.detailInfoRow}>
                              <Text style={styles.detailInfoLabel}><Ionicons name="medkit-outline" size={16} color={fgSecondaryColor} /> 产检医院</Text>
                              <Text style={styles.detailInfoValue}>{hospitalName}</Text>
                            </View>
                          ) : null}
                          {hospitalAddress ? (
                            <View style={styles.detailInfoRow}>
                              <Text style={styles.detailInfoLabel}><Ionicons name="location-outline" size={16} color={fgSecondaryColor} /> 地址</Text>
                              <Text style={[styles.detailInfoValue, { fontSize: 13 }]} numberOfLines={2}>{hospitalAddress}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    )}

                  </ScrollView>

                    {/* 操作按钮 */}
                    <View style={styles.actionButtons}>
                      {isPastStage(task.stage) ? (
                        <View style={styles.readOnlyNotice}>
                          <Ionicons name="lock-closed-outline" size={16} color={mutedColor} style={{ marginRight: 6 }} />
                          <Text style={styles.readOnlyNoticeText}>此阶段任务仅可查看</Text>
                        </View>
                      ) : (
                        <>
                          <Button title="编辑" variant="primary" style={styles.flexButton} onPress={onStartEdit} />
                          <Button title="删除" variant="primary" style={{ ...styles.flexButton, ...styles.deleteButton }} onPress={() => onDelete(task.id)} />
                        </>
                      )}
                    </View>
                    </>
                )}
              </View>
            )}
        </View>
      </View>
    </Modal>
  );
}

export default TaskInfoModal;
