import {
  createElement, SyntheticEvent, CSSProperties, RefObject, MutableRefObject, MouseEvent, FocusEvent,
  useMemo, useLayoutEffect, useRef, useCallback, forwardRef, memo, useState,
} from 'react';
import isEqual from 'lodash-es/isEqual';

function normalizeHtml(str: string): string {
  return str && str.replace(/&nbsp;|\u202F|\u00A0/g, ' ').replace(/<br \/>/g, '<br>');
}

function escapeHtml(str: string): string {
  return str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function readText(el: HTMLElement): string {
  return (el.textContent ?? '').replace(/\u202F|\u00A0/g, ' ');
}

function replaceCaret(el: HTMLElement) {
  const target = document.createTextNode('');
  el.appendChild(target);
  const isTargetFocused = document.activeElement === el;
  if (target !== null && target.nodeValue !== null && isTargetFocused) {
    const sel = window.getSelection();
    if (sel !== null) {
      const range = document.createRange();
      range.setStart(target, target.nodeValue.length);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    if (el instanceof HTMLElement) el.focus();
  }
}

export type ContentEditableEvent = SyntheticEvent<any, Event> & {
  target: { value: string }
};

type Modify<T, R> = Pick<T, Exclude<keyof T, keyof R>> & R;
type DivProps = Modify<JSX.IntrinsicElements['div'], {
  onChange?: ((event: ContentEditableEvent) => void)
}>;

interface Props extends DivProps {
  html: string;
  disabled?: boolean;
  tagName?: string;
  className?: string;
  classNameEditing?: string;
  style?: CSSProperties;
  innerRef?: RefObject<HTMLElement> | ((el: HTMLElement | null) => void);
  plainText?: boolean;
  editOnDoubleClick?: boolean;
  onEditingChange?: (editing: boolean) => void;
}

const ContentEditable = forwardRef<HTMLElement, Props>(({
  tagName = 'div',
  html,
  innerRef,
  disabled = false,
  onChange,
  onBlur,
  onKeyUp,
  onKeyDown,
  children,
  plainText = false,
  editOnDoubleClick = false,
  onEditingChange,
  className,
  classNameEditing,
  ...props
}, forwardedRef) => {
  const markup = plainText ? escapeHtml(html) : html;
  const lastHtmlRef = useRef<string>(html);
  const elementRef = useRef<HTMLElement | null>(null);

  const [isEditing, setIsEditing] = useState(false);

  const getEl = useCallback(() => {
    if (innerRef && typeof innerRef !== 'function') {
      return innerRef.current;
    }
    return elementRef.current;
  }, [innerRef]);

  const refHandler = useCallback((current: HTMLElement | null) => {
    elementRef.current = current;
    if (typeof innerRef === 'function') {
      innerRef(current);
    } else if (innerRef && 'current' in innerRef) {
      (innerRef as MutableRefObject<HTMLElement | null>).current = current;
    }
    if (typeof forwardedRef === 'function') {
      forwardedRef(current);
    } else if (forwardedRef && 'current' in forwardedRef) {
      (forwardedRef as MutableRefObject<HTMLElement | null>).current = current;
    }
  }, [innerRef, forwardedRef]);

  const emitChange = useCallback((originalEvt: SyntheticEvent<any>) => {
    const el = getEl();
    if (!el) return;

    const currentHtml = plainText ? readText(el) : el.innerHTML;
    if (onChange && currentHtml !== lastHtmlRef.current) {
      const evt = {
        ...originalEvt,
        target: {
          value: currentHtml,
        },
      };
      // @ts-ignore
      onChange(evt);
    }
    lastHtmlRef.current = currentHtml;
  }, [onChange, getEl, plainText]);

  useLayoutEffect(() => {
    const el = getEl();
    if (!el) return;

    if (markup !== el.innerHTML) {
      el.innerHTML = markup;
      replaceCaret(el);
    }
    lastHtmlRef.current = html;
  });

  useLayoutEffect(() => {
    if (editOnDoubleClick && isEditing) {
      const el = getEl();
      if (el) {
        el.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(el);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  }, [isEditing, editOnDoubleClick, getEl]);

  const handleDoubleClick = useCallback((e: MouseEvent<any>) => {
    if (editOnDoubleClick && !disabled) {
      setIsEditing(true);
      onEditingChange?.(true);
    }
    if (props.onDoubleClick) {
      props.onDoubleClick(e);
    }
  }, [editOnDoubleClick, disabled, onEditingChange, props.onDoubleClick]);

  const handleBlur = useCallback((e: FocusEvent<any>) => {
    if (editOnDoubleClick) {
      setIsEditing(false);
      onEditingChange?.(false);
      window.getSelection()?.removeAllRanges();
    }
    if (onBlur) {
      onBlur(e);
    } else {
      emitChange(e);
    }
  }, [editOnDoubleClick, onBlur, onEditingChange, emitChange]);

  const handleMouseDown = useCallback((e: MouseEvent<any>) => {
    if (isEditing) {
      e.stopPropagation(); // Prevents React Flow from capturing the click
    }
    if (props.onMouseDown) {
      props.onMouseDown(e);
    }
  }, [isEditing, props.onMouseDown]);

  const shouldUpdate = useMemo(() => {
    const el = getEl();
    if (!el) return true;
    if (normalizeHtml(markup) !== normalizeHtml(el.innerHTML)) return true;
    return false;
  }, [markup, getEl]);

  let contentEditableValue: boolean | 'plaintext-only' = true;
  if (disabled) {
    contentEditableValue = false;
  } else if (editOnDoubleClick && !isEditing) {
    contentEditableValue = false;
  } else if (plainText) {
    contentEditableValue = 'plaintext-only';
  }

  const finalClassName = [
    className,
    isEditing ? classNameEditing : '',
  ].filter(Boolean).join(' ');

  return createElement(
    tagName,
    {
      ...props,
      ref: refHandler,
      className: finalClassName,
      onInput: emitChange,
      onBlur: handleBlur,
      onDoubleClick: handleDoubleClick,
      onMouseDown: handleMouseDown,
      onKeyUp: onKeyUp || emitChange,
      onKeyDown: onKeyDown || emitChange,
      contentEditable: contentEditableValue,
      dangerouslySetInnerHTML: { __html: markup },
    },
    children,
  );
});

export default memo(ContentEditable, (prevProps, nextProps) => (
  prevProps.disabled === nextProps.disabled
  && prevProps.tagName === nextProps.tagName
  && prevProps.className === nextProps.className
  && prevProps.innerRef === nextProps.innerRef
  && prevProps.html === nextProps.html
  && prevProps.editOnDoubleClick === nextProps.editOnDoubleClick
  && isEqual(prevProps.style, nextProps.style)
  && isEqual(prevProps, nextProps)
));
