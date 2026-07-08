import { useState, type ReactElement, type ReactNode } from 'react';
import { Dialog } from './Dialog';

/**
 * CSF 3 stories for the {@link Dialog} organism.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers. The Storybook catalog runs in Phase 06.
 *
 * Most stories use a small {@link DialogShell} wrapper that holds `open` state
 * + a trigger button + `onClose`, so each story is interactive (per the
 * substep). `Closed` is static (`open={false}` renders nothing). The dialog is
 * portaled to `document.body`, so the dark-theme story relies on the Storybook
 * `ThemeProvider` decorator (Phase 06) to set `data-theme` on the document root
 * (an inline `data-theme` wrapper div does not theme a portaled dialog).
 */

/**
 * Interactive wrapper: a trigger button that opens the dialog, and the dialog
 * itself wired to `open` state + `onClose`.
 */
function DialogShell({
  title,
  closeLabel,
  children,
}: {
  title?: ReactNode;
  closeLabel?: string;
  children?: ReactNode;
}): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open dialog
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title} closeLabel={closeLabel}>
        {children ?? 'Dialog body content.'}
      </Dialog>
    </>
  );
}

export default { component: Dialog };

export const Closed = () => <Dialog open={false} onClose={() => {}} />;

export const Open = () => <DialogShell />;

export const WithTitle = () => <DialogShell title="Confirm action" />;

export const WithCloseButton = () => <DialogShell closeLabel="Dismiss" />;

export const DarkTheme = () => <DialogShell title="Confirm" />;
