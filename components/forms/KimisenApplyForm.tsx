'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { CTAButton } from '../ui/CTAButton';
import { SlotPicker } from './SlotPicker';

/**
 * キミセン先行導入の面談お申し込みフォーム。
 * 郵送DMの「面談のお申し込み用紙」と同じ項目をそろえている（用紙のQRコードからここに来る）。
 * 送信先は /api/contact/kimisen。お問い合わせ一覧には種別「kimisen」で入る。
 */

export const KIMISEN_GRADES = ['中学生', '高校生', '浪人生'] as const;
export const KIMISEN_REQUESTS = [
  'オンラインで面談したい',
  '塾に来てほしい（東京近郊）',
  'まず電話で話を聞きたい',
  'まずメールで情報がほしい',
  '冬期講習のあとに連絡がほしい',
] as const;
/** この希望を選んだときは、面談の日時を選んでもらう */
const REQUESTS_NEEDING_SCHEDULE: string[] = [KIMISEN_REQUESTS[0], KIMISEN_REQUESTS[1]];

type FormState = {
  school: string;
  name: string;
  position: string;
  phone: string;
  email: string;
  grades: string[];
  requests: string[];
  scheduleSlots: string[];
  noSlotAvailable: boolean;
  scheduleCustom: string;
  message: string;
  privacy: boolean;
};

const initialState: FormState = {
  school: '',
  name: '',
  position: '',
  phone: '',
  email: '',
  grades: [],
  requests: [],
  scheduleSlots: [],
  noSlotAvailable: false,
  scheduleCustom: '',
  message: '',
  privacy: false,
};

const inputClass =
  'w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink/20 focus:border-pink transition-all bg-white';

function Badge({ required }: { required?: boolean }) {
  return (
    <span
      className={`ml-2 px-2 py-0.5 text-[10px] font-bold rounded text-white tracking-wider ${
        required ? 'bg-pink' : 'bg-gray-400'
      }`}
    >
      {required ? '必須' : '任意'}
    </span>
  );
}

