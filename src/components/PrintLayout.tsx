import React from 'react';
import { OperationType } from '../types';
import type { Question, WorksheetConfig, AiBonusContent } from '../types';
import { Trash2 } from 'lucide-react';

interface PrintLayoutProps {
  config: WorksheetConfig;
  questions: Question[];
  aiContent: AiBonusContent | null;
  showAnswers: boolean;
  onClearAi?: () => void;
}

interface QuestionProps {
  q: Question;
  index: number;
  showGrid: boolean;
}

const VerticalQuestion: React.FC<QuestionProps> = ({ q, index, showGrid }) => {
  const strNum1 = q.num1.toString();
  const strNum2 = q.num2.toString();
  const strAnswer = q.answer.toString();
  const strRemainder = q.remainder ? ` R${q.remainder}` : '';
  const fullAnswerLen = strAnswer.length + strRemainder.length;
  
  const contentWidth = Math.max(strNum1.length, strNum2.length, fullAnswerLen);
  const gridCols = contentWidth + 1;

  const getPaddedDigits = (numStr: string) => {
    const arr = numStr.split('');
    while (arr.length < contentWidth) {
      arr.unshift(''); 
    }
    return arr;
  };

  const digits1 = getPaddedDigits(strNum1);
  const digits2 = getPaddedDigits(strNum2);

  return (
    <div className="flex flex-col mb-8 mr-6 break-inside-avoid">
      <div className="flex items-start gap-3">
         <span className="text-gray-500 font-bold text-sm mt-3 w-5 text-right">{index + 1}.</span>
         <div className="flex flex-col">
           <div className="grid gap-0" style={{ gridTemplateColumns: `repeat(${gridCols}, 1.5rem)` }}>
              <div className="h-10"></div>
              {digits1.map((d, i) => (
                <div key={`n1-${i}`} className="flex items-center justify-center font-mono text-xl h-10">
                   {d}
                </div>
              ))}
              <div className="flex items-center justify-center font-bold text-xl h-10 border-b-2 border-black">
                 {q.operation}
              </div>
              {digits2.map((d, i) => (
                <div key={`n2-${i}`} className="flex items-center justify-center font-mono text-xl h-10 border-b-2 border-black">
                   {d}
                </div>
              ))}
           </div>
           
           {showGrid ? (
             <div className="grid gap-0 mt-1" style={{ gridTemplateColumns: `repeat(${gridCols}, 1.5rem)` }}>
                {Array.from({ length: gridCols }).map((_, i) => (
                    i === 0 ? <div key={i} className="h-10 w-6"></div> :
                    <div key={i} className="h-10 w-6 border border-dashed border-gray-300"></div>
                ))}
             </div>
           ) : (
             <div className="h-12 w-full"></div>
           )}
         </div>
      </div>
    </div>
  );
};

const HorizontalQuestion: React.FC<QuestionProps> = ({ q, index, showGrid }) => {
  const answerLen = q.answer.toString().length;
  const remainderLen = q.remainder ? q.remainder.toString().length + 2 : 0;
  const boxCount = Math.max(answerLen + remainderLen, 2);

  return (
      <div className="flex items-center mb-8 break-inside-avoid text-xl font-mono">
          <span className="text-gray-500 font-bold text-sm mr-3 w-6 text-right">{index + 1}.</span>
          <div className="flex items-center gap-3">
              <span>{q.num1}</span>
              <span className="mx-1">{q.operation}</span>
              <span>{q.num2}</span>
              <span>=</span>
              {showGrid ? (
                  <div className="flex gap-1 ml-2">
                       {Array.from({ length: boxCount }).map((_, i) => (
                           <div key={i} className="w-10 h-10 border border-gray-400 rounded-sm"></div>
                       ))}
                  </div>
              ) : (
                  <span className="border-b border-black w-32 inline-block h-8"></span>
              )}
          </div>
      </div>
  );
};

const PrintLayout: React.FC<PrintLayoutProps> = ({ config, questions, aiContent, showAnswers, onClearAi }) => {
  return (
    <div className="bg-white text-black p-8 w-full max-w-[210mm] min-h-[297mm] mx-auto shadow-lg print:shadow-none print:w-full print:max-w-none print:m-0 print:p-8">
      <div className="flex justify-between items-end border-b-2 border-black pb-4 mb-8">
        <div>
           <h1 className="text-3xl font-bold uppercase tracking-wider">{config.title || "数学练习题"}</h1>
           <div className="mt-2 text-sm text-gray-600">
             日期： <span className="inline-block border-b border-gray-400 w-32 ml-1"></span>
           </div>
        </div>
        <div className="flex flex-col items-end gap-2">
           <div className="text-lg font-semibold">
              姓名： <span className="inline-block border-b border-black w-48 ml-2"></span>
           </div>
           <div className="text-sm text-gray-500">
             分数： <span className="inline-block border-b border-gray-400 w-16 ml-1"></span> / {questions.length}
           </div>
        </div>
      </div>

      <div className={`grid ${config.layout === 'vertical' ? 'grid-cols-3 gap-y-6' : 'grid-cols-2 gap-y-4 gap-x-12'}`}>
        {questions.map((q, i) => (
            config.layout === 'vertical' && q.operation !== OperationType.DIVISION ? 
            <VerticalQuestion key={q.id} q={q} index={i} showGrid={config.showGrid} /> : 
            <HorizontalQuestion key={q.id} q={q} index={i} showGrid={config.showGrid} />
        ))}
      </div>

      {aiContent && (
        <div className="group relative mt-12 pt-6 border-t border-dashed border-gray-400 break-inside-avoid">
           {onClearAi && (
             <button 
               onClick={onClearAi}
               className="print:hidden absolute top-8 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-100 text-red-600 p-2 rounded-full hover:bg-red-200 cursor-pointer z-10"
               title="移除 AI 挑战题"
             >
               <Trash2 className="w-5 h-5" />
             </button>
           )}
           <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 print:border-gray-300">
              <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                 <span>🧠</span> 挑战题 (AI Challenge)
              </h3>
              <p className="text-lg mb-8 font-serif italic">{aiContent.wordProblem}</p>
              <h4 className="font-bold text-sm text-gray-600 mb-1">解答：</h4>
              <div className="border-b border-gray-400 h-8 w-full"></div>
           </div>
           <div className="mt-4 text-center text-sm text-gray-500 italic">
              "{aiContent.jokeOrFact}"
           </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 w-full text-center text-xs text-gray-300 p-2 print:text-gray-400">
        由 MathMaster 生成
      </div>

      {showAnswers && (
        <div className="break-before-page mt-16 pt-8 border-t-4 border-black">
          <h2 className="text-2xl font-bold mb-6 text-center">参考答案 (Answer Key)</h2>
          <div className="grid grid-cols-4 gap-4 text-sm font-mono">
            {questions.map((q, i) => (
              <div key={q.id} className="p-2 border-b border-gray-200">
                <span className="font-bold mr-2">{i + 1}.</span>
                {q.answer}{q.remainder ? ` R ${q.remainder}` : ''}
              </div>
            ))}
          </div>
          {aiContent && (
             <div className="mt-8 p-4 bg-gray-100 rounded">
                <p className="font-bold">挑战题参考答案：</p>
                <p className="text-xs text-gray-500">主观题（请老师自行核对）</p>
             </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PrintLayout;