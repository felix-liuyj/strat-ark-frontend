import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { useT } from "@/i18n/i18n";
import { CloseIcon, ToastIcon, ToneIcon } from "@/ui/icons";
import type { ToastType } from "@/ui/icons";
import type { ConfirmOptions, ModalButton, ModalOptions, ToastItem, UIApi } from "@/ui/types";

const reduceMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const UIContext = createContext<UIApi | null>(null);

export function useUI(): UIApi {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used within <UIProvider>");
  return ctx;
}

interface ActiveModal {
  key: number;
  options: ModalOptions;
}

let toastSeq = 0;

export function UIProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const [modal, setModal] = useState<ActiveModal | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const keyRef = useRef(0);
  const closeRef = useRef<(() => void) | null>(null);

  const openModal = useCallback((options: ModalOptions) => {
    keyRef.current += 1;
    setModal({ key: keyRef.current, options });
  }, []);

  const close = useCallback(() => {
    if (closeRef.current) closeRef.current();
    else setModal(null);
  }, []);

  const toast = useCallback((msg: string, type: ToastType = "ok") => {
    toastSeq += 1;
    setToasts((list) => [...list, { id: toastSeq, msg, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const confirm = useCallback(
    (o: ConfirmOptions) => {
      openModal({
        title: o.title,
        subtitle: o.subtitle,
        content: o.body,
        size: "md",
        tone: o.danger ? "danger" : o.tone ?? "warn",
        buttons: [
          { label: o.cancelText ?? t("common.cancel") },
          {
            label: o.okText ?? t("common.confirm"),
            primary: !o.danger,
            danger: o.danger,
            onClick: () => {
              const result = o.onConfirm?.();
              const notify = () => { if (o.toast) toast(o.toast, o.danger ? "danger" : "ok"); };
              if (result instanceof Promise) return result.then(notify);
              notify();
            },
          },
        ],
      });
    },
    [openModal, t, toast],
  );

  const api = useMemo<UIApi>(() => ({ modal: openModal, confirm, toast, close }), [openModal, confirm, toast, close]);

  return (
    <UIContext.Provider value={api}>
      {children}
      {createPortal(
        <>
          {modal && (
            <ModalView
              key={modal.key}
              options={modal.options}
              closeApiRef={closeRef}
              onDismiss={() => setModal(null)}
            />
          )}
          <div className="sa-toasts" id="saToasts">
            {toasts.map((t) => (
              <ToastView key={t.id} item={t} onRemove={removeToast} />
            ))}
          </div>
        </>,
        document.body,
      )}
    </UIContext.Provider>
  );
}

function ModalView({
  options,
  closeApiRef,
  onDismiss,
}: {
  options: ModalOptions;
  closeApiRef: MutableRefObject<(() => void) | null>;
  onDismiss: () => void;
}) {
  const t = useT();
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const busy = useRef(false);
  const [pending, setPending] = useState(false);

  const playClose = useCallback(() => {
    if (closingRef.current || busy.current) return;
    closingRef.current = true;
    const bd = backdropRef.current;
    const dg = dialogRef.current;
    if (!reduceMotion() && bd && dg) {
      gsap.to(dg, { y: 10, opacity: 0, scale: 0.98, duration: 0.18, ease: "power2.in" });
      gsap.to(bd, { opacity: 0, duration: 0.2, onComplete: onDismiss });
    } else {
      onDismiss();
    }
  }, [onDismiss]);

  useEffect(() => {
    closeApiRef.current = playClose;
    return () => {
      if (closeApiRef.current === playClose) closeApiRef.current = null;
    };
  }, [closeApiRef, playClose]);

  useLayoutEffect(() => {
    const bd = backdropRef.current;
    const dg = dialogRef.current;
    if (!reduceMotion() && bd && dg) {
      gsap.fromTo(bd, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      gsap.fromTo(dg, { y: 16, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.32, ease: "power3.out" });
    }
    const focusable = dg?.querySelector<HTMLElement>("input,select,textarea");
    if (focusable) {
      const t = setTimeout(() => {
        try {
          focusable.focus();
        } catch {
          /* ignore */
        }
      }, 80);
      return () => clearTimeout(t);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") playClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [playClose]);

  const handleButton = (b: ModalButton) => {
    if (busy.current || closingRef.current) return;
    const result = b.onClick?.();
    if (!(result instanceof Promise)) {
      if (result !== false) playClose();
      return;
    }
    busy.current = true;
    setPending(true);
    const finish = (close: boolean) => {
      busy.current = false;
      setPending(false);
      if (close) playClose();
    };
    result.then((value) => finish(value !== false), () => finish(false));
  };

  const tone = options.tone ?? "brand";
  const buttons = options.buttons ?? [{ label: t("common.confirm"), primary: true }];

  return (
    <div
      className="sa-modal-backdrop open"
      ref={backdropRef}
      onMouseDown={(e) => {
        if (e.target === backdropRef.current) playClose();
      }}
    >
      <div className={`sa-modal ${options.size === "lg" ? "sa-modal-lg" : ""}`} role="dialog" aria-modal="true" ref={dialogRef}>
        <div className="sa-modal-head">
          {!options.noIcon && (
            <div className={`sa-modal-ic ${tone}`}>
              {options.icon ?? <ToneIcon tone={tone} />}
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3>{options.title}</h3>
            {options.subtitle && <div className="sa-modal-sub">{options.subtitle}</div>}
          </div>
          <button className="sa-modal-close" disabled={pending} aria-label={t("a11y.close")} onClick={playClose}>
            <CloseIcon />
          </button>
        </div>
        {options.content != null && <div className="sa-modal-body" ref={(node) => { if (node) node.inert = pending; }}>{options.content}</div>}
        <div className="sa-modal-foot">
          {buttons.map((b, i) => (
            <button
              key={i}
              className={`btn btn-sm ${b.danger ? "btn-danger" : b.primary ? "btn-primary" : "btn-ghost"}`}
              disabled={pending} aria-busy={pending && (b.primary || b.danger)}
              onClick={() => handleButton(b)}
            >
              {pending && (b.primary || b.danger) ? t("common.loading") : b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ToastView({ item, onRemove }: { item: ToastItem; onRemove: (id: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && !reduceMotion()) gsap.fromTo(el, { x: 26, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: "power3.out" });
    const timer = setTimeout(() => {
      if (ref.current && !reduceMotion()) {
        gsap.to(ref.current, { x: 26, opacity: 0, duration: 0.25, onComplete: () => onRemove(item.id) });
      } else {
        onRemove(item.id);
      }
    }, 2800);
    return () => clearTimeout(timer);
  }, [item.id, onRemove]);

  return (
    <div className={`sa-toast ${item.type}`} ref={ref}>
      <span className="ti">
        <ToastIcon type={item.type} />
      </span>
      <span>{item.msg}</span>
    </div>
  );
}
