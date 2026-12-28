import React, { useState } from 'react';
import { Copy, Check, Send } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { getWeddingMeta } from '../utils/weddingMeta';

export const AiAssistant = () => {
  const { data } = useWedding();
  const { toast } = useToast();
  const meta = getWeddingMeta(data);
  const bride = meta.bride;
  const groom = meta.groom;

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `¡Hola ${bride} y ${groom}! Soy su Asistente Creativo para su boda: Civil el ${meta.civil.parts.fullDate} (${meta.civil.venue}) y Fiesta el ${meta.party.parts.fullDateYear} (${meta.party.venue}), con Luna de Miel en ${meta.honeymoon.shortDest}. Puedo ayudarlos a redactar votos, textos para la invitación o ideas de ambientación.`
    }
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const quickPrompts = [
    {
      title: `💍 Votos de ${bride} & ${groom}`,
      prompt: `Redacta un borrador de votos matrimoniales románticos y emotivos para la ceremonia de ${bride} y ${groom}.`
    },
    {
      title: '💐 Ambientación Borgoña, Blush & Oro',
      prompt: 'Dame 4 ideas creativas para combinar flores borgoña, rosa empolvado y detalles champagne dorado en los centros de mesa y jardines.'
    },
    {
      title: '🏔️ Mensaje Luna de Miel Bariloche',
      prompt: 'Redacta un texto delicado para invitar a nuestros seres queridos a regalarnos experiencias en Bariloche.'
    },
    {
      title: '💌 Texto Formal Civil & Fiesta',
      prompt: `Escribe 2 opciones de texto formal y elegante para la invitación digital de Civil (${meta.civil.parts.shortDate}) y Fiesta (${meta.party.parts.shortDate}).`
    }
  ];

  const generateAiReply = (userText) => {
    const textLower = userText.toLowerCase();

    if (textLower.includes('votos')) {
      return `✨ Propuesta de Votos Matrimoniales (${groom} para ${bride}):\n\n"${bride}, desde el día en que nuestras miradas se cruzaron, supe que mi vida había encontrado su verdadero hogar. Hoy, delante de las personas que más amamos, prometo ser tu refugio en los días grises y tu mayor alegría en los días de sol.\nPrometo escucharte con paciencia, abrazar tus sueños y celebrar cada paso a tu lado. Gracias por elegirme para toda la vida."`;
    }

    if (textLower.includes('flores') || textLower.includes('ambientación') || textLower.includes('borgoña') || textLower.includes('blush')) {
      return `🍷 4 Ideas de Ambientación Delicada (Borgoña, Terracota & Algodón):\n\n1. Centros de Mesa en Altura: Jarrones finos de cristal con rosas inglés color blush, dalias borgoña y eucalipto plateado.\n2. Mesa Nupcial Editorial: Caminos de gasa color marfil sobre mantelería cálida, bajoplatos terracota y velas cónicas champagne.\n3. Rincón de Firmas & Deseos: Un marco floral delicado con papelería en algodón y luces cálidas.\n4. Camino al Altar al Atardecer: Pétalos borgoña y marfil guiando hacia la ceremonia.`;
    }

    if (textLower.includes('bariloche') || textLower.includes('luna de miel')) {
      return `🏔️ Texto Delicado para Luna de Miel en ${meta.honeymoon.shortDest}:\n\n"El mejor regalo es tenerte con nosotros celebrando el ${meta.summary.dualProse}. Si además deseas hacernos un presente, puedes acompañarnos simbólicamente con una experiencia para nuestro primer viaje como esposos por ${meta.honeymoon.destination}."`;
    }

    if (textLower.includes('invitación') || textLower.includes('civil')) {
      return `💌 Opciones para Tarjeta Digital (Civil ${meta.civil.parts.shortDate} & Fiesta ${meta.party.parts.shortDate}):\n\n1. Clásica Editorial: "Con la alegría de compartir nuestro amor, ${bride} y ${groom} te invitan a celebrar su Ceremonia Civil el ${meta.civil.parts.fullDate} (${meta.civil.time}) y la Gran Fiesta el ${meta.party.parts.fullDateYear} (${meta.party.time})."\n2. Cercana y Emotiva: "Nos casamos y queremos vivirlo con vos. Te esperamos para brindar en el Civil (${meta.civil.parts.slashDate}) y bailar hasta el amanecer en nuestra Fiesta (${meta.party.parts.slashDate})."`;
    }

    return `✨ Sugerencia Creativa para ${bride} & ${groom}:\n\nPara coronar el Vals del ${meta.party.parts.fullDateYear} en ${meta.party.venue}, pueden entregar bengalas sin humo mientras suena su canción favorita. ¡El álbum colaborativo en vivo quedará inolvidable!`;
  };

  const handleSend = (textToSend) => {
    const query = textToSend || inputPrompt;
    if (!query.trim()) return;

    const newMessages = [...messages, { role: 'user', text: query }];
    setMessages(newMessages);
    setInputPrompt('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateAiReply(query);
      setMessages([...newMessages, { role: 'assistant', text: response }]);
      setIsTyping(false);
    }, 800);
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    toast.success('Texto copiado al portapapeles');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="ai-module-container animate-fade-in">
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">PLANIFICACIÓN ASISTIDA POR INTELIGENCIA ARTIFICIAL</span>
          <h2 className="module-title font-serif">Asistente Creativo de Bodas</h2>
          <p className="ai-sub">
            Inspiración instantánea para textos, decoración, música y detalles personalizados para la boda de {bride} y {groom}.
          </p>
        </div>
      </div>

      {/* SUGERENCIAS RÁPIDAS DE 1 CLIC */}
      <div className="quick-prompts-carousel">
        {quickPrompts.map((item, idx) => (
          <button 
            key={idx} 
            className="quick-card-btn card-luxury"
            onClick={() => handleSend(item.prompt)}
          >
            <strong>{item.title}</strong>
            <p>{item.prompt}</p>
          </button>
        ))}
      </div>

      {/* CHAT CONTAINER */}
      <div className="chat-window card-luxury">
        <div className="chat-messages-scroll">
          {messages.map((m, idx) => (
            <div key={idx} className={`chat-bubble-row ${m.role}`}>
              {m.role === 'assistant' && (
                <div className="assistant-avatar">✨</div>
              )}
              <div className="bubble-content">
                <div className="bubble-text">
                  {m.text.split('\n').map((line, i) => (
                    <p key={i} style={{ marginBottom: line ? '0.4rem' : '0.8rem' }}>{line}</p>
                  ))}
                </div>
                {m.role === 'assistant' && (
                  <button 
                    className="copy-bubble-btn"
                    onClick={() => handleCopy(m.text, idx)}
                    title="Copiar texto"
                  >
                    {copiedIndex === idx ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedIndex === idx ? 'Copiado' : 'Copiar'}</span>
                  </button>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="chat-bubble-row assistant">
              <div className="assistant-avatar">✨</div>
              <div className="typing-indicator-box">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
            </div>
          )}
        </div>

        {/* INPUT DE ENVÍO */}
        <div className="chat-input-bar">
          <input 
            type="text" 
            placeholder="Escribe tu consulta o pide ideas para la boda..."
            value={inputPrompt}
            onChange={e => setInputPrompt(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSend();
            }}
          />
          <button className="btn-primary" onClick={() => handleSend()}>
            <Send size={16} /> Enviar
          </button>
        </div>
      </div>

      <style>{`
        .ai-module-container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 2rem 1.5rem 4rem 1.5rem;
        }
        .ai-sub {
          color: var(--text-secondary);
          margin-top: 0.3rem;
          font-size: 0.95rem;
        }
        .quick-prompts-carousel {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .quick-card-btn {
          padding: 1.2rem;
          text-align: left;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-gold-subtle);
          background: white;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .quick-card-btn:hover {
          border-color: var(--burgundy-700);
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }
        .quick-card-btn strong {
          font-size: 0.88rem;
          color: var(--burgundy-700);
          display: block;
          margin-bottom: 0.3rem;
        }
        .quick-card-btn p {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.3;
          margin: 0;
        }
        .chat-window {
          height: 540px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: white;
        }
        .chat-messages-scroll {
          flex: 1;
          padding: 1.8rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1.2rem;
        }
        .chat-bubble-row {
          display: flex;
          gap: 0.8rem;
          max-width: 82%;
        }
        .chat-bubble-row.user {
          margin-left: auto;
          flex-direction: row-reverse;
        }
        .assistant-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--burgundy-700) 0%, var(--bg-burgundy-900) 100%);
          color: var(--champagne-200);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(103, 0, 26, 0.2);
        }
        .bubble-content {
          background: var(--surface-cream);
          border: 1px solid var(--border-gold-subtle);
          padding: 1.1rem 1.4rem;
          border-radius: var(--radius-md);
          font-size: 0.92rem;
          line-height: 1.5;
        }
        .chat-bubble-row.user .bubble-content {
          background: linear-gradient(135deg, var(--burgundy-700) 0%, var(--burgundy-800) 100%);
          color: var(--champagne-100);
          border-color: var(--burgundy-700);
        }
        .copy-bubble-btn {
          margin-top: 0.6rem;
          background: white;
          border: 1px solid var(--border-gold-subtle);
          color: var(--burgundy-700);
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          font-size: 0.72rem;
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-weight: 600;
        }
        .typing-indicator-box {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.8rem 1.2rem;
          background: var(--surface-cream);
          border-radius: var(--radius-md);
        }
        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--burgundy-600);
          animation: pulseGold 1.2s infinite;
        }
        .chat-input-bar {
          padding: 1rem 1.5rem;
          background: var(--champagne-50);
          border-top: 1px solid var(--border-gold-subtle);
          display: flex;
          gap: 0.8rem;
        }
        .chat-input-bar input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          font-size: 0.92rem;
          outline: none;
          background: white;
        }

        @media (max-width: 900px) {
          .quick-prompts-carousel {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
    </div>
  );
};
