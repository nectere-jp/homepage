'use client';

import { useEffect, useState } from 'react';

/**
 * 面談の候補日時を選ぶ部品（/api/schedule/available の空き枠から最大3つ）。
 * 選んだ枠は「12/05（金）18:00-18:30」の形の文字列で返す。
 * 管理画面（admin/contacts/[id]）はこの形を【希望日時】行から読み取って日程確定に使う。
 */

const MAX_SLOTS = 3;
const DAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'];

type Props = {
  selected: string[];
  onChange: (next: string[]) => void;
  noSlotAvailable: boolean;
  onNoSlotAvailableChange: (value: boolean) => void;
  custom: string;
  onCustomChange: (value: string) => void;
};

function toLabel(s: { date: string; startTime: string; endTime: string }): string {
  const d = new Date(s.date + 'T00:00:00');
  const month = d.getMonth() + 1;
  const day = String(d.getDate()).padStart(2, '0');
  return `${month}/${day}（${DAY_NAMES[d.getDay()]}）${s.startTime}-${s.endTime}`;
}

/** 「12/05（金）」の部分 */
function dateKeyOf(slot: string): string | null {
  const m = slot.match(/^(.+?）)\s*/);
  return m ? m[1] : null;
}

/** 「18:00-18:30」の部分 */
function timeRangeOf(slot: string): string | null {
  const m = slot.match(/）\s*(.+)$/);
  return m ? m[1] : null;
}

export function SlotPicker({
  selected,
  onChange,
  noSlotAvailable,
  onNoSlotAvailableChange,
  custom,
  onCustomChange,
}: Props) {
  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/schedule/available');
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (cancelled) return;
        const labels: string[] = (data.slots ?? []).map(toLabel);
        setSlots(labels);
        if (labels.length > 0) setSelectedDate(dateKeyOf(labels[0]));
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // 空き枠が取れない・登録がないときは、希望の日時を書いてもらう形にする
  const noSlots = !loading && slots.length === 0;
  useEffect(() => {
    if (noSlots && !noSlotAvailable) onNoSlotAvailableChange(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noSlots]);

  const dateMap = new Map<string, string[]>();
  for (const slot of slots) {
    const key = dateKeyOf(slot);
    const range = timeRangeOf(slot);
    if (!key || !range) continue;
    if (!dateMap.has(key)) dateMap.set(key, []);
    dateMap.get(key)!.push(range);
  }
  const dateKeys = Array.from(dateMap.keys());
  const timeRanges = selectedDate ? dateMap.get(selectedDate) ?? [] : [];

  const toggle = (label: string) => {
    if (selected.includes(label)) onChange(selected.filter((s) => s !== label));
    else if (selected.length < MAX_SLOTS) onChange([...selected, label]);
  };

  if (loading) {
    return <p className="py-6 text-center text-sm text-gray-400">日程を読み込んでいます…</p>;
  }

  return (
    <div>
      {!noSlots && !noSlotAvailable && (
        <>
          <p className="text-sm text-gray-500 mb-3">候補の中から3つまでお選びください。</p>
          <div
            className="flex gap-2 overflow-x-auto pb-2 mb-3 -mx-1 px-1"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {dateKeys.map((key) => {
              const active = selectedDate === key;
              const m = key.match(/(\d+)\/(\d+)（(.+?)）/);
              const dayNum = m ? m[2].replace(/^0/, '') : key;
              const dow = m ? m[3] : '';
              const hasSelection = selected.some((s) => s.startsWith(key));
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(key)}
                  aria-pressed={active}
                  aria-label={key}
                  className={`relative flex-shrink-0 flex flex-col items-center justify-center w-14 h-16 rounded-xl border text-sm transition-colors ${
                    active
                      ? 'border-blue bg-blue text-white'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-blue/40'
                  }`}
                >
                  <span className="text-lg font-bold leading-none">{dayNum}</span>
                  <span className={`text-xs mt-0.5 ${active ? 'text-white/80' : 'text-gray-400'}`}>{dow}</span>
                  {hasSelection && (
                    <span
                      className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${active ? 'bg-white' : 'bg-pink'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {selectedDate && (
            <>
              <p className="text-xs text-gray-500 mb-2">{selectedDate}</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-4">
                {timeRanges.map((range) => {
                  const label = `${selectedDate}${range}`;
                  const isSelected = selected.includes(label);
                  const isMaxed = selected.length >= MAX_SLOTS && !isSelected;
                  const [start, end] = range.split('-');
                  return (
                    <button
                      key={range}
                      type="button"
                      onClick={() => toggle(label)}
                      disabled={isMaxed}
                      aria-pressed={isSelected}
                      className={`flex flex-col items-center justify-center py-3 rounded-lg border transition-colors ${
                        isSelected
                          ? 'border-pink bg-pink-light text-blue'
                          : isMaxed
                            ? 'border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-blue/40'
                      }`}
                    >
                      <span className="text-base font-bold leading-none">{start}</span>
                      <span className="text-[10px] mt-1 text-gray-400">{end}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {selected.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-2">
                {selected.length}/{MAX_SLOTS} 枠を選択中
              </p>
              <div className="flex flex-wrap gap-2">
                {selected.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 bg-pink-light text-blue text-xs font-medium pl-3 pr-1.5 py-1.5 rounded-full"
                  >
                    {label}
                    <button
                      type="button"
                      onClick={() => onChange(selected.filter((s) => s !== label))}
                      className="w-5 h-5 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                      aria-label={`${label} を外す`}
                    >
                      <svg className="w-3 h-3 text-gray-600" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M3 3l6 6M9 3l-6 6" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {noSlots ? (
        <p className="text-sm text-gray-600 mb-2">
          {failed ? '候補の日時を読み込めませんでした。' : '候補の日時はまだ登録されていません。'}
          ご希望の日時をご記入ください。
        </p>
      ) : (
        <label className="flex items-start gap-3 cursor-pointer py-2">
          <input
            type="checkbox"
            checked={noSlotAvailable}
            onChange={(e) => {
              onNoSlotAvailableChange(e.target.checked);
              if (e.target.checked) onChange([]);
            }}
            className="mt-0.5 w-5 h-5 accent-pink flex-shrink-0"
          />
          <span className="text-sm text-gray-700">候補の中にご都合のよい日時がない</span>
        </label>
      )}

      {noSlotAvailable && (
        <textarea
          aria-label="ご希望の日時"
          placeholder="ご希望の日時をお書きください（例：平日の13時〜15時、12月10日以降）"
          rows={3}
          maxLength={300}
          value={custom}
          onChange={(e) => onCustomChange(e.target.value)}
          className="mt-2 w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink/20 focus:border-pink transition-all bg-white resize-none"
        />
      )}
    </div>
  );
}
