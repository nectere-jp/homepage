'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { CTAButton } from '../ui/CTAButton';

/**
 * キミセン先行導入の面談お申し込み・お問い合わせフォーム（質問だけの人も送れる）。
 * 郵送DMの「面談のお申し込み用紙」と同じ項目をそろえている（用紙のQRコードからここに来る）。
 * 送信先は /api/contact/kimisen。お問い合わせ一覧には種別「kimisen」で入る。
 * 送信が終わったら、フォームの場所にお礼と次の連絡の案内を出す（共通の完了ページには移らない）。
 * 面談の日時はここでは聞かず、申し込みのあとに弊社から候補を出す。
 */

export const KIMISEN_GRADES = ['中学生', '高校生', '浪人生'] as const;
export const KIMISEN_REQUESTS = [
  'オンラインで面談したい',
  '塾に来てほしい（東京近郊）',
  'まず電話で話を聞きたい',
  'まずメールで情報がほしい',
  '冬期講習のあとに連絡がほしい',
] as const;

type FormState = {
  school: string;
  name: string;
  position: string;
  phone: string;
  email: string;
  grades: string[];
  requests: string[];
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
  message: '',
  privacy: false,
};

const FIELD_LABELS: Partial<Record<keyof FormState, string>> = {
  school: '塾名・校舎名',
  name: 'ご担当者名',
  email: 'メールアドレス',
  privacy: 'プライバシーポリシーへの同意',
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
  const locale = useLocale();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // 直した項目のエラーは消す（足りない項目の一覧からも外れる）
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const { [key]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.school.trim()) next.school = '塾名・校舎名をご記入ください';
    if (!form.name.trim()) next.name = 'ご担当者名をご記入ください';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'メールアドレスを正しくご記入ください';
    if (!form.privacy) next.privacy = 'プライバシーポリシーへの同意が必要です';
    setErrors(next);
    const first = (Object.keys(FIELD_LABELS) as (keyof FormState)[]).find((k) => next[k]);
    if (first) {
      document.getElementById(`kimisen-${first}`)?.focus();
    }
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
          ref: refCode ?? '',
        }),
      });
      if (res.ok) {
        setDone(true);
        window.scrollTo({ top: 0 });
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

  if (done) {
    return (
      <div role="status" className="p-6 md:p-8 rounded-2xl bg-gray-50 border border-gray-100">
        <p className="text-lg font-bold text-blue mb-3">送信ありがとうございます。</p>
        <p className="text-text leading-relaxed">
          2〜3営業日以内に弊社からご連絡します。面談をご希望の場合は、そのときに候補の日時をお送りします。
        </p>
      </div>
    );
  }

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
          ご希望 <Badge />
        </legend>
        <CheckboxList
          name="requests"
          options={KIMISEN_REQUESTS}
          selected={form.requests}
          onChange={(v) => set('requests', v)}
        />
      </fieldset>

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
            id="kimisen-privacy"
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

      {Object.keys(errors).length > 0 && (
        <div role="alert" className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-sm">
          入力が足りない項目があります：
          {(Object.keys(FIELD_LABELS) as (keyof FormState)[])
            .filter((k) => errors[k])
            .map((k) => FIELD_LABELS[k])
            .join('、')}
        </div>
      )}

      {failed && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-sm">
          送信できませんでした。時間をおいて、もう一度お試しください。
        </div>
      )}

      <div className="pt-4 flex justify-center">
        <CTAButton type="submit" variant="solid" className="text-lg min-w-[200px]" disabled={submitting}>
          {submitting ? '送信しています…' : '送信する'}
        </CTAButton>
      </div>
    </form>
  );
}
