import type { Ace } from 'ace-builds';

type TRendererLayout = {
  gutterWidth: number;
  $padding: number;
  scrollBarV: { getWidth: () => number };
};

export function getEditorFitWidth(editor: Ace.Editor): number | null {
  const renderer = editor.renderer as Ace.VirtualRenderer & TRendererLayout;
  if (!renderer.characterWidth) return null;

  const longestLine = Math.ceil(editor.session.getScreenWidth() * renderer.characterWidth);

  const { gutterWidth, $padding: padding, scrollBarV } = renderer;

  return Math.ceil(gutterWidth) + longestLine + 2 * padding + scrollBarV.getWidth();
}
