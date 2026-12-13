'use client';
import { useEffect } from 'react';
import markup from '@/lib/editor/markup';
import { initEditor } from '@/lib/editor/editor';

// 편집기 뼈대는 React가 건드리지 않는다. 편집기 코드가 id로 찾아 직접 그린다
export default function EditorApp() {
  useEffect(() => { initEditor(); }, []);
  return <div className="ed-host" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: markup }} />;
}
