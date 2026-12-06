tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export interface AppConfig {
  amazonTag: string;
  rakutenId: string;
  yesstyleCode: string;
  dupeNoticeEn: string;
  dupeNoticeKo: string;
  customPromptExtra: string;
}

export const DEFAULT_CONFIG: AppConfig = {
  amazonTag: process.env.NEXT_PUBLIC_DEFAULT_AMAZON_TAG || 'yourtag-20',
  rakutenId: process.env.NEXT_PUBLIC_DEFAULT_RAKUTEN_ID || '',
  yesstyleCode: '',
  dupeNoticeEn:
    'Note: Exact brand could not be verified (custom stage outfit or unbranded item). Showing closest matching styles.',
  dupeNoticeKo:
    '안내: 정확한 브랜드 확인이 어려운 무지·커스텀 아이템으로, 화면 속 무드와 가장 비슷한 유사 스타일을 추천해 드립니다.',
  customPromptExtra: '',
};

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [reports, setReports] = useState<any[]>([]);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('ksnap_admin_config');
    if (saved) {
      try {
        setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(saved) });
      } catch {}
    }
    const savedReports = localStorage.getItem('ksnap_user_reports');
    if (savedReports) {
      try {
        setReports(JSON.parse(savedReports));
      } catch {}
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const adminPw = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || '1234';
    if (passwordInput === adminPw) {
      setIsAuthenticated(true);
    } else {
      alert('비밀번호가 일치하지 않습니다.');
    }
  };

  const handleSave = () => {
    localStorage.setItem('ksnap_admin_config', JSON.stringify(config));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const handleReset = () => {
    if (confirm('모든 설정을 기본값으로 초기화할까요?')) {
      setConfig(DEFAULT_CONFIG);
      localStorage.removeItem('ksnap_admin_config');
    }
  };

  const clearReports = () => {
    if (confirm('제보 내역을 모두 비울까요?')) {
      setReports([]);
      localStorage.removeItem('ksnap_user_reports');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-sm w-full space-y-4">
          <h1 className="text-xl font-bold text-slate-900">🔒 관리자 로그인</h1>
          <p className="text-sm text-slate-500">제휴 링크 ID 및 유사 브랜드 안내 문구를 관리합니다.</p>
          <input
            type="password"
            placeholder="관리자 비밀번호 (기본: 1234)"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700">
            접속하기
          </button>
          <div className="text-center pt-2">
            <Link href="/" className="text-xs text-slate-400 hover:underline">← 메인 서비스로 돌아가기</Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">⚙️ K-Snap 관리자 설정</h1>
            <p className="text-sm text-slate-500">코드 수정 없이 링크 태그와 안내 문구를 바로 변경할 수 있습니다.</p>
          </div>
          <Link href="/" className="px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm font-medium hover:bg-slate-100">
            서비스 화면 보기 ↗
          </Link>
        </div>

        {savedToast && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-medium">
            ✅ 설정이 저장되었습니다! 메인 페이지에 즉시 반영됩니다.
          </div>
        )}

        {/* 1. 제휴 마케팅 ID 설정 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-800">1. 해외 직구 어필리에이트(수익화) 태그</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Amazon Associates Tag</label>
            <input
              type="text"
              value={config.amazonTag}
              onChange={(e) => setConfig({ ...config, amazonTag: e.target.value })}
              placeholder="예: ksnapfinder-20"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Olive Young Global (Rakuten Affiliate ID - 선택)</label>
            <input
              type="text"
              value={config.rakutenId}
              onChange={(e) => setConfig({ ...config, rakutenId: e.target.value })}
              placeholder="비워두면 올리브영 글로벌 일반 검색 링크로 자동 연결됩니다"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">YesStyle 리워드 코드 (선택)</label>
            <input
              type="text"
              value={config.yesstyleCode}
              onChange={(e) => setConfig({ ...config, yesstyleCode: e.target.value })}
              placeholder="예: KSNAP10"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
        </div>

        {/* 2. 유사 브랜드 양해 안내문 설정 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-800">2. 유사 브랜드 양해 안내문 (신뢰도 방어 문구)</h2>
          <p className="text-xs text-slate-500">AI가 정확한 브랜드를 확신하지 못할 때 카드 상단에 자동으로 표시되는 완곡한 안내 문구입니다.</p>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">영어 안내문 (해외 유저용)</label>
            <textarea
              rows={2}
              value={config.dupeNoticeEn}
              onChange={(e) => setConfig({ ...config, dupeNoticeEn: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">한국어 안내문 (국내 유저용)</label>
            <textarea
              rows={2}
              value={config.dupeNoticeKo}
              onChange={(e) => setConfig({ ...config, dupeNoticeKo: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
        </div>

        {/* 3. AI 분석 추가 규칙 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h2 className="text-lg font-bold text-slate-800">3. AI 분석 추가 지시사항 (선택)</h2>
          <textarea
            rows={2}
            value={config.customPromptExtra}
            onChange={(e) => setConfig({ ...config, customPromptExtra: e.target.value })}
            placeholder="예: 최근 유행하는 롬앤, 페리페라 신상 립 위주로 우선 추천해줘"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />
        </div>

        <div className="flex gap-3">
          <button onClick={handleSave} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700">
            설정 저장하기
          </button>
          <button onClick={handleReset} className="px-5 py-3 bg-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-300">
            초기화
          </button>
        </div>

        {/* 4. 유저 제보 내역 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">4. 유저 정답 제보함 ({reports.length}건)</h2>
            {reports.length > 0 && (
              <button onClick={clearReports} className="text-xs text-rose-600 hover:underline">전체 삭제</button>
            )}
          </div>
          {reports.length === 0 ? (
            <p className="text-sm text-slate-400">아직 접수된 유저 제보가 없습니다.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {reports.map((r, idx) => (
                <li key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-semibold text-slate-800">AI 기존 결과: {r.originalItem}</div>
                  <div className="text-indigo-700">유저 제보 정답: {r.suggestion}</div>
                  <div className="text-xs text-slate-400 mt-1">{r.date}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
