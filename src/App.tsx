import React, { useState, useEffect, useCallback } from 'react';
import { OperationType } from './types';
import type { Question, WorksheetConfig, AiBonusContent } from './types';
import { generateQuestions } from './utils/mathUtils';
import { generateBonusContent } from './services/geminiService';
import PrintLayout from './components/PrintLayout';
import { 
  Printer, 
  Settings, 
  RefreshCw, 
  Sparkles, 
  LayoutGrid, 
  AlignJustify, 
  CheckSquare,
  Eye,
  EyeOff,
  Key,
  X,
  ExternalLink,
  Trash2
} from 'lucide-react';

const App: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [aiContent, setAiContent] = useState<AiBonusContent | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);

  // API Key State
  const [apiKey, setApiKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState('');

  const [config, setConfig] = useState<WorksheetConfig>({
    count: 20,
    range1: { min: 1, max: 20 },
    range2: { min: 1, max: 20 },
    operations: [OperationType.ADDITION],
    layout: 'vertical',
    showGrid: true,
    title: '每日数学练习',
    allowRemainders: false,
    allowNegative: false
  });

  const handleGenerate = useCallback(() => {
    const newQuestions = generateQuestions(config);
    setQuestions(newQuestions);
    setAiContent(null);
  }, [config]);

  useEffect(() => {
    const initApiKey = () => {
      const storedKey = localStorage.getItem('math_master_api_key');
      if (storedKey) {
        setApiKey(storedKey);
        return;
      }
      try {
        if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
          setApiKey(process.env.API_KEY);
        }
      } catch (e) {
        console.warn("无法自动读取环境变量中的 API Key，请手动输入。", e);
      }
    };

    initApiKey();
    handleGenerate();
  }, []); 

  const saveApiKey = () => {
    const trimmedKey = tempKey.trim();
    if (!trimmedKey) return;
    setApiKey(trimmedKey);
    localStorage.setItem('math_master_api_key', trimmedKey);
    setShowKeyModal(false);
  };

  const handleAiGenerate = async () => {
    if (!apiKey) {
      setTempKey(apiKey); 
      setShowKeyModal(true);
      return;
    }

    setLoadingAi(true);
    const difficulty = config.range1.max > 100 ? "Advanced Arithmetic" : config.range1.max > 20 ? "Intermediate" : "Beginner";
    const content = await generateBonusContent(apiKey, difficulty, config.operations);
    setAiContent(content);
    setLoadingAi(false);
  };

  const handleClearAi = () => {
    setAiContent(null);
  };

  const toggleOperation = (op: OperationType) => {
    setConfig(prev => {
      const exists = prev.operations.includes(op);
      let newOps;
      if (exists) {
        newOps = prev.operations.filter(o => o !== op);
        if (newOps.length === 0) newOps = [OperationType.ADDITION]; // Prevent empty
      } else {
        newOps = [...prev.operations, op];
      }
      return { ...prev, operations: newOps };
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const getRangeLabels = () => {
    if (config.operations.length !== 1) {
       return { r1: "第一组数字范围", r2: "第二组数字范围" };
    }
    
    switch (config.operations[0]) {
      case OperationType.ADDITION: return { r1: "被加数 (上方)", r2: "加数 (下方)" };
      case OperationType.SUBTRACTION: return { r1: "被减数 (上方)", r2: "减数 (下方)" };
      case OperationType.MULTIPLICATION: return { r1: "被乘数 (上方)", r2: "乘数 (下方)" };
      case OperationType.DIVISION: return { r1: "被除数", r2: "除数" };
      default: return { r1: "数字 1 范围", r2: "数字 2 范围" };
    }
  };

  const rangeLabels = getRangeLabels();
  const showDivisionOptions = config.operations.includes(OperationType.DIVISION);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row text-gray-800 font-sans">
      <aside className="w-full md:w-80 bg-white shadow-xl z-10 flex-shrink-0 print:hidden h-auto md:h-screen overflow-y-auto custom-scrollbar flex flex-col">
        <div className="p-6 flex-1">
          <header className="mb-6 flex items-center justify-between">
             <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">M</div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">MathMaster</h1>
             </div>
             <button 
                onClick={() => { setTempKey(apiKey); setShowKeyModal(true); }}
                className={`transition-colors p-1.5 rounded-md ${apiKey ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:text-indigo-600'}`}
                title={apiKey ? "API Key 已设置" : "设置 API Key"}
             >
                <Settings className="w-6 h-6" />
             </button>
          </header>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">试卷标题 (Title)</label>
              <input 
                type="text" 
                value={config.title} 
                onChange={(e) => setConfig({...config, title: e.target.value})}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2 border"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">运算符号 (Operations)</label>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {Object.values(OperationType).map((op) => (
                  <button
                    key={op}
                    onClick={() => toggleOperation(op)}
                    className={`flex items-center justify-center px-4 py-2 border rounded-md text-lg font-bold transition-colors ${
                      config.operations.includes(op) 
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-700' 
                        : 'bg-white border-gray-300 text-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>

               {showDivisionOptions && (
                 <div className="bg-indigo-50 p-3 rounded-md border border-indigo-100 transition-all">
                    <button 
                      onClick={() => setConfig({...config, allowRemainders: !config.allowRemainders})}
                      className={`flex items-center text-sm w-full ${config.allowRemainders ? 'text-indigo-700 font-bold' : 'text-gray-600'}`}
                    >
                      <CheckSquare className={`w-4 h-4 mr-2 ${config.allowRemainders ? 'fill-indigo-500 text-indigo-500' : ''}`} />
                      允许有余数 (Allow Remainders)
                    </button>
                    <p className="text-xs text-indigo-400 mt-1 ml-6">
                       {config.allowRemainders ? "题目可能会有余数 (如 5 ... 2)。" : "题目可以被整除。"}
                    </p>
                 </div>
              )}
            </div>

            <div className="space-y-4 border-t border-b border-gray-100 py-4">
               <div>
                  <label className="flex justify-between text-sm font-medium text-gray-700 mb-1">
                    <span>{rangeLabels.r1}</span>
                  </label>
                  <div className="flex gap-2 items-center">
                    <input 
                      type="number" 
                      className="w-full border border-gray-300 rounded px-2 py-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                      value={config.range1.min}
                      onChange={(e) => setConfig({...config, range1: {...config.range1, min: parseInt(e.target.value) || 0}})}
                      placeholder="Min"
                    />
                    <span className="text-gray-400">至</span>
                    <input 
                      type="number" 
                      className="w-full border border-gray-300 rounded px-2 py-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                      value={config.range1.max}
                      onChange={(e) => setConfig({...config, range1: {...config.range1, max: parseInt(e.target.value) || 0}})}
                      placeholder="Max"
                    />
                  </div>
               </div>

               <div>
                  <label className="flex justify-between text-sm font-medium text-gray-700 mb-1">
                    <span>{rangeLabels.r2}</span>
                  </label>
                  <div className="flex gap-2 items-center">
                    <input 
                      type="number" 
                      className="w-full border border-gray-300 rounded px-2 py-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                      value={config.range2.min}
                      onChange={(e) => setConfig({...config, range2: {...config.range2, min: parseInt(e.target.value) || 0}})}
                      placeholder="Min"
                    />
                    <span className="text-gray-400">至</span>
                    <input 
                      type="number" 
                      className="w-full border border-gray-300 rounded px-2 py-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                      value={config.range2.max}
                      onChange={(e) => setConfig({...config, range2: {...config.range2, max: parseInt(e.target.value) || 0}})}
                      placeholder="Max"
                    />
                  </div>
               </div>
            </div>

             <div>
                <label className="flex justify-between text-sm font-medium text-gray-700 mb-1">
                  <span>题目数量 (Question Count)</span>
                  <span className="text-indigo-600 font-bold">{config.count}</span>
                </label>
                <input 
                  type="range" 
                  min="5" 
                  max="60" 
                  step="1"
                  value={config.count} 
                  onChange={(e) => setConfig({...config, count: parseInt(e.target.value)})}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
             </div>

            <div>
               <label className="block text-sm font-medium text-gray-700 mb-2">版面设计 (Layout)</label>
               <div className="flex bg-gray-100 p-1 rounded-lg mb-3">
                  <button 
                    onClick={() => setConfig({...config, layout: 'vertical'})}
                    className={`flex-1 flex items-center justify-center py-1.5 text-sm font-medium rounded-md transition-all ${config.layout === 'vertical' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    <AlignJustify className="w-4 h-4 mr-2 rotate-90" /> 竖式
                  </button>
                  <button 
                    onClick={() => setConfig({...config, layout: 'horizontal'})}
                    className={`flex-1 flex items-center justify-center py-1.5 text-sm font-medium rounded-md transition-all ${config.layout === 'horizontal' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    <LayoutGrid className="w-4 h-4 mr-2" /> 横式
                  </button>
               </div>
               
               <div className="flex items-center">
                  <button 
                    onClick={() => setConfig({...config, showGrid: !config.showGrid})}
                    className={`flex items-center text-sm ${config.showGrid ? 'text-indigo-600 font-semibold' : 'text-gray-500'}`}
                  >
                    <CheckSquare className={`w-4 h-4 mr-2 ${config.showGrid ? 'fill-indigo-100' : ''}`} />
                    显示作答格/辅助线
                  </button>
               </div>
            </div>

            <div className="pt-4 border-t border-gray-200 space-y-3">
               <button 
                 onClick={handleGenerate}
                 className="w-full flex items-center justify-center bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-lg font-medium transition-colors"
               >
                 <RefreshCw className="w-4 h-4 mr-2" /> 重新生成题目
               </button>

               {aiContent ? (
                 <button 
                   onClick={handleClearAi}
                   className="w-full flex items-center justify-center py-3 rounded-lg font-medium border-2 border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                 >
                    <Trash2 className="w-4 h-4 mr-2" /> 移除 AI 题目
                 </button>
               ) : (
                 <button 
                   onClick={handleAiGenerate}
                   disabled={loadingAi}
                   className={`w-full flex items-center justify-center py-3 rounded-lg font-medium border-2 transition-colors ${
                      !apiKey 
                        ? 'border-yellow-400 bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                        : 'border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                   }`}
                 >
                   {loadingAi ? (
                      <span className="animate-pulse">AI 正在思考中...</span>
                   ) : !apiKey ? (
                      <>
                        <Key className="w-4 h-4 mr-2" /> 设置 API Key 以开启 AI 功能
                      </>
                   ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" /> 增加 AI 挑战题 (Bonus)
                      </>
                   )}
                 </button>
               )}

               <button 
                 onClick={() => setShowAnswers(!showAnswers)}
                 className="w-full flex items-center justify-center py-2 text-sm text-gray-600 hover:text-gray-900"
               >
                 {showAnswers ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                 {showAnswers ? "隐藏参考答案" : "预览参考答案"}
               </button>
            </div>
          </div>
          
          <div className="mt-6">
              <button 
                  onClick={handlePrint}
                  className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl shadow-lg shadow-indigo-200 font-bold text-lg transition-transform hover:-translate-y-0.5"
              >
                  <Printer className="w-5 h-5 mr-2" /> 打印试卷 (Print)
              </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto bg-gray-200 p-4 md:p-8 print:p-0 print:bg-white print:overflow-visible">
         <div className="print:hidden mb-4 flex justify-between items-center text-gray-500 text-sm">
            <span>A4 预览模式</span>
            <span className="hidden md:inline">建议使用浏览器的打印功能 (Ctrl+P) 以获得最佳效果</span>
         </div>
         
         <PrintLayout 
            config={config} 
            questions={questions} 
            aiContent={aiContent}
            onClearAi={handleClearAi}
            showAnswers={showAnswers}
         />
      </main>

      {showKeyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative">
              <button 
                onClick={() => setShowKeyModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="flex items-center gap-3 mb-4">
                 <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600">
                    <Key className="w-6 h-6" />
                 </div>
                 <h2 className="text-xl font-bold">设置 Google Gemini API Key</h2>
              </div>

              <div className="text-gray-600 mb-6 text-sm leading-relaxed space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                 <p className="font-medium text-gray-800">如何获取 Key：</p>
                 <ol className="list-decimal pl-5 space-y-1 text-gray-600">
                    <li>点击下方链接前往 <strong>Google AI Studio</strong>。</li>
                    <li>登录您的 Google 账号。</li>
                    <li>点击蓝色的 <strong>"Get API key"</strong> 按钮。</li>
                    <li>点击 <strong>"Create API key"</strong>。</li>
                    <li>复制生成的以 <code>AIza</code> 开头的字符串并粘贴到下方。</li>
                 </ol>
              </div>

              <div className="mb-4">
                 <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">粘贴您的 API Key</label>
                 <input 
                   type="password"
                   value={tempKey}
                   onChange={(e) => setTempKey(e.target.value)}
                   placeholder="AIzaSy..."
                   className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                 />
              </div>

              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center text-xs text-indigo-600 hover:text-indigo-800 mb-6 font-medium"
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                前往 Google AI Studio 获取 Key
              </a>

              <div className="flex gap-3">
                 <button 
                   onClick={() => setShowKeyModal(false)}
                   className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                 >
                   取消
                 </button>
                 <button 
                   onClick={saveApiKey}
                   className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                 >
                   保存 Key
                 </button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default App;