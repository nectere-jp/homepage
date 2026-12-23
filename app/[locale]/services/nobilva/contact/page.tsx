"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

/**
 * Nobilva 専用の質問フォーム。
 *
 * 記事の LINE カードの横の「フォームで質問する」とサービスページのフォームのリンクの行き先
 * （lib/constants.ts の NOBILVA_CONTACT_FORM_PATH）。Nectere 全体のお問い合わせ（/ja/contact）は
 * 会社名の欄や翻訳・制作の種別が並ぶので、保護者・生徒向けにこのページを分けた。
 *
 * 送信先は既存の /api/contact。inquiryType は nobilva、company と phone は空にして、
 * 送る人・学年・部活やクラブチーム・送信元（?from の値）を message の先頭に書き込む。
 */

const SENDER_OPTIONS = ["保護者", "生徒本人"] as const;
const GRADE_OPTIONS = ["小6", "中1", "中2", "中3", "高1", "高2", "高3"] as const;
const CLUB_OPTIONS = [
  "野球",
  "ほかのスポーツ",
  "スポーツ以外の部活",
  "部活やクラブチームはしていない",
] as const;

const MIN_QUESTION_LENGTH = 5;

interface FormState {
  name: string;
  email: string;
  sender: string;
  grade: string;
  club: string;
  question: string;
  privacy: boolean;
}

type Errors = Partial<Record<keyof FormState, string>>;

const initialState: FormState = {
  name: "",
  email: "",
  sender: "",
  grade: "",
  club: "",
  question: "",
  privacy: false,
};

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "お名前を入力してください";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()))
    e.email = "メールアドレスを正しく入力してください";
  if (!f.sender) e.sender = "送る人を選んでください";
  if (!f.grade) e.grade = "学年を選んでください";
  if (!f.club) e.club = "部活・クラブチームを選んでください";
  if (f.question.trim().length < MIN_QUESTION_LENGTH)
    e.question = `聞きたいことを${MIN_QUESTION_LENGTH}文字以上で書いてください`;
  if (!f.privacy) e.privacy = "プライバシーポリシーに同意してください";
  return e;
}

/** /api/contact の message に入れる文字列。管理者通知と自動返信にこのまま載る */
function buildMessage(f: FormState, from: string): string {
  return [
    "[Nobilva質問フォーム]",
    `送る人: ${f.sender}`,
    `学年: ${f.grade}`,
    `部活・クラブチーム: ${f.club}`,
    `送信元: ${from}`,
    "",
    f.question.trim(),
  ].join("\n");
}

function sendGaEvent(name: string, params: Record<string, unknown>) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === "function") w.gtag("event", name, params);
}

const inputClass =
  "w-full border border-gray-300 bg-white px-4 py-3 text-base text-[#2D2D2D] focus:border-[#ee741a] focus:outline-none focus:ring-2 focus:ring-[#ee741a]/25";

