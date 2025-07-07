"use client";

import Editor from "@monaco-editor/react";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function MonacoEditorWrapper({ value, onChange }: Props) {
  return (
    <div className="w-full h-max">
      <Editor
        height="100%"
        defaultLanguage="typescript"
        value={value}
        onChange={(v) => onChange(v || "")}
        theme="high-contrast"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false,
          wordWrap: "on",
        }}
      />
    </div>
  );
}