function CheckboxList({
  name,
  options,
  selected,
  onChange,
}: {
  name: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {options.map((opt) => (
        <label
          key={opt}
          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
            selected.includes(opt) ? 'border-pink bg-pink-light' : 'border-gray-200 bg-white hover:bg-gray-50'
          }`}
        >
          <input
            type="checkbox"
            name={name}
            checked={selected.includes(opt)}
            onChange={(e) =>
              onChange(e.target.checked ? [...selected, opt] : selected.filter((v) => v !== opt))
            }
            className="w-5 h-5 accent-pink flex-shrink-0"
          />
          <span className="text-sm md:text-base text-text">{opt}</span>
        </label>
      ))}
    </div>
  );
}

export function KimisenApplyForm({ refCode }: { refCode?: string }) {
  const router = useRouter();
  const locale = useLocale();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const needsSchedule = form.requests.some((r) => REQUESTS_NEEDING_SCHEDULE.includes(r));

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.school.trim()) next.school = '塾名・校舎名をご記入ください';
    if (!form.name.trim()) next.name = 'ご担当者名をご記入ください';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'メールアドレスを正しくご記入ください';
    if (form.requests.length === 0) next.requests = 'ご希望を1つ以上お選びください';
    if (needsSchedule) {
      if (form.noSlotAvailable ? !form.scheduleCustom.trim() : form.scheduleSlots.length === 0)
        next.scheduleSlots = '面談の日時を1つ以上お選びいただくか、ご希望の日時をご記入ください';
    }
    if (!form.privacy) next.privacy = 'プライバシーポリシーへの同意が必要です';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setFailed(false);
    try {
      const res = await fetch('/api/contact/kimisen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          scheduleSlots: needsSchedule && !form.noSlotAvailable ? form.scheduleSlots : [],
          scheduleCustom: needsSchedule && form.noSlotAvailable ? form.scheduleCustom : '',
          noSlotAvailable: needsSchedule && form.noSlotAvailable,
          ...(refCode ? { ref: refCode } : {}),
        }),
      });
      if (res.ok) {
        router.push(`/${locale}/contact/complete`);
        return;
      }
      setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  const Error = ({ field }: { field: keyof FormState }) =>
    errors[field] ? <p className="mt-2 text-sm text-red-500">{errors[field]}</p> : null;

  const textField = (
    field: 'school' | 'name' | 'position' | 'phone' | 'email',
    label: string,
    required: boolean,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label htmlFor={`kimisen-${field}`} className="flex items-center text-sm font-bold text-blue mb-2">
        {label} <Badge required={required} />
      </label>
      <input
        id={`kimisen-${field}`}
        value={form[field]}
        onChange={(e) => set(field, e.target.value)}
        className={inputClass}
        {...props}
      />
      <Error field={field} />
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {textField('school', '塾名・校舎名', true, { autoComplete: 'organization' })}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {textField('name', 'ご担当者名', true, { autoComplete: 'name' })}
        {textField('position', '役職', false, { autoComplete: 'organization-title' })}
      </div>
      {textField('phone', 'お電話番号', false, { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
      {textField('email', 'メールアドレス', true, { type: 'email', autoComplete: 'email', inputMode: 'email' })}

      <fieldset>
        <legend className="flex items-center text-sm font-bold text-blue mb-3">
          対象の学年 <Badge />
        </legend>
        <CheckboxList name="grades" options={KIMISEN_GRADES} selected={form.grades} onChange={(v) => set('grades', v)} />
      </fieldset>

      <fieldset>
        <legend className="flex items-center text-sm font-bold text-blue mb-3">
          ご希望 <Badge required />
        </legend>
        <CheckboxList
          name="requests"
          options={KIMISEN_REQUESTS}
          selected={form.requests}
          onChange={(v) => set('requests', v)}
        />
        <Error field="requests" />
      </fieldset>

      {needsSchedule && (
        <fieldset>
          <legend className="flex items-center text-sm font-bold text-blue mb-1">
            面談のご希望日時 <Badge required />
          </legend>
          <p className="text-sm text-gray-500 mb-4">
            面談は30分ほどで、料金はかかりません。日時が決まりましたら、メールでお知らせします。
          </p>
          <SlotPicker
            selected={form.scheduleSlots}
            onChange={(v) => set('scheduleSlots', v)}
            noSlotAvailable={form.noSlotAvailable}
            onNoSlotAvailableChange={(v) => set('noSlotAvailable', v)}
            custom={form.scheduleCustom}
            onCustomChange={(v) => set('scheduleCustom', v)}
          />
          <Error field="scheduleSlots" />
        </fieldset>
      )}

      <div>
        <label htmlFor="kimisen-message" className="flex items-center text-sm font-bold text-blue mb-2">
          ご質問など <Badge />
        </label>
        <textarea
          id="kimisen-message"
          rows={5}
          maxLength={2000}
          value={form.message}
          onChange={(e) => set('message', e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.privacy}
            onChange={(e) => set('privacy', e.target.checked)}
            className="mt-1 w-4 h-4 rounded border-gray-300 accent-pink cursor-pointer"
          />
          <span className="text-sm text-text">
            <Link
              href={`/${locale}/legal/privacy-policy#contact-form`}
              className="underline underline-offset-2 text-blue hover:text-pink"
              target="_blank"
              rel="noopener noreferrer"
            >
              プライバシーポリシー
            </Link>
            に同意します
            <Badge required />
          </span>
        </label>
        <Error field="privacy" />
        <p className="mt-3 text-xs text-gray-500">
          ご記入いただいた情報は、キミセンのご案内とご連絡のためにのみ使用いたします。
        </p>
      </div>

      {failed && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-sm">
          送信できませんでした。時間をおいてもう一度お試しいただくか、お電話（03-6820-9037）でお申し込みください。
        </div>
      )}

      <div className="pt-4 flex justify-center">
        <CTAButton type="submit" variant="solid" className="text-lg min-w-[200px]" disabled={submitting}>
          {submitting ? '送信しています…' : '申し込む'}
        </CTAButton>
      </div>
    </form>
  );
}