function Required() {
  return (
    <span className="ml-2 inline-block bg-[#ee741a] px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
      必須
    </span>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-sm text-red-600">{message}</p>;
}

function NobilvaContactForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from")?.trim() || "direct";

  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [sendError, setSendError] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      document.getElementById(`field-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    setSendError(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          company: "",
          phone: "",
          inquiryType: "nobilva",
          message: buildMessage(form, from),
          privacy: true,
          locale: "ja",
        }),
      });
      if (!res.ok) {
        setSendError(true);
        return;
      }
      sendGaEvent("nobilva_form_submit", { from });
      router.push("/ja/contact/complete");
    } catch {
      setSendError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7">
      <div id="field-name">
        <label htmlFor="nc-name" className="mb-2 flex items-center text-sm font-bold text-[#2D2D2D]">
          お名前 <Required />
        </label>
        <input
          id="nc-name"
          type="text"
          autoComplete="name"
          placeholder="ニックネームでもかまいません"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className={inputClass}
        />
        <FieldError message={errors.name} />
      </div>

      <div id="field-email">
        <label htmlFor="nc-email" className="mb-2 flex items-center text-sm font-bold text-[#2D2D2D]">
          メールアドレス <Required />
        </label>
        <input
          id="nc-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className={inputClass}
        />
        <FieldError message={errors.email} />
      </div>

      <fieldset id="field-sender">
        <legend className="mb-2 flex items-center text-sm font-bold text-[#2D2D2D]">
          送る人 <Required />
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {SENDER_OPTIONS.map((opt) => (
            <label
              key={opt}
              className={`flex cursor-pointer items-center gap-2 border px-4 py-3 text-base transition-colors ${
                form.sender === opt
                  ? "border-[#ee741a] bg-[#fef9e7] font-bold text-[#2D2D2D]"
                  : "border-gray-300 bg-white text-[#2D2D2D] hover:border-[#ee741a]/60"
              }`}
            >
              <input
                type="radio"
                name="sender"
                value={opt}
                checked={form.sender === opt}
                onChange={() => update("sender", opt)}
                className="h-4 w-4 accent-[#ee741a]"
              />
              {opt}
            </label>
          ))}
        </div>
        <FieldError message={errors.sender} />
      </fieldset>

      <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
        <div id="field-grade">
          <label htmlFor="nc-grade" className="mb-2 flex items-center text-sm font-bold text-[#2D2D2D]">
            学年 <Required />
          </label>
          <select
            id="nc-grade"
            value={form.grade}
            onChange={(e) => update("grade", e.target.value)}
            className={inputClass}
          >
            <option value="">選んでください</option>
            {GRADE_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <FieldError message={errors.grade} />
        </div>

        <div id="field-club">
          <label htmlFor="nc-club" className="mb-2 flex items-center text-sm font-bold text-[#2D2D2D]">
            部活・クラブチーム <Required />
          </label>
          <select
            id="nc-club"
            value={form.club}
            onChange={(e) => update("club", e.target.value)}
            className={inputClass}
          >
            <option value="">選んでください</option>
            {CLUB_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <FieldError message={errors.club} />
        </div>
      </div>

      <div id="field-question">
        <label htmlFor="nc-question" className="mb-2 flex items-center text-sm font-bold text-[#2D2D2D]">
          聞きたいこと <Required />
        </label>
        <textarea
          id="nc-question"
          rows={6}
          value={form.question}
          onChange={(e) => update("question", e.target.value)}
          className={inputClass}
        />
        <FieldError message={errors.question} />
      </div>

      <div id="field-privacy">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={form.privacy}
            onChange={(e) => update("privacy", e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#ee741a]"
          />
          <span className="text-sm text-[#2D2D2D]">
            {/* 既存の ContactForm（messages/ja.json の contact.form.privacy）と同じ文面とリンク */}
            <Link
              href="/ja/legal/privacy-policy#contact-form"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[#ee741a]"
            >
              プライバシーポリシー
            </Link>
            に同意する
            <Required />
          </span>
        </label>
        <FieldError message={errors.privacy} />
      </div>

      {sendError && (
        <p className="border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          送信できませんでした。時間をおいて、もう一度お試しください。
        </p>
      )}

      <div className="flex justify-center pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="min-w-[220px] bg-[#ee741a] px-8 py-4 text-lg font-black text-white shadow-md transition-colors hover:bg-[#d9650f] disabled:opacity-60"
        >
          {submitting ? "送信中…" : "送信する"}
        </button>
      </div>
    </form>
  );
}

export default function NobilvaContactPage() {
  return (
    <div className="min-h-screen bg-white pb-16 pt-28 md:pb-24 md:pt-36">
      <div className="mx-auto max-w-2xl px-5">
        <h1 className="border-l-8 border-[#f6ce4a] pl-4 text-2xl font-black leading-tight text-[#2D2D2D] md:text-3xl">
          Nobilvaへの質問フォーム
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#2D2D2D]">
          勉強や進路、サービスについて聞きたいことを送ってください。24時間以内にメールでお返事します（土日祝日にいただいた分は翌営業日以降になります）。保護者の方からでも、生徒本人からでも受け付けています。
        </p>
        <div className="mt-10">
          <Suspense fallback={<div className="h-[600px]" />}>
            <NobilvaContactForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
