import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { FileEdit, Eye, SquareSigma, Columns, ArrowLeftRight, Copy, Check, Moon, Sun, Settings2, SlidersHorizontal, Maximize2, Minimize2 } from 'lucide-react';
import 'katex/dist/katex.min.css';

const defaultMarkdown = `可以。建议顺序不要按题号，而是按 ROI：

[
5.3 \\rightarrow 5.4 \\rightarrow 5.5 \\rightarrow 5.6 \\rightarrow 5.10 \\rightarrow 5.9 \\rightarrow 5.1,5.2,5.7,5.8
]

原因是：

5.3 是你刚学的梯度、Hessian 的直接升级。
5.4、5.5、5.6 是链式法则，ROI 很高，计算题很容易考。
5.10 是 Taylor 展开，和模块B直接衔接。
5.9 是水平集和梯度方向，理解型题。
5.1、5.2、5.7、5.8 偏证明，时间紧就最后处理，甚至只背思路。

现在先做 **5.3**。

题目：

[
f(x)=(a^Tx)(b^Tx)
]

其中 $a,b,x$ 都是 $n$ 维向量。求：

[
\\nabla f(x)
]

和 Hessian：

[
F(x)=\\nabla^2 f(x)
]

先理解这个函数。

[
a^Tx
]

是一个数，因为：

[
a^Tx=a_1x_1+a_2x_2+\\cdots+a_nx_n
]

同理：

[
b^Tx=b_1x_1+b_2x_2+\\cdots+b_nx_n
]

所以：

[
f(x)=(a^Tx)(b^Tx)
]

就是两个一次函数相乘，因此整体是一个二次函数。

你可以把它类比成一元：

[
f(x)=(ax)(bx)=abx^2
]

所以它的梯度应该是一次的，Hessian 应该是常数矩阵。

---

先求梯度。

设：

[
u(x)=a^Tx
]

[
v(x)=b^Tx
]

那么：

[
f(x)=u(x)v(x)
]

用乘积法则：

[
\\nabla f(x)=u(x)\\nabla v(x)+v(x)\\nabla u(x)
]

而：

[
\\nabla(a^Tx)=a
]

[
\\nabla(b^Tx)=b
]

所以：

[
\\nabla f(x)=(a^Tx)b+(b^Tx)a
]

这就是 5.3(a) 的答案。

---

再求 Hessian。

从梯度继续求导：

[
\\nabla f(x)=(a^Tx)b+(b^Tx)a
]

先看第一项：

[
(a^Tx)b
]

这里 $b$ 是常向量，$a^Tx$ 是标量。对 $x$ 求导，得到：

[
ba^T
]

第二项：

[
(b^Tx)a
]

对 $x$ 求导，得到：

[
ab^T
]

所以 Hessian 是：

[
\\nabla^2 f(x)=ba^T+ab^T
]

通常写成：

[
\\nabla^2 f(x)=ab^T+ba^T
]

这就是 5.3(b) 的答案。

---

考试版最终答案：

[
\\nabla f(x)=(a^Tx)b+(b^Tx)a
]

[
F(x)=\\nabla^2 f(x)=ab^T+ba^T
]

你现在先抓住两个公式：

[
\\nabla(a^Tx)=a
]

[
\\nabla\\big[(a^Tx)(b^Tx)\\big]=(a^Tx)b+(b^Tx)a
]

这题本质就是“乘积法则 + 向量梯度”。

---

第四步，套链式法则：

[
\\frac{dF}{dt}(t)=\\nabla f(g(t))^Tg'(t)
]

[
\\nabla f(g(t))=
\\begin{bmatrix}
\\frac{3t+5}{3}\\
\\frac{2t-6}{2}
\\end{bmatrix}
=============

\\begin{bmatrix}
t+\\frac53\\
t-3
\\end{bmatrix}
]

# [

\\begin{bmatrix}
t+\\frac53 & t-3
\\end{bmatrix}
\\begin{bmatrix}
3\\
2
\\end{bmatrix}
]

[
=3\\left(t+\\frac53\\right)+2(t-3)
]

[
=3t+5+2t-6
]

[
=5t-1
]

所以答案是：

[
\\boxed{\\frac{dF}{dt}(t)=5t-1}
]

---

再算：

[
\\frac{\\partial F}{\\partial t}
=============================

\\begin{bmatrix}
\\frac{2s+t}{2} & \\frac{4s+3t}{2}
\\end{bmatrix}
\\begin{bmatrix}
3\\\\
1
\\end{bmatrix}
]

# [

3\\cdot \\frac{2s+t}{2}
+
1\\cdot \\frac{4s+3t}{2}
]

# [

\\frac{6s+3t+4s+3t}{2}
]

# [

\\frac{10s+6t}{2}
]

[
=5s+3t
]
`;

