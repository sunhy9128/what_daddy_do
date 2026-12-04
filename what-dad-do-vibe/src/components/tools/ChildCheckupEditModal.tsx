import type { Dispatch, SetStateAction } from 'react';
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { ChildCheckupRecord } from '../../lib/storage';
import type { ChildCheckupStyles, ThemeColors } from './ChildCheckup.styles';
import { getTodayStr } from './ChildCheckup.utils';

interface ChildCheckupEditModalProps {
  visible: boolean;
  visitName: string;
  formData: Partial<ChildCheckupRecord>;
  setFormData: Dispatch<SetStateAction<Partial<ChildCheckupRecord>>>;
  colors: ThemeColors;
  styles: ChildCheckupStyles;
  onSave: () => void;
  onCancel: () => void;
}

export function ChildCheckupEditModal({
  visible, visitName, formData, setFormData, colors, styles, onSave, onCancel,
}: ChildCheckupEditModalProps) {
  return (
      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {visitName} — 记录详情
              </Text>

              <View style={styles.formRow}>
                <Text style={styles.formLabel}>检查日期</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.date || getTodayStr()}
                  onChangeText={t => setFormData(d => ({ ...d, date: t }))}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.muted}
                />
              </View>

              <Text style={styles.sectionTitle}>体格测量</Text>

              <View style={styles.formRow3}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>体重 (kg)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.weight?.toString() || ''}
                    onChangeText={t => setFormData(d => ({ ...d, weight: t ? parseFloat(t) : undefined }))}
                    placeholder="如 7.5"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>身长 (cm)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.height?.toString() || ''}
                    onChangeText={t => setFormData(d => ({ ...d, height: t ? parseFloat(t) : undefined }))}
                    placeholder="如 68"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>头围 (cm)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.headCircumference?.toString() || ''}
                    onChangeText={t => setFormData(d => ({ ...d, headCircumference: t ? parseFloat(t) : undefined }))}
                    placeholder="如 42"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <Text style={styles.sectionTitle}>实验室检查</Text>

              <View style={styles.formRow3}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>血红蛋白 (g/L)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.hemoglobin?.toString() || ''}
                    onChangeText={t => setFormData(d => ({ ...d, hemoglobin: t ? parseFloat(t) : undefined }))}
                    placeholder="如 120"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>左眼视力</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.visionLeft?.toString() || ''}
                    onChangeText={t => setFormData(d => ({ ...d, visionLeft: t ? parseFloat(t) : undefined }))}
                    placeholder="如 1.0"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>右眼视力</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.visionRight?.toString() || ''}
                    onChangeText={t => setFormData(d => ({ ...d, visionRight: t ? parseFloat(t) : undefined }))}
                    placeholder="如 1.0"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <Text style={styles.sectionTitle}>发育评估</Text>

              <View style={styles.formRow}>
                <Text style={styles.formLabel}>发育里程碑</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.milestones}
                  onChangeText={t => setFormData(d => ({ ...d, milestones: t }))}
                  placeholder="大运动、精细动作、语言、社交等情况"
                  placeholderTextColor={colors.muted}
                />
              </View>

              <View style={styles.formRow}>
                <Text style={styles.formLabel}>备注 / 医生建议</Text>
                <TextInput
                  style={styles.formTextarea}
                  value={formData.notes}
                  onChangeText={t => setFormData(d => ({ ...d, notes: t }))}
                  placeholder="异常情况、医生建议、下次复查提醒..."
                  placeholderTextColor={colors.muted}
                  multiline
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={onCancel}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelBtnText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={onSave}
                activeOpacity={0.7}
              >
                <Text style={styles.saveBtnText}>保存</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

  );
}
