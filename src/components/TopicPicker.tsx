import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import type { CurriculumLevelId, TopicCard, TopicCategory } from '../types';

export interface TopicPickerProps {
  levelId: CurriculumLevelId;
  activeTopicId: string;
  topics: TopicCard[];
  onSelectTopic: (topic: TopicCard) => void;
  onStartCustomTopic: (customTitle: string) => void;
}

const CATEGORY_TABS: Array<{
  id: TopicCategory;
  emoji: string;
  label: string;
  subLabel: string;
  activeClass: string;
}> = [
  {
    id: 'imagination',
    emoji: '🦄',
    label: '상상·만화·책',
    subLabel: 'Chiikawa & Books',
    activeClass: 'bg-coral-500 text-white border-coral-500 shadow-sm',
  },
  {
    id: 'olivia-pick',
    emoji: '🌟',
    label: '일상 수다',
    subLabel: 'Daily Talk',
    activeClass: 'bg-sunbeam-500 text-white border-sunbeam-500 shadow-sm',
  },
  {
    id: 'math',
    emoji: '🔢',
    label: 'Math',
    subLabel: '수학 패턴',
    activeClass: 'bg-skyjoy-500 text-white border-skyjoy-500 shadow-sm',
  },
  {
    id: 'science',
    emoji: '🔬',
    label: 'Science',
    subLabel: '과학 탐구',
    activeClass: 'bg-sage-500 text-white border-sage-500 shadow-sm',
  },
];

const QUICK_CUSTOM_IDEAS = [
  '🐹 치이카와·우사기 이야기',
  '📖 오늘 읽은 재미있는 책',
  '💬 내가 좋아하는 만화',
  '🍓 올리비아 마법 카페 역할놀이',
];

export const TopicPicker: React.FC<TopicPickerProps> = ({
  levelId,
  activeTopicId,
  topics,
  onSelectTopic,
  onStartCustomTopic,
}) => {
  const [activeCategory, setActiveCategory] =
    useState<TopicCategory>('imagination');
  const [customInput, setCustomInput] = useState('');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;
    onStartCustomTopic(trimmed);
    setCustomInput('');
  };

  const getFilteredTopics = (category: TopicCategory): TopicCard[] => {
    if (category === 'imagination' || category === 'olivia-pick') {
      return topics.filter((t) => t.category === category);
    }
    return topics.filter(
      (t) =>
        t.category === category &&
        (t.levelId === levelId || t.levelId === 'all')
    );
  };

  const visibleTopics = getFilteredTopics(activeCategory);

  return (
    <section
      aria-label="Conversation Topics"
      className="space-y-4"
    >
      {/* Featured Free-Choice Card for Olivia */}
      <div className="rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-coral-50 via-sunbeam-50 to-white border-2 border-coral-200/80 shadow-soft">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-800 flex items-center gap-1.5">
              <span>✨ 오늘 올리비아가 이야기하고 싶은 주제!</span>
            </h3>
            <p className="text-xs font-medium text-slate-600 mt-0.5">
              오늘 궁금하거나 신났던 일 무엇이든 자유롭게 적어보세요! Ms. Claire가 영어로 즐겁게 이어갈게요.
            </p>
          </div>
          <span className="shrink-0 w-9 h-9 rounded-2xl bg-white border border-coral-100 shadow-sm flex items-center justify-center text-coral-500">
            <Sparkles className="w-5 h-5" />
          </span>
        </div>

        <form
          onSubmit={handleCustomSubmit}
          className="mt-3 flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="예: 우리 강아지, 오늘 학교에서 있었던 일, 슬라임 만들기..."
            aria-label="오늘 올리비아가 이야기하고 싶은 주제 입력"
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl bg-white border border-coral-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-coral-400 focus:ring-4 focus:ring-coral-100 transition-all"
          />
          <button
            type="submit"
            disabled={!customInput.trim()}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl font-display font-bold text-sm transition-all shrink-0 ${
              customInput.trim()
                ? 'bg-coral-500 hover:bg-coral-600 text-white shadow-sm active:scale-95'
                : 'bg-coral-200/60 text-white cursor-not-allowed'
            }`}
          >
            <span>Start Chat!</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick one-tap inspiration chips */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {QUICK_CUSTOM_IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => onStartCustomTopic(idea.replace(/^[^\s]+\s/, ''))}
              className="px-2.5 py-1 rounded-full bg-white/90 hover:bg-coral-100/70 border border-coral-100 text-[11.5px] font-semibold text-slate-600 hover:text-coral-600 transition-colors"
            >
              {idea}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs + Curated Topic Cards */}
      <div className="rounded-3xl p-4 bg-warmcard/95 backdrop-blur-sm border border-coral-100/90 shadow-soft">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Topic Categories"
          className="grid grid-cols-2 gap-2 mb-3.5"
        >
          {CATEGORY_TABS.map((tab) => {
            const isSelected = activeCategory === tab.id;
            const count = getFilteredTopics(tab.id).length;

            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 px-2 py-2.5 rounded-2xl border text-center transition-all ${
                  isSelected
                    ? tab.activeClass
                    : 'bg-cream hover:bg-coral-50/60 text-slate-700 border-coral-100/80'
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-xs font-extrabold whitespace-nowrap">
                  <span aria-hidden="true">{tab.emoji}</span>
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isSelected
                        ? 'bg-white/25 text-white'
                        : 'bg-white text-slate-600 border border-coral-100'
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <div
                  className={`text-[10.5px] font-medium whitespace-nowrap ${
                    isSelected ? 'text-white/90' : 'text-slate-500'
                  }`}
                >
                  {tab.subLabel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Topic Cards List */}
        {visibleTopics.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-2xl bg-cream border border-dashed border-coral-200">
            <Lightbulb className="w-6 h-6 text-coral-400 mx-auto mb-1.5" />
            <p className="text-sm font-semibold text-slate-600">
              이 단계에 준비된 주제를 불러오고 있어요!
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              위 입력창에서 올리비아가 원하는 주제를 바로 시작할 수도 있어요.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
            {visibleTopics.map((topic) => {
              const isActive = topic.id === activeTopicId;

              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => onSelectTopic(topic)}
                  className={`group w-full text-left p-3.5 rounded-2xl border transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-coral-50 via-white to-sunbeam-50/70 border-coral-400 ring-2 ring-coral-200/70 shadow-sm'
                      : 'bg-cream/80 hover:bg-white border-coral-100/80 hover:border-coral-200 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                        isActive
                          ? 'bg-coral-100 border border-coral-200'
                          : 'bg-white border border-coral-100 shadow-sm'
                      }`}
                    >
                      <span aria-hidden="true">{topic.emoji}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display text-sm sm:text-[15px] font-bold text-slate-800 leading-snug">
                          {topic.title}
                        </h4>
                        {isActive && (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-coral-500 text-white text-[10.5px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Now</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        {topic.koreanTitle}
                      </p>

                      {/* Key Vocab Preview */}
                      {topic.keyVocab && topic.keyVocab.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {topic.keyVocab.slice(0, 4).map((word) => (
                            <span
                              key={word}
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                isActive
                                  ? 'bg-white text-coral-600 border border-coral-200'
                                  : 'bg-sage-50 text-sage-600 border border-sage-100'
                              }`}
                            >
                              {word}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default TopicPicker;