const preprocessLaTeX = (text: string) => {
  // Support standard \[ ... \] block math
  let processed = text.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$');
  
  // Support standard \( ... \) inline math
  processed = processed.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$');
  
  // Support # [ ... ] on separate lines (OCR error for continuing equations, missing =)
  processed = processed.replace(/^\s*#\s*\[\s*\n([\s\S]*?)\n\s*\]/gm, (match, mathContent) => {
    // If it doesn't already start with an equals sign, add one
    let content = mathContent.trim();
    if (!content.startsWith('=')) {
      content = '= ' + content;
    }
    return `$$$$\n${content}\n$$$$`;
  });

  // Support [ ... ] on separate lines (common copy-paste format from some platforms)
  processed = processed.replace(/^\s*\[\s*\n([\s\S]*?)\n\s*\]/gm, '$$$$\n$1\n$$$$');
  
  // Fix common LaTeX formatting issues inside block math
  processed = processed.replace(/\$\$([\s\S]*?)\$\$/g, (match, mathContent) => {
    // Fix single slash at end of line for matrix rows: replace \ \n with \\ \n
    let fixedMath = mathContent.replace(/(^|[^\\])\\(\s*\n)/g, '$1\\\\$2');
    
    // Fix multiple equals (e.g. OCR or AI separating steps with ======)
    fixedMath = fixedMath.replace(/={2,}/g, ' = ');
    
    return `$$${fixedMath}$$`;
  });

  return processed;
};

