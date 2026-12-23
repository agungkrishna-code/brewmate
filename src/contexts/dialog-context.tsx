/**
 * App-wide dialogs. Replaces React Native's `Alert`, which draws the plain
 * Android system dialog and ignores the app's type, colours and theme.
 */

import { Dialog, type DialogContent, type DialogTone } from '@/components/common/dialog';
import { useHaptics } from '@/hooks/use-haptics';
import { useTranslation } from '@/hooks/use-language';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type ConfirmOptions = Pick<DialogContent, 'title' | 'message' | 'icon' | 'labelColor'> & {
  confirmLabel: string;
  /** Defaults to "Cancel". */
  cancelLabel?: string;
};

type NotifyOptions = Pick<DialogContent, 'title' | 'message'> & {
  tone: Exclude<DialogTone, 'danger'>;
};

interface DialogContextValue {
  /** Asks before a destructive action. Dismissing the dialog counts as "no". */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** Shows something to read; there is no choice to wait for. */
  notify: (options: NotifyOptions) => void;
}

interface OpenDialog {
  id: number;
  content: DialogContent;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export function DialogProvider({ children }: { children: ReactNode }) {
  const haptics = useHaptics();
  const { t } = useTranslation();
  const [current, setCurrent] = useState<OpenDialog | null>(null);
  const nextId = useRef(0);
  const answerRef = useRef<((confirmed: boolean) => void) | null>(null);

  const open = useCallback((content: DialogContent) => {
    // A dialog that gets replaced was never answered, so it counts as "no".
    answerRef.current?.(false);
    nextId.current += 1;
    setCurrent({ id: nextId.current, content });
    return new Promise<boolean>((resolve) => {
      answerRef.current = resolve;
    });
  }, []);

  const close = useCallback((confirmed: boolean) => {
    const answer = answerRef.current;
    // A second tap while the dialog fades out has nothing left to answer.
    if (!answer) return;
    answerRef.current = null;
    setCurrent(null);
    answer(confirmed);
  }, []);

  const value = useMemo<DialogContextValue>(
    () => ({
      confirm: ({ cancelLabel = t.common.cancel, ...options }) =>
        open({ ...options, cancelLabel, tone: 'danger' }),
      notify: (options) => {
        void open({ ...options, cancelLabel: t.common.close });
      },
    }),
    [open, t]
  );

  return (
    <DialogContext.Provider value={value}>
      {children}
      {current ? (
        <Dialog
          key={current.id}
          {...current.content}
          onConfirm={() => {
            haptics.fire('heavy');
            close(true);
          }}
          onCancel={() => close(false)}
        />
      ) : null}
    </DialogContext.Provider>
  );
}

export function useDialog(): DialogContextValue {
  const context = useContext(DialogContext);
  if (!context) throw new Error('useDialog must be used inside DialogProvider');
  return context;
}
