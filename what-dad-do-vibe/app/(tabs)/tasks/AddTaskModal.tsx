/**
 * 添加任务弹窗（从 tasks.tsx 拆出，P1-2）
 *
 * 只负责表单展示与输入收集，保存动作由页面通过 onSave 回调处理，文案与视觉保持不变。
 */
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../../src/components/atoms';
import { DatePicker } from '../../../src/components/DatePicker';
import { spacing } from '../../../src/styles/tokens';
import { createTasksStyles, type TasksStyles } from '../tasks.styles';
import { useColors } from '../../../src/context/ThemeContext';

export type TaskTypeValue = 'checkin' | 'prenatal' | 'daily';

export interface TaskTypeOption {
  value: TaskTypeValue;
  label: string;
  color: string;
}

interface AddTaskModalProps {
  visible: boolean;
  styles?: TasksStyles;
  typeOptions: readonly TaskTypeOption[];
  title: string;
  description: string;
  taskType: TaskTypeValue;
  date: string;
  minDate: string;
  isPostpartum: boolean;
  closeIconColor: string;
  placeholderColor: string;
  saving: boolean;
  onClose: () => void;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onTypeChange: (value: TaskTypeValue) => void;
  onDateChange: (value: string) => void;
  onSave: () => void;
}

export function AddTaskModal({
  visible,
  styles,
  typeOptions,
  title,
  description,
  taskType,
  date,
  minDate,
  isPostpartum,
  closeIconColor,
  placeholderColor,
  saving,
  onClose,
  onTitleChange,
  onDescriptionChange,
  onTypeChange,
  onDateChange,
  onSave,
}: AddTaskModalProps) {
  const colors = useColors();
  const fallbackStyles = createTasksStyles(colors);
  const mergedStyles = { ...fallbackStyles, ...(styles ?? {}) };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={mergedStyles.modalOverlay}>
        <View style={mergedStyles.modalContent}>
          {/* 头部 */}
          <View style={mergedStyles.modalHeader}>
            <Text style={mergedStyles.modalTitle}>添加任务</Text>
            <TouchableOpacity style={mergedStyles.modalCloseBtn} onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={18} color={closeIconColor} />
            </TouchableOpacity>
          </View>

          {/* 任务标题 */}
          <Text style={mergedStyles.modalLabel}>任务标题</Text>
          <TextInput
            style={mergedStyles.modalInput}
            placeholder="如：准备待产包"
            placeholderTextColor={placeholderColor}
            value={title}
            onChangeText={onTitleChange}
            autoFocus
          />

          {/* 任务类型选择 */}
          <Text style={[mergedStyles.modalLabel, { marginTop: spacing.md }]}>任务类型</Text>
          <View style={mergedStyles.typeSelector}>
            {typeOptions
              .filter(opt => !(isPostpartum && opt.value === 'prenatal'))
              .map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  mergedStyles.typeOption,
                  taskType === option.value && mergedStyles.typeOptionActive,
                ]}
                onPress={() => onTypeChange(option.value)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    mergedStyles.typeOptionText,
                    taskType === option.value && mergedStyles.typeOptionTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 预约日期 */}
          <Text style={mergedStyles.modalLabel}>预约日期</Text>
          <DatePicker
            value={date}
            onChange={onDateChange}
            minDate={minDate}
            label="预约日期"
          />

          {/* 温馨提示（仅产检任务） */}
          {taskType === 'prenatal' && (
            <>
              <Text style={[mergedStyles.modalLabel, { marginTop: spacing.md }]}>温馨提示</Text>
              <TextInput
                style={[mergedStyles.modalInput, { minHeight: 60, textAlignVertical: 'top' }]}
                placeholder="填写注意事项，如：需空腹、携带身份证/医保卡……"
                placeholderTextColor={placeholderColor}
                value={description}
                onChangeText={onDescriptionChange}
                multiline
              />
            </>
          )}

          {/* 底部操作区 */}
          <View style={mergedStyles.modalActions}>
            <Button title="取消" variant="ghost" onPress={onClose} style={mergedStyles.modalActionBtn} />
            <View style={{ width: spacing.md }} />
            <Button title="保存" variant="primary" onPress={onSave} loading={saving} style={mergedStyles.modalActionBtn} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default AddTaskModal;
