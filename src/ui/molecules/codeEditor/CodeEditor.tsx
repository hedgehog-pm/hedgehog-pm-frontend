import React from 'react';
import AceEditor, { IAceEditorProps } from 'react-ace';
import { observer } from 'mobx-react-lite';
import clsx from 'clsx';
import type { Ace } from 'ace-builds';

import { CodeEditorMode } from 'domain/programming-language/enums/CodeEditorMode';

import { useStore } from 'stores/MobxStoreProvider';

import classes from './CodeEditor.module.scss';

import 'ace-builds/src-noconflict/ace';

import 'ace-builds/src-noconflict/mode-c_cpp';
import 'ace-builds/src-noconflict/mode-csharp';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/mode-java';
import 'ace-builds/src-noconflict/mode-sql';
import 'ace-builds/src-noconflict/mode-golang';
import 'ace-builds/src-noconflict/mode-pascal';
import 'ace-builds/src-noconflict/mode-r';
import 'ace-builds/src-noconflict/mode-javascript';
import 'ace-builds/src-noconflict/mode-json';

import 'ace-builds/src-noconflict/theme-github';
import 'ace-builds/src-noconflict/theme-github_dark';
import 'ace-builds/src-noconflict/ext-language_tools';

export interface CodeEditorProps extends IAceEditorProps {
  id?: string;
  pl?: string;
  mode?: CodeEditorMode;
  heightFitContent?: boolean;
  onLoad?: (editor: Ace.Editor) => void;
}

const CodeEditor: React.FC<CodeEditorProps> = (props) => {
  const {
    mode = CodeEditorMode.C_CPP, heightFitContent, className, onLoad, ...restProps
  } = props;

  const { isDarkMode } = useStore().themeStore;

  return (
    <AceEditor
      mode={mode}
      theme={isDarkMode ? 'github_dark' : 'github'}
      editorProps={{ $blockScrolling: true }}
      fontSize={16}
      className={clsx(classes.code_editor, className)}
      {...restProps}
      onLoad={(editor) => {
        // @ts-ignore
        editor.textInput.getElement().id = props.id;
        editor.renderer.setPadding(12);
        editor.renderer.setScrollMargin(24, 24, 0, 0);

        editor.setOptions({
          useWorker: false,
          ...(heightFitContent ? { maxLines: editor.session.getLength() } : {}),
        });

        onLoad?.(editor);
      }}
    />
  );
};

export default observer(CodeEditor);
