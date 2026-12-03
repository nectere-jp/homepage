import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createContactInquiry } from '@/lib/firebase/admin';
import { sendAdminNotificationEmail, sendAutoReplyEmail } from '@/lib/email';

/**
 * POST /api/contact/kimisen
 *
 * キミセン先行導入の面談お申し込み（app/[locale]/contact/kimisen）。
 * お問い合わせと同じ contacts コレクションに種別「kimisen」で保存する。
 * 面談の日時はフォームでは聞かず、申し込みのあとに弊社から候補を出す。
 */

const schema = z.object({
  school: z.string().trim().min(1).max(200),
  name: z.string().trim().min(1).max(100),
  position: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().email(),
  grades: z.array(z.string().max(20)).max(10),
  requests: z.array(z.string().max(50)).max(10),
  message: z.string().max(2000).optional(),
  privacy: z.boolean().refine((v) => v === true),
  ref: z.string().max(40).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const data = schema.parse(await request.json());

    // 本文には用紙の全項目と ref（DMのQRコードからなら dm）をそのまま並べる
    const lines = [
      `【塾名・校舎名】${data.school}`,
      `【ご担当者名】${data.name}`,
      `【役職】${data.position || '未記入'}`,
      `【お電話番号】${data.phone || '未記入'}`,
      `【メールアドレス】${data.email}`,
      `【対象の学年】${data.grades.join('、') || '未選択'}`,
      `【ご希望】${data.requests.join('、') || '未選択'}`,
      `【ご質問など】`,
      data.message?.trim() || '未記入',
      '',
      `【ref】${data.ref || '（なし）'}`,
    ];

    const contactData = {
      name: data.name,
      email: data.email,
      company: data.school,
      ...(data.phone ? { phone: data.phone } : {}),
      inquiryType: 'kimisen',
      message: lines.join('\n'),
    };

    const saved = await createContactInquiry(contactData);
    console.log('[KimisenApply] Firestore saved:', saved.id);

    const [adminResult, autoReplyResult] = await Promise.allSettled([
      sendAdminNotificationEmail(contactData, {
        subject: `【キミセン】面談のお申し込み - ${data.school}`,
      }),
      // このフォームからの送信だけ面談申し込みの文面にする（/contact でキミセン種別を選んだ人は今までどおり）
      sendAutoReplyEmail(contactData, { variant: 'kimisenConsultation' }),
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
