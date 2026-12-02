import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createContactInquiry } from '@/lib/firebase/admin';
import { sendAdminNotificationEmail, sendAutoReplyEmail } from '@/lib/email';

/**
 * POST /api/contact/kimisen
 *
 * キミセン先行導入の面談お申し込み（app/[locale]/contact/kimisen）。
 * お問い合わせと同じ contacts コレクションに種別「kimisen」で保存する。
 * 希望日時は【希望日時】行に入れる。管理画面はこの行を読んで日程を確定する。
 */

const schema = z.object({
  school: z.string().trim().min(1).max(200),
  name: z.string().trim().min(1).max(100),
  position: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().email(),
  grades: z.array(z.string().max(20)).max(10),
  requests: z.array(z.string().max(50)).min(1).max(10),
  scheduleSlots: z.array(z.string().max(40)).max(3),
  noSlotAvailable: z.boolean().optional(),
  scheduleCustom: z.string().max(300).optional(),
  message: z.string().max(2000).optional(),
  privacy: z.boolean().refine((v) => v === true),
  ref: z.string().max(40).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const data = schema.parse(await request.json());

    const schedule = data.noSlotAvailable
      ? data.scheduleCustom?.trim()
        ? `候補なし: ${data.scheduleCustom.trim()}`
        : ''
      : data.scheduleSlots.join(' / ');

    const lines = [
      `【塾名・校舎名】${data.school}`,
      ...(data.position ? [`【役職】${data.position}`] : []),
      `【対象の学年】${data.grades.join('、') || '未入力'}`,
      `【ご希望】${data.requests.join('、')}`,
      ...(schedule ? [`【希望日時】${schedule}`] : []),
      ...(data.ref ? [`【経路】${data.ref}`] : []),
      '',
      data.message?.trim() || '（ご質問などはありません）',
    ];

    const contactData = {
      name: data.name,
      email: data.email,
      company: data.school,
      ...(data.phone ? { phone: data.phone } : {}),
      inquiryType: 'kimisen',
      message: lines.join('\n'),
    };

    const saved = await createContactInquiry({
      ...contactData,
      ...(data.ref ? { attribution: { ref: data.ref } } : {}),
    });
    console.log('[KimisenApply] Firestore saved:', saved.id);

    const [adminResult, autoReplyResult] = await Promise.allSettled([
      sendAdminNotificationEmail(contactData),
      sendAutoReplyEmail(contactData),
    ]);
    if (adminResult.status === 'rejected') {
      console.error('[KimisenApply] Admin notification failed:', adminResult.reason);
    }
    if (autoReplyResult.status === 'rejected') {
      console.error('[KimisenApply] Auto-reply failed:', autoReplyResult.reason);
    }

    return NextResponse.json({ message: 'お申し込みを受け付けました。' }, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容に不備があります。', details: error.errors }, { status: 400 });
    }
    console.error(
      '[KimisenApply] Unhandled error:',
      error instanceof Error ? { message: error.message, stack: error.stack } : error,
    );
    return NextResponse.json({ error: '送信に失敗しました。' }, { status: 500 });
  }
}
