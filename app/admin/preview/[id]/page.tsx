import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { userAgent } from 'next/server';
import { z } from 'zod';
import { LIVE_TABLE, LiveRefresh } from '@/components/LiveRefresh';
import { DraftRender } from '@/components/invitation/DraftRender';
import { getTemplateEntry } from '@/components/invitation/registry';
import { PreviewViews } from '@/components/portal/PreviewViews';
import { getInvitationForEditor } from '@/lib/admin/invitations';
import { requireAdmin } from '@/lib/auth/guards';
import { parsePreviewView } from '@/lib/portal/preview-view';
import { fillPlaceholders } from '@/lib/schemas/content/placeholders';
import { VIEW_PARAM } from '@/lib/routes';

export const metadata = { robots: { index: false, follow: false } };

const INCOMPLETE_MESSAGE =
  'The content is not complete for this design yet. Save it on the left to see it here.';

/**
 * The draft, rendered exactly as a guest will see it, and deliberately
 * OUTSIDE AppSurface: shadcn's base styles would repaint the design.
 *
 * TWO MODES, CHOSEN BY `?view=`.
 *
 * Without it the render is bare: that is the editor's side-by-side iframe,
 * which reloads itself after each save and has no room for a phone.
 *
 * With it (`phone` or `full`) the draft is framed the way the client's portal
 * frames it: inside the shared phone with the design's real envelope, or
 * filling the window, with the same switcher. This is the page to test a
 * design on, envelope and all, without signing in as the client. It
 * re-renders in place when the invitation is saved.
 */
export default async function DraftPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();

  const invitation = await getInvitationForEditor(id.data);
  const design = invitation ? getTemplateEntry(invitation.template_slug) : undefined;
  if (!invitation || !design) notFound();

  const draft = (
    <DraftRender
      content={invitation.content}
      entitlements={invitation.entitlements}
      incompleteMessage={INCOMPLETE_MESSAGE}
      templateSlug={invitation.template_slug}
      theme={invitation.theme}
    />
  );

  const requested = parsePreviewView((await searchParams)[VIEW_PARAM]);
  /* A draft nothing can stand in for shows DraftRender's message, not a phone. */
  const renderable = fillPlaceholders(design.schema, invitation.content) !== null;
  if (!requested || !renderable) return draft;

  /* Only a first-paint guess; the switcher corrects it from the real viewport. */
  const wideGuess = userAgent({ headers: await headers() }).device.type !== 'mobile';

  return (
    <>
      <LiveRefresh tables={[LIVE_TABLE.INVITATIONS]} />
      <PreviewViews
        requested={requested}
        templateSlug={invitation.template_slug}
        wideGuess={wideGuess}
      >
        {draft}
      </PreviewViews>
    </>
  );
}
