import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Modal,
  ActivityIndicator, Linking, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { useColors } from '../../context/ThemeContext';
import { spacing, typography, radius, MAX_FONT_SCALE } from '../../styles/tokens';
import { getAllBookListsWithBooks } from '../../lib/api';
import type { BookList, BookWithHighlight } from '../../lib/supabase';
import { getAgeMonths, getStageKeyForAge, formatAgeLabel, isBookSuitableForAge } from './bookAge';

type BookSection = { list: BookList; books: BookWithHighlight[] };

interface Props {
  userId: string;
  babyGender?: string;
  expanded?: boolean;
}

function Tag({ label }: { label: string }) {
  const colors = useColors();
  return (
    <View style={[styles.tag, { backgroundColor: colors.accentLight }]}>
      <Text style={[styles.tagText, { color: colors.accent }]}>{label}</Text>
    </View>
  );
}

/** 书籍推荐：按当前儿童年龄展示书单，点击查看书籍详情 */
export function BookRecommendations(_props: Props) {
  const colors = useColors();
  const { state } = useApp();
  const { width } = useWindowDimensions();

  const [sections, setSections] = useState<BookSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBook, setSelectedBook] = useState<BookWithHighlight | null>(null);
  const [showAll, setShowAll] = useState(false);

  const baby = state.babies.find(b => b.id === state.currentBabyId) || state.babies[0];
  const ageMonths = useMemo(
    () => (state.stage === 'postpartum' ? getAgeMonths(baby?.birthDate) : null),
    [state.stage, baby?.birthDate]
  );
  const currentStage = getStageKeyForAge(ageMonths);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    getAllBookListsWithBooks()
      .then(data => { if (alive) setSections(data); })
      .catch(() => { if (alive) setError('书单加载失败，请稍后重试'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  // 当前年龄阶段的书单排在最前；家长阅读始终展示
  const orderedSections = useMemo(() => {
    const primary = sections.filter(s => s.list.stage_key === currentStage);
    const parent = sections.filter(s => s.list.stage_key === 'parent');
    const others = sections.filter(s => s.list.stage_key !== currentStage && s.list.stage_key !== 'parent');
    return [...primary, ...parent, ...others];
  }, [sections, currentStage]);

  const visibleSections = showAll ? orderedSections : orderedSections.slice(0, 2);

  const openSource = (url: string | null) => {
    if (!url) return;
    Linking.openURL(url).catch(() => undefined);
  };

  if (loading) {
    return (
      <View style={styles.stateBox}>
        <ActivityIndicator size="small" color={colors.accent} />
        <Text style={[styles.stateText, { color: colors.muted }]}>正在整理书单...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.stateBox}>
        <Ionicons name="alert-circle-outline" size={28} color={colors.muted} />
        <Text style={[styles.stateText, { color: colors.muted }]}>{error}</Text>
        <TouchableOpacity
          style={[styles.retryBtn, { backgroundColor: colors.accent }]}
          onPress={() => {
            setLoading(true);
            setError(null);
            getAllBookListsWithBooks()
              .then(setSections)
              .catch(() => setError('书单加载失败，请稍后重试'))
              .finally(() => setLoading(false));
          }}
        >
          <Text style={styles.retryText}>重试</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (sections.length === 0) {
    return (
      <View style={styles.stateBox}>
        <Ionicons name="book-outline" size={30} color={colors.muted} />
        <Text style={[styles.stateText, { color: colors.muted }]}>暂无书单</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.intro}>
        <Text style={[styles.introTitle, { color: colors.fg }]}>
          {ageMonths === null ? '从现在开始，挑一本读起来' : `宝宝 ${formatAgeLabel(ageMonths)}，适合读这些`}
        </Text>
        <Text style={[styles.introSub, { color: colors.muted }]}>书单来自小红书育儿博主的分享，点开可看详情</Text>
      </View>

      {visibleSections.map(section => {
        const isCurrent = section.list.stage_key === currentStage;
        const suitableBooks = section.books.filter(b => isBookSuitableForAge(b, ageMonths));
        const books = suitableBooks.length > 0 ? suitableBooks : section.books;
        return (
          <View key={section.list.id} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Text style={[styles.sectionTitle, { color: colors.fg }]}>{section.list.title}</Text>
                {isCurrent && section.list.audience === 'child' && <Tag label="当前阶段" />}
              </View>
              {section.list.subtitle ? (
                <Text style={[styles.sectionSub, { color: colors.muted }]}>{section.list.subtitle}</Text>
              ) : null}
            </View>

            <View style={styles.bookList}>
              {books.map(book => (
                <TouchableOpacity
                  key={book.id}
                  style={[styles.bookCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => setSelectedBook(book)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.cover, { backgroundColor: colors.accentLight }]}>
                    <Ionicons name="book-outline" size={24} color={colors.accent} allowFontScaling={false} />
                  </View>
                  <View style={styles.bookInfo}>
                    <Text style={[styles.bookTitle, { color: colors.fg }]} numberOfLines={2} maxFontSizeMultiplier={MAX_FONT_SCALE}>{book.title}</Text>
                    <Text style={[styles.bookAuthor, { color: colors.muted }]} numberOfLines={1}>{book.author}</Text>
                    <Text style={[styles.bookHighlight, { color: colors.accent }]} numberOfLines={2}>{book.highlight}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} allowFontScaling={false} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}

      {orderedSections.length > 2 && (
        <TouchableOpacity onPress={() => setShowAll(v => !v)} style={styles.moreBtn}>
          <Text style={[styles.moreText, { color: colors.accent }]}>
            {showAll ? '收起' : `查看全部 ${orderedSections.length} 个书单`}
          </Text>
          <Ionicons
            name={showAll ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={colors.accent}
            allowFontScaling={false}
          />
        </TouchableOpacity>
      )}

      <Modal
        visible={selectedBook !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedBook(null)}
      >
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setSelectedBook(null)}>
          <TouchableOpacity
            style={[styles.modalCard, { width: Math.min(width - 48, 440), backgroundColor: colors.surface }]}
            activeOpacity={1}
          >
            {selectedBook && (
              <>
                <View style={styles.modalHeader}>
                  <View style={[styles.modalCover, { backgroundColor: colors.accentLight }]}>
                    <Ionicons name="book-outline" size={38} color={colors.accent} allowFontScaling={false} />
                  </View>
                  <TouchableOpacity onPress={() => setSelectedBook(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons name="close" size={20} color={colors.muted} allowFontScaling={false} />
                  </TouchableOpacity>
                </View>
                <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                  <Text style={[styles.modalTitle, { color: colors.fg }]}>{selectedBook.title}</Text>
                  <Text style={[styles.modalAuthor, { color: colors.muted }]}>
                    {selectedBook.author}{selectedBook.publisher ? ` · ${selectedBook.publisher}` : ''}
                  </Text>
                  <View style={styles.tagRow}>
                    <Tag label={selectedBook.category} />
                    <Tag label={selectedBook.audience === 'parent' ? '家长阅读' : '幼儿读物'} />
                    {selectedBook.max_months !== null && (
                      <Tag label={`${Math.floor(selectedBook.min_months / 12)}-${Math.floor(selectedBook.max_months / 12)} 岁`} />
                    )}
                  </View>
                  <Text style={[styles.modalSectionTitle, { color: colors.fg }]}>推荐理由</Text>
                  <Text style={[styles.modalDesc, { color: colors.fgSecondary }]}>{selectedBook.description}</Text>
                  {selectedBook.source_note ? (
                    <>
                      <Text style={[styles.modalSectionTitle, { color: colors.fg }]}>书单来源</Text>
                      <Text style={[styles.modalSource, { color: colors.muted }]}>{selectedBook.source_note}</Text>
                      {selectedBook.source_url && (
                        <TouchableOpacity onPress={() => openSource(selectedBook.source_url)}>
                          <Text style={[styles.sourceLink, { color: colors.accent }]}>查看原始笔记</Text>
                        </TouchableOpacity>
                      )}
                    </>
                  ) : null}
                </ScrollView>
              </>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  intro: { marginBottom: spacing.xs },
  introTitle: { ...typography.headline, fontWeight: '600' },
  introSub: { ...typography.caption1, marginTop: 4 },
  section: { gap: spacing.sm },
  sectionHeader: { gap: 2 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionTitle: { ...typography.title3, fontWeight: '600' },
  sectionSub: { ...typography.caption1 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm },
  tagText: { ...typography.caption2, fontWeight: '600', fontSize: 10 },
  bookList: { gap: spacing.sm },
  bookCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    padding: spacing.sm, borderRadius: radius.md, borderWidth: 1,
  },
  cover: { width: 48, height: 64, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  bookInfo: { flex: 1, gap: 3 },
  bookTitle: { ...typography.callout, fontWeight: '600' },
  bookAuthor: { ...typography.caption1 },
  bookHighlight: { ...typography.caption2, fontWeight: '500' },
  moreBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: spacing.sm },
  moreText: { ...typography.callout, fontWeight: '600' },
  stateBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  stateText: { ...typography.callout, textAlign: 'center' },
  retryBtn: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.sm, marginTop: spacing.sm },
  retryText: { ...typography.callout, fontWeight: '600', color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  modalCard: { borderRadius: radius.lg, padding: spacing.lg, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: spacing.md },
  modalCover: { width: 72, height: 96, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  modalBody: { flexGrow: 0 },
  modalTitle: { ...typography.title2, fontWeight: '700' },
  modalAuthor: { ...typography.callout, marginTop: 4, marginBottom: spacing.sm },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: spacing.md },
  modalSectionTitle: { ...typography.headline, fontWeight: '600', marginTop: spacing.sm, marginBottom: 6 },
  modalDesc: { ...typography.callout, lineHeight: 22 },
  modalSource: { ...typography.caption1, lineHeight: 18 },
  sourceLink: { ...typography.callout, fontWeight: '600', marginTop: 6 },
});

export default BookRecommendations;
