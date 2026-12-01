import React, { useState, useRef, useEffect } from 'react';
import { X, Send, User, Loader2 } from 'lucide-react';
import { Hospital } from '../data/hospitals';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface LiveConsultationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentHospitalContext?: Hospital | null;
  onOpenBooking: () => void;
  initialTopic?: string | null;
}

export const LiveConsultationDrawer: React.FC<LiveConsultationDrawerProps> = ({
  isOpen,
  onClose,
  currentHospitalContext,
  onOpenBooking,
  initialTopic,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-welcome',
      sender: 'assistant',
      text: `您好！我是 ChronoGene 全球表观遗传与长寿转化医学顾问 **Dr. Chrono**。

我可以为您提供 2025–2026 年前沿循证长寿解析：
• **新一代因果与多系统时钟**：DamAge vs AdaptAge 因果拆分、SystemsAge（11大器官系统）与 OMICmAge 检测解读；
• **前沿人体临床进展**：ER-100 (OSK) 临床重编程、巴克研究所 TPE 血浆置换、尿石素 A 线粒体免疫自噬、GLP-1/SGLT2i 代谢保护探讨；
• **全球中心对比与跨境预约**：梅奥、哈佛、巴克、瑞士 CLP、协和、东大、NUHS 多学科路径规划。

请问您目前希望探讨哪项生物标志物或前沿疗法？`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      if (initialTopic) {
        setInput(`请科普关于【${initialTopic}】的2026最新临床突破，有哪些医院开展了相关干预？`);
      }
    }
  }, [messages, isOpen, initialTopic]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: 'u-' + Date.now(),
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text,
      }));

      const res = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.text,
          history,
          hospitalContext: currentHospitalContext
            ? {
                name: currentHospitalContext.name,
                department: currentHospitalContext.department.name,
                country: currentHospitalContext.country,
              }
            : undefined,
        }),
      });

      if (!res.ok) {
        throw new Error('Consultation request failed');
      }

      const data = await res.json();
      const botMessage: Message = {
        id: 'b-' + Date.now(),
        sender: 'assistant',
        text: data.reply || '已收到您的诉求，建议点击预约按钮获取医学委员会一对一详细建档。',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error('Failed to get consultation response:', err);
      const errorMessage: Message = {
        id: 'err-' + Date.now(),
        sender: 'assistant',
        text: `抱歉，暂时未能连接到在线医学知识库。建议您直接点击下方的 **“直接启动国际预约”** 按钮提交健康自评，中心医生将在24小时内与您取得联系。`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    'DamAge与SystemsAge时钟相比Horvath有哪些优势？',
    'ER-100山中因子OSK人体临床试验最新安全进展？',
    '巴克研究所TPE血浆置换和尿石素A免疫抗衰机制？',
    'GLP-1与SGLT2抑制剂如何协同改善衰老流速？',
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-slide-left">
      {/* Header */}
      <div className="bg-slate-900 text-white p-4 px-5 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src="/src/assets/images/cartoon_doctor_avatar_1793004324926.jpg"
              alt="Dr. Chrono 智龄医学顾问"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-teal-500/80"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">Dr. Chrono</span>
              <span className="text-[10px] font-mono text-teal-400 uppercase tracking-wider">
                · 2026 转化老年科学智库
              </span>
            </div>
            <div className="text-[11px] text-slate-300">
              全球衰老生物学与表观时钟实时咨询专窗
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="cursor-pointer w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Context banner if a hospital is selected */}
      {currentHospitalContext && (
        <div className="bg-teal-50 border-b border-teal-100 p-2.5 px-4 text-xs flex items-center justify-between text-teal-900">
          <span className="truncate">
            当前关联医院: <strong>{currentHospitalContext.name}</strong>
          </span>
          <span className="text-[11px] text-teal-700 font-medium shrink-0 ml-2">
            {currentHospitalContext.department.name}
          </span>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50 text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${
              m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {m.sender === 'assistant' ? (
              <img
                src="/src/assets/images/cartoon_doctor_avatar_1793004324926.jpg"
                alt="Dr. Chrono"
                className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-teal-500 mt-1"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed space-y-1.5 whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-teal-600 text-white rounded-tr-xs'
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-xs'
              }`}
            >
              <div>{m.text}</div>
              <div
                className={`text-[9px] text-right font-mono tabular-nums ${
                  m.sender === 'user' ? 'text-teal-200' : 'text-slate-400'
                }`}
              >
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-500 text-xs pl-9">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600" />
            <span>Dr. Chrono 正在调阅 2026 同行评议文献与临床方案...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Carousel */}
      <div className="p-2.5 bg-white border-t border-slate-100 overflow-x-auto scrollbar-none flex items-center gap-1.5">
        <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">快捷提问:</span>
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            disabled={isLoading}
            className="cursor-pointer text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 transition-colors whitespace-nowrap shrink-0 border border-slate-200/80"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Box & Action */}
      <div className="p-3 bg-white border-t border-slate-200 space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="输入您关心的标志物 (如 ApoB/DamAge)、疗法或医院问题..."
            className="flex-1 p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-900"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="cursor-pointer p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span>科学建议仅供参考，不作为最终临床处置方案</span>
          <button
            onClick={() => {
              onClose();
              onOpenBooking();
            }}
            className="cursor-pointer font-bold text-teal-700 hover:underline"
          >
            直接启动国际预约 &gt;
          </button>
        </div>
      </div>
    </div>
  );
};
