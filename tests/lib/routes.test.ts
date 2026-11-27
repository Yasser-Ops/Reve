import { describe, expect, it } from 'vitest';
import { PREVIEW_VIEW, VIEW_PARAM, adminRoutes } from '@/lib/routes';

describe('adminRoutes.preview', () => {
  it('is the bare render the editor iframe loads when no view is given', () => {
    expect(adminRoutes.preview('inv-1')).toBe('/admin/preview/inv-1');
  });

  it('carries the framing in ?view= when one is given', () => {
    expect(adminRoutes.preview('inv-1', PREVIEW_VIEW.PHONE)).toBe(
      `/admin/preview/inv-1?${VIEW_PARAM}=${PREVIEW_VIEW.PHONE}`,
    );
    expect(adminRoutes.preview('inv-1', PREVIEW_VIEW.FULL)).toBe(
      `/admin/preview/inv-1?${VIEW_PARAM}=${PREVIEW_VIEW.FULL}`,
    );
  });
});
