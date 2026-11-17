import {
  CSSProperties, useEffect, useLayoutEffect, useRef, useState,
} from 'react';
import { flushSync } from 'react-dom';
import type { Ace } from 'ace-builds';

import { getEditorFitWidth } from './utils/getEditorFitWidth';

type TParams = {
  value: string;
  isOpen?: boolean;
};

export default function useCodeEditorFitWidth(params: TParams) {
  const { value, isOpen = true } = params;

  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<Ace.Editor | null>(null);
  const [fitWidth, setFitWidth] = useState<number | null>(null);
  const [isAnimated, setIsAnimated] = useState(false);

  const readFitWidth = () => {
    const container = containerRef.current;
    const editor = editorRef.current;
    const editorWidth = editor && getEditorFitWidth(editor);
    if (!container || !editor || !editorWidth || !editor.container.offsetWidth) return null;

    return Math.ceil(editorWidth + container.offsetWidth - editor.container.offsetWidth);
  };

  const measureFitWidth = () => {
    const width = readFitWidth();
    if (width) setFitWidth(width);
  };

  const renderAndReadFitWidth = () => {
    const renderer = editorRef.current?.renderer;
    if (!renderer) return null;

    renderer.updateFontSize();
    renderer.updateFull(true);

    return readFitWidth();
  };

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const observer = new ResizeObserver(() => {
      const width = renderAndReadFitWidth();
      if (!width) return;

      observer.disconnect();
      flushSync(() => setFitWidth(width));
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const width = renderAndReadFitWidth();
    if (width) setFitWidth(width);
  }, [value, isOpen]);

  useLayoutEffect(() => {
    if (fitWidth !== null) editorRef.current?.resize(true);
  }, [fitWidth]);

  useEffect(() => {
    const container = containerRef.current;
    if (fitWidth === null || !container) return;

    // style the measured width first, otherwise a width transition animates it from the fallback
    getComputedStyle(container).getPropertyValue('width');
    setIsAnimated(true);
  }, [fitWidth]);

  const onEditorLoad = (editor: Ace.Editor) => {
    editorRef.current = editor;
    editor.renderer.on('afterRender', measureFitWidth);
    editor.renderer.on('changeCharacterSize', measureFitWidth);
  };

  const style = fitWidth
    ? { '--code-editor-fit-width': `${fitWidth}px` } as CSSProperties
    : undefined;

  return {
    containerRef, editorRef, style, isAnimated, onEditorLoad,
  };
}
