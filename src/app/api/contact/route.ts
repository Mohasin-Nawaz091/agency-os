import { NextResponse } from 'next/server';
import { z } from 'zod';

const ContactSubmissionSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid work email').max(120),
  organization: z.string().trim().max(100).optional(),
  whatsapp: z.string().trim().max(32).optional(),
  role: z.enum(['Founder', 'Agency', 'Studio']),
  topic: z.enum(['Demo', 'Custom Agents', 'Enterprise']),
  message: z.string().trim().min(8, 'Please include a short note about what you are building').max(1500),
  website: z.string().max(0).optional(), // Honeypot anti-spam trap
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  // Silent drop if honeypot field was filled by an automated bot
  if (body && typeof body.website === 'string' && body.website.length > 0) {
    return NextResponse.json({ ok: true, referenceId: 'filtered' });
  }

  const parsed = ContactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check your form details' },
      { status: 400 }
    );
  }

  const referenceId = `AOS-${Date.now().toString(36).toUpperCase()}`;

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      summary: `Thank you, ${parsed.data.name}. Your ${parsed.data.topic.toLowerCase()} inquiry (${referenceId}) has been recorded.`,
    },
    { status: 201 }
  );
}
