tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { DEFAULT_CONFIG, AppConfig } from './admin/page';

interface AnalyzedItem {
  category: 'FOOD' | 'BEAUTY' | 'FASHION' | 'ACCESSORY';
  name_en: string;
  name_ko: string;
  detail_en: string;
  detail_ko: string;
  is_uncertain_dupe: boolean;
  search_keyword_en: string;
}

export default function HomePage() {
  const [lang, setLang] = useState<'en' | 'ko'>('en');
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showHint, setShowHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    scene_summary_en: string;
    scene_summary_ko: string;
    items: AnalyzedItem[];
  } | null>(null);
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [reportingItem, setReportingItem] = useState<string | null>(null);
  const [reportText, setReportText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 브라우저 언어 자동 감지 및 관리자 설정 불러오기
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.language.startsWith('ko')) {
      setLang('ko');
    }
    const saved = localStorage.getItem('ksnap_admin_config');
    if (saved) {
      try {
        setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(saved) });
      } catch {}
    }
  }, []);

  // 이미지 경량 리사이징 후 AI 분석 호출
  const processAndAnalyzeImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1024;
        const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setPreviewUrl(dataUrl);
        const base64Data = dataUrl.split(',')[1];

        setLoading(true);
        setResult(null);
        setActiveTab('ALL');

        try {
          const res = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              imageBase64: base64Data,
              mimeType: 'image/jpeg',
              showHint,
              customPromptExtra: config.customPromptExtra,
            }),
          });
          const data = await res.json();
          if (data.error) throw new Error(data.error);
          setResult(data);
        } catch (err) {
          alert(lang === 'ko' ? '분석 중 오류가 발생했습니다. 다시 시도해 주세요.' : 'Analysis failed. Please try again.');
        } finally {
          setLoading(false);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // 직구 링크 자동 조립기
  const buildStoreLinks = (item: AnalyzedItem) => {
    const cleanQuery = item.search_keyword_en.replace(/[#&]/g, '').replace(/\s+/g, ' ').trim();
    const encoded = encodeURIComponent(cleanQuery);

    if (item.category === 'FOOD') {
      return [
        {
          label: 'Amazon',
          url: `https://amazon.com{encoded}&tag=${config.amazonTag || 'yourtag-20'}`,
          color: 'bg-amber-500 hover:bg-amber-600 text-white',
        },
        {
          label: 'Weee! Grocery',
          url: `https://sayweee.com{encoded}`,
          color: 'bg-sky-600 hover:bg-sky-700 text-white',
        },
      ];
    }

    if (item.category === 'BEAUTY') {
      const oyUrl = `https://oliveyoung.com{encoded}`;
      const finalOyUrl = config.rakutenId
        ? `https://linksynergy.com{config.rakutenId}&mid=46888&murl=${encodeURIComponent(oyUrl)}`
        : oyUrl;

      return [
        {
          label: 'Olive Young Global',
          url: finalOyUrl,
          color: 'bg-lime-600 hover:bg-lime-700 text-white',
        },
        {
          label: 'YesStyle',
          url: `https://yesstyle.com{encoded}${config.yesstyleCode ? `&rco=${config.yesstyleCode}` : ''}`,
          color: 'bg-rose-500 hover:bg-rose-600 text-white',
        },
      ];
    }

    return [
      {
        label: 'YesStyle',
        url: `https://yesstyle.com{encoded}${config.yesstyleCode ? `&rco=${config.yesstyleCode}` : ''}`,
        color: 'bg-rose-500 hover:bg-rose-600 text-white',
      },
      {
        label: 'Amazon',
        url: `https://amazon.com{encoded}&tag=${config.amazonTag || 'yourtag-20'}`,
        color: 'bg-slate-800 hover:bg-slate-900 text-white',
      },
    ];
  };

  const handleReportSubmit = (originalItem: string) => {
    if (!reportText.trim()) return;
    const existing = JSON.parse(localStorage.getItem('ksnap_user_reports') || '[]');
    existing.unshift({
      originalItem,
      suggestion: reportText,
      date: new Date().toLocaleString(),
    });
    localStorage.setItem('ksnap_user_reports', JSON.stringify(existing));
    setReportingItem(null);
    setReportText('');
    alert(lang === 'ko' ? '제보해 주셔서 감사합니다!' : 'Thank you for your suggestion!');
  };

  const filteredItems =
    result?.items.filter((item) => activeTab === 'ALL' || item.category === activeTab) || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* 상단 네비게이션 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="font-extrabold text-lg tracking-tight text-indigo-600">
            ✨ K-Snap Finder
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ko' : 'en')}
              className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              {lang === 'en' ? '🇰🇷 한국어' : '🇺🇸 English'}
            </button>
            <Link href="/admin" className="text-xs text-slate-400 hover:text-slate-600 px-2">
              Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        {/* 타이틀 */}
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-extrabold text-slate-900">
            {lang === 'ko'
              ? '드라마·예능 캡처 속 아이템 찾기'
              : 'Find K-Drama Outfits, Lip Tints & Snacks'}
          </h1>
          <p className="text-sm text-slate-500">
            {lang === 'ko'
              ? '장면 캡처 한 장으로 옷·립·라면·과자까지 AI가 찾아 해외 직구로 연결합니다.'
              : 'Upload any screenshot to identify K-Food, K-Beauty, and K-Fashion instantly.'}
          </p>
        </div>

        {/* 작품명 힌트 입력 (선택) */}
        <div>
          <input
            type="text"
            value={showHint}
            onChange={(e) => setShowHint(e.target.value)}
            placeholder={
              lang === 'ko'
                ? '작품명이나 아이돌 이름 입력 (선택 — 입력 시 정확도 상승)'
                : 'Show or Idol name? (Optional — boosts accuracy)'
            }
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* 업로드 박스 */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50 transition rounded-2xl p-6 text-center cursor-pointer space-y-3"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) processAndAnalyzeImage(e.target.files[0]);
            }}
          />
          {previewUrl ? (
            <img src={previewUrl} alt="Uploaded scene" className="max-h-64 mx-auto rounded-xl shadow-sm object-contain" />
          ) : (
            <div className="py-6 space-y-2">
              <div className="text-3xl">📸</div>
              <div className="font-semibold text-indigo-700 text-sm">
                {lang === 'ko' ? '여기를 눌러 캡처 사진 업로드' : 'Tap to upload a screenshot'}
              </div>
              <div className="text-xs text-slate-400">
                {lang === 'ko' ? '좌우 반전 셀피·자막이 있는 화면도 자동 인식합니다' : 'Supports mirror-flipped selfies & subtitled frames'}
              </div>
            </div>
          )}
        </div>

        {/* 로딩 상태 */}
        {loading && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-2 animate-pulse">
            <div className="text-sm font-bold text-indigo-600">
              {lang === 'ko' ? '🔍 AI가 장면 속 아이템을 정밀 스캔 중입니다...' : '🔍 AI is scanning outfits, lip shades & snacks...'}
            </div>
            <div className="text-xs text-slate-400">
              {lang === 'ko' ? '좌우 반전 보정 및 해외 직구 스토어 매칭 중' : 'Checking mirror orientation & matching global retail links'}
            </div>
          </div>
        )}

        {/* 분석 결과 영역 */}
        {result && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs text-slate-600">
              <span className="font-bold text-slate-800 mr-1.5">Scene:</span>
              {lang === 'ko' ? result.scene_summary_ko : result.scene_summary_en}
            </div>

            {/* 카테고리 필터 탭 */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'ALL', label: lang === 'ko' ? '전체' : 'All' },
                { id: 'FOOD', label: '🍜 K-Food' },