export default function App() {
  const [markdown, setMarkdown] = useState(defaultMarkdown);
  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split');
  const [isSwapped, setIsSwapped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  
  // Settings State
  const [showSettings, setShowSettings] = useState(false);
  const [mathSpacing, setMathSpacing] = useState(1.5); // rem
  const [mathFontSize, setMathFontSize] = useState(1.125); // rem
  const settingsRef = useRef<HTMLDivElement>(null);

  // Close settings when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    };
    if (showSettings) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettings]);

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const scrollSource = useRef<'editor' | 'preview' | null>(null);
  const scrollRatio = useRef<number>(0);

  // Restore scroll positions when swapping modes
  useEffect(() => {
    const syncScrollTimer = setTimeout(() => {
      if (viewMode === 'editor' && editorRef.current) {
         editorRef.current.scrollTop = scrollRatio.current * (editorRef.current.scrollHeight - editorRef.current.clientHeight);
      } else if (viewMode === 'preview' && previewRef.current) {
         previewRef.current.scrollTop = scrollRatio.current * (previewRef.current.scrollHeight - previewRef.current.clientHeight);
      } else if (viewMode === 'split') {
         if (editorRef.current) {
            editorRef.current.scrollTop = scrollRatio.current * (editorRef.current.scrollHeight - editorRef.current.clientHeight);
         }
         if (previewRef.current) {
            previewRef.current.scrollTop = scrollRatio.current * (previewRef.current.scrollHeight - previewRef.current.clientHeight);
         }
      }
    }, 10);
    return () => clearTimeout(syncScrollTimer);
  }, [viewMode]);

  const handleEditorScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (scrollSource.current === 'preview') {
      scrollSource.current = null;
      return;
    }
    scrollSource.current = 'editor';
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight > clientHeight) {
      scrollRatio.current = scrollTop / (scrollHeight - clientHeight);
    }
    
    if (viewMode === 'split' && previewRef.current) {
        const targetScroll = scrollRatio.current * (previewRef.current.scrollHeight - previewRef.current.clientHeight);
        previewRef.current.scrollTop = targetScroll;
    }
  };

  const handlePreviewScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (scrollSource.current === 'editor') {
      scrollSource.current = null;
      return;
    }
    scrollSource.current = 'preview';
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight > clientHeight) {
      scrollRatio.current = scrollTop / (scrollHeight - clientHeight);
    }
    
    if (viewMode === 'split' && editorRef.current) {
        const targetScroll = scrollRatio.current * (editorRef.current.scrollHeight - editorRef.current.clientHeight);
        editorRef.current.scrollTop = targetScroll;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(preprocessLaTeX(markdown));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`h-screen font-sans flex flex-col overflow-hidden transition-colors ${darkMode ? 'dark bg-stone-900 text-stone-200' : 'bg-slate-50 text-slate-900'}`}>
      <header className="h-16 bg-white dark:bg-stone-800 border-b border-slate-200 dark:border-stone-700 flex items-center justify-between px-8 shadow-sm flex-none transition-colors">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 dark:bg-blue-500 p-1.5 rounded shadow-md shadow-blue-200 dark:shadow-none">
            <SquareSigma className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-stone-100 hidden sm:block">LaTeX Math Editor</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative" ref={settingsRef}>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-1.5 border rounded-lg transition-colors flex items-center justify-center shadow-sm ${showSettings ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:border-blue-500 dark:text-blue-400' : 'border-slate-300 dark:border-stone-600 text-slate-600 dark:text-stone-400 hover:bg-slate-50 dark:hover:bg-stone-700 bg-white dark:bg-stone-800'}`}
              title="Layout Settings"
            >
              <Settings2 className="w-4 h-4" />
            </button>

            {showSettings && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-stone-800 rounded-lg shadow-xl border border-slate-200 dark:border-stone-700 p-4 z-50">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-stone-700">
                  <SlidersHorizontal className="w-4 h-4 text-slate-500 dark:text-stone-400" />
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-stone-200">Math Layout</h3>
                </div>
                
                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-medium text-slate-600 dark:text-stone-400">Block Spacing</label>
                      <span className="text-xs text-slate-500 dark:text-stone-500 font-mono">{mathSpacing.toFixed(1)}rem</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Minimize2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <input
                        type="range"
                        min="0.2"
                        max="3.0"
                        step="0.1"
                        value={mathSpacing}
                        onChange={(e) => setMathSpacing(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 dark:bg-stone-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <Maximize2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-medium text-slate-600 dark:text-stone-400">Font Size</label>
                      <span className="text-xs text-slate-500 dark:text-stone-500 font-mono">{mathFontSize.toFixed(2)}rem</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 shrink-0">A</span>
                      <input
                        type="range"
                        min="0.8"
                        max="2.0"
                        step="0.05"
                        value={mathFontSize}
                        onChange={(e) => setMathFontSize(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 dark:bg-stone-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <span className="text-[16px] font-bold text-slate-400 shrink-0">A</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-1.5 border border-slate-300 dark:border-stone-600 rounded-lg text-slate-600 dark:text-stone-400 hover:bg-slate-50 dark:hover:bg-stone-700 hover:text-slate-900 dark:hover:text-stone-200 transition-colors bg-white dark:bg-stone-800 shadow-sm flex items-center justify-center mr-2"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-stone-900 p-1 rounded-lg border border-slate-200 dark:border-stone-700 transition-colors">
            <button 
              onClick={() => setViewMode('editor')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all duration-200 ${viewMode === 'editor' ? 'bg-white dark:bg-stone-700 shadow-sm text-slate-800 dark:text-stone-100' : 'text-slate-500 dark:text-stone-500 hover:text-slate-800 dark:hover:text-stone-300'}`}
            >
              <FileEdit className="w-4 h-4" /> <span className="hidden md:inline">Editor</span>
            </button>
            <button 
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all duration-200 ${viewMode === 'preview' ? 'bg-white dark:bg-stone-700 shadow-sm text-slate-800 dark:text-stone-100' : 'text-slate-500 dark:text-stone-500 hover:text-slate-800 dark:hover:text-stone-300'}`}
            >
              <Eye className="w-4 h-4" /> <span className="hidden md:inline">Preview</span>
            </button>
            <button 
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all duration-200 ${viewMode === 'split' ? 'bg-white dark:bg-stone-700 shadow-sm text-slate-800 dark:text-stone-100' : 'text-slate-500 dark:text-stone-500 hover:text-slate-800 dark:hover:text-stone-300'}`}
            >
              <Columns className="w-4 h-4" /> <span className="hidden md:inline">Split</span>
            </button>
          </div>

          {viewMode === 'split' && (
            <button
              onClick={() => setIsSwapped(!isSwapped)}
              className="p-1.5 border border-slate-300 dark:border-stone-600 rounded-lg text-slate-600 dark:text-stone-400 hover:bg-slate-50 dark:hover:bg-stone-700 hover:text-slate-900 dark:hover:text-stone-200 transition-colors bg-white dark:bg-stone-800 shadow-sm flex items-center justify-center"
              title="Swap Panels"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          )}

          <div className="hidden xl:flex px-4 py-1.5 border border-slate-300 dark:border-stone-600 rounded text-sm font-medium text-slate-600 dark:text-stone-400 bg-white dark:bg-stone-800 items-center gap-2 transition-colors">
            Markdown + KaTeX Ready
          </div>
        </div>
      </header>

      <main className={`flex-1 overflow-hidden flex flex-col ${isSwapped ? 'md:flex-row-reverse' : 'md:flex-row'} p-6 md:p-8 gap-6`}>
        {/* Editor Section */}
        <div className={`flex-1 flex flex-col bg-white dark:bg-stone-800 rounded-xl shadow-sm border border-slate-200 dark:border-stone-700 overflow-hidden transition-colors ${viewMode === 'preview' ? 'hidden' : 'flex'}`}>
          <div className="px-6 py-4 bg-slate-50 dark:bg-stone-900/50 border-b border-slate-200 dark:border-stone-700 flex justify-between items-center flex-none transition-colors">
            <div className="flex items-center gap-2">
              <FileEdit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Editor</h2>
            </div>
            <span className="text-xs font-mono bg-slate-200 dark:bg-stone-700 text-slate-600 dark:text-stone-300 px-2 py-1 rounded transition-colors">Raw Text</span>
          </div>
          <div className="flex-1 overflow-hidden relative">
            <textarea
              ref={editorRef}
              onScroll={handleEditorScroll}
              className="w-full h-full p-6 bg-transparent resize-none outline-none font-mono text-[14px] text-slate-600 dark:text-stone-300 leading-relaxed custom-scrollbar"
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              placeholder="Enter markdown and LaTeX math here..."
              spellCheck={false}
            />
          </div>
        </div>

        {/* Preview Section */}
        <div className={`flex-1 flex flex-col bg-white dark:bg-stone-800 rounded-xl shadow-sm border border-slate-200 dark:border-stone-700 overflow-hidden transition-colors ${viewMode === 'editor' ? 'hidden' : 'flex'}`}>
          <div className="px-6 py-4 bg-slate-50 dark:bg-stone-900/50 border-b border-slate-200 dark:border-stone-700 flex justify-between items-center flex-none transition-colors">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Preview</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded transition-all duration-200 ${
                  copied 
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' 
                    : 'bg-white dark:bg-stone-800 text-slate-600 dark:text-stone-300 border border-slate-200 dark:border-stone-600 hover:bg-slate-50 dark:hover:bg-stone-700 hover:text-slate-900 dark:hover:text-stone-100 shadow-sm'
                }`}
                title="Copy formatted LaTeX to clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy LaTeX'}
              </button>
              <span className="text-xs font-mono bg-slate-200 dark:bg-stone-700 text-slate-600 dark:text-stone-300 px-2 py-1 rounded hidden sm:inline-block transition-colors">LaTeX Active</span>
            </div>
          </div>
          <div 
            ref={previewRef}
            onScroll={handlePreviewScroll}
            className="flex-1 overflow-auto p-8"
          >
            <div 
              className="w-full max-w-3xl mx-auto markdown-body"
              style={{
                '--math-margin': `${mathSpacing}rem`,
                '--math-padding': `${mathSpacing}rem`,
                '--math-font-size': `${mathFontSize}rem`
              } as React.CSSProperties}
            >
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {preprocessLaTeX(markdown)}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
