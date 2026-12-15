import { Check, ChevronRight, Code2, Component, Files, Frame, GitBranch, Layers, MousePointer2, Play, Search, Settings, Terminal, Type } from 'lucide-react'

const CODE = [
  <><span className="code-purple">import</span> {'{ motion }'} <span className="code-purple">from</span> <span className="code-green">'framer-motion'</span></>,
  <><span className="code-purple">import</span> {'{ Button }'} <span className="code-purple">from</span> <span className="code-green">'@/components/ui'</span></>,
  <>&nbsp;</>,
  <><span className="code-purple">export default function</span> <span className="code-yellow">Welcome</span>() {'{'}</>,
  <>  <span className="code-purple">return</span> (</>,
  <>    {'<'}<span className="code-blue">motion.section</span></>,
  <>      <span className="code-blue">initial</span>={'{{'} opacity: <span className="code-orange">0</span> {'}}'}</>,
  <>      <span className="code-blue">animate</span>={'{{'} opacity: <span className="code-orange">1</span> {'}}'}</>,
  <>    {'>'}</>,
  <>      {'<'}<span className="code-blue">h1</span>{'>'}Make room for better.{'</'}<span className="code-blue">h1</span>{'>'}</>,
  <>      {'<'}<span className="code-blue">Button</span>{'>'}Let’s build it{'</'}<span className="code-blue">Button</span>{'>'}</>,
  <>    {'</'}<span className="code-blue">motion.section</span>{'>'}</>,
  <>  )</>,
  <>{'}'}</>,
]

export default function IntroWorkspaces({ kind, step }: { kind: 'design' | 'code'; step: number }) {
  const design = kind === 'design'
  return (
    <div className={`intro-workbench ${design ? 'workbench-figma' : 'workbench-code'}`} role="img" aria-label={design ? 'Figma workspace with layers, a selected welcome card, and design properties' : 'VS Code workspace showing a React component and a successful local build'}>
      <div aria-hidden="true">
        <div className="workbench-titlebar">
          <div className="workbench-dots"><i /><i /><i /></div>
          <span>{design ? 'Portfolio / Design system' : 'portfolio — Visual Studio Code'}</span>
          {design ? <span className="workbench-share">Share</span> : <Code2 size={12} />}
        </div>
        {design ? (
          <>
            <div className="figma-toolbar"><span className="figma-mark"><i /><i /><i /><i /><i /></span><span className="figma-selected-tool"><MousePointer2 size={13} /></span><Frame size={13} /><Type size={13} /><Component size={13} /><span className="figma-toolbar-right"><Play size={11} />100%</span></div>
            <div className="figma-workspace">
              <aside className="figma-layers"><strong>Layers <span>Assets</span></strong><p className="figma-page">Pages <span>+</span></p><p>✓ &nbsp; Exploration</p><p className="figma-layer-active"><Frame size={10} /> Welcome</p><p><Layers size={10} /> Content</p><p className="figma-nested"><Type size={10} /> Heading</p><p className="figma-nested"><Component size={10} /> Button</p></aside>
              <div className="figma-canvas">
                <div className="figma-artboard"><span className="figma-frame-name">Welcome / Desktop</span><div className="figma-welcome"><span className="figma-card-eyebrow">A LITTLE THOUGHT. A BIG DIFFERENCE.</span><h3>Make room<br />for better.</h3><p>Thoughtful design.<br />Built for real life.</p><span className="figma-card-button">Let’s build it <ChevronRight size={10} /></span></div><i className="figma-corner corner-tl" /><i className="figma-corner corner-tr" /><i className="figma-corner corner-bl" /><i className="figma-corner corner-br" /><span className="figma-size">320 × 360</span></div>
                <span className="figma-live-cursor"><MousePointer2 size={18} fill="currentColor" /><span>Kshitiz</span></span>
              </div>
              <aside className="figma-properties"><strong>Design <span>Prototype</span></strong><p>Frame</p><div><span>X &nbsp; 120</span><span>Y &nbsp; 80</span></div><div><span>W &nbsp; 320</span><span>H &nbsp; 360</span></div><p>Auto layout <span>+</span></p><div><span>↕ &nbsp; 24</span><span>⌗ &nbsp; 32</span></div><p>Fill <span>−</span></p><div><i className="figma-fill" /> E4EEF8</div><p>Local styles</p><div><Component size={10} /> Portfolio / Primary</div></aside>
            </div>
            <div className="workbench-footer"><span><Component size={10} /> One connected design system</span><span>{step > 0 ? 'All changes saved' : 'Saving…'}</span></div>
          </>
        ) : (
          <>
            <div className="vscode-workspace">
              <aside className="vscode-activity"><Files size={17} /><Search size={17} /><GitBranch size={17} /><Component size={17} /><Settings size={17} className="vscode-settings" /></aside>
              <aside className="vscode-explorer"><strong>EXPLORER</strong><p>⌄ PORTFOLIO</p><p>⌄ &nbsp; src</p><p className="vscode-file-active"> <span>TS</span> Welcome.tsx</p><p> <span>TS</span> App.tsx</p><p> <span className="code-purple">#</span> index.css</p><p>⌄ &nbsp; components</p><p className="vscode-component-file">Button.tsx</p><p className="vscode-component-file">tokens.ts</p><p> {'{}'} package.json</p></aside>
              <div className="vscode-editor"><div className="vscode-tabs"><span><b>TS</b> Welcome.tsx <i>×</i></span><span>index.css</span></div><div className="vscode-breadcrumb">src <ChevronRight size={9} /> Welcome.tsx <ChevronRight size={9} /> Welcome</div><div className="vscode-code">{CODE.map((line, i) => <div key={i} className={i === 10 ? 'vscode-current-line' : ''}><span className="vscode-line-number">{i + 1}</span><code>{line}</code></div>)}</div><div className="vscode-terminal"><div><span>PROBLEMS</span><span className="vscode-terminal-active">TERMINAL</span><Terminal size={10} /></div><p><span className="code-green">❯</span> npm run dev</p><p className="code-green">✓ VITE ready</p><p><span className="code-muted">Local:</span> <span className="code-blue">http://localhost:5173/</span></p><p className="vscode-hmr">{step >= 2 ? '✓ Component updated. Ready to explore.' : 'Connecting design tokens…'}</p></div></div>
            </div>
            <div className="workbench-footer"><span><GitBranch size={10} /> main* <Check size={10} /> 0 errors</span><span>TypeScript React <span className="vscode-status-desktop">UTF-8 · Prettier</span></span></div>
          </>
        )}
      </div>
    </div>
  )
}
