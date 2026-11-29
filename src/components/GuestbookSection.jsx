import React, { useState } from 'react';
import { MessageCircleHeart, Heart, Send } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';

export const GuestbookSection = () => {
  const { data, addWish, heartWish } = useWedding();
  const { toast } = useToast();

  const [author, setAuthor] = useState('');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');

  const approvedWishes = (data.guestbook || []).filter((w) => (w.status || 'approved') === 'approved');
  const requiresMod = Boolean(data.couple?.moderateWishesBeforePublish);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;

    addWish({ author, relation, message });
    setAuthor('');
    setRelation('');
    setMessage('');

    if (requiresMod) {
      toast.info('¡Gracias! Tu deseo fue enviado y pronto aparecerá en el muro.');
    } else {
      toast.success('¡Gracias por tu dedicatoria en el Muro de Buenos Deseos!');
    }
  };

  return (
    <section id="deseos" className="pub-section card-luxury animate-fade-in">
      <div className="pub-section-head">
        <span className="editorial-kicker">LIBRO DE FIRMAS DIGITAL</span>
        <h2 className="pub-section-title font-serif">Muro de Buenos Deseos</h2>
        <p className="pub-section-sub">
          Déjanos un consejo, un recuerdo o una bendición para atesorar en nuestra nueva etapa juntos.
        </p>
      </div>

      {/* Formulario Dedicatoria */}
      <form onSubmit={handleSubmit} className="wish-form-card">
        <div className="wish-form-row">
          <input
            type="text"
            className="input-luxury"
            required
            placeholder="Tu Nombre o Familia *"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
          <input
            type="text"
            className="input-luxury"
            placeholder="Vínculo (ej. Amigos del cole, Tíos)"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
          />
        </div>
        <textarea
          className="input-luxury"
          rows="3"
          required
          placeholder={`Escribe tu dedicatoria para ${data.couple?.bride || 'Yanet'} y ${data.couple?.groom || 'Julián'}... *`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-primary">
            <Send size={15} /> Dejar mi Deseo
          </button>
        </div>
      </form>

      {/* Tarjetas de Deseos */}
      {approvedWishes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
          <MessageCircleHeart size={36} color="var(--gold-500)" style={{ margin: '0 auto 0.6rem auto', display: 'block' }} />
          <p style={{ fontSize: '0.9rem' }}>Aún no hay mensajes publicados. ¡Sé el primero en escribirnos!</p>
        </div>
      ) : (
        <div className="wishes-grid">
          {approvedWishes.map((wish) => (
            <div key={wish.id} className="wish-paper-card">
              <div className="wish-quote-mark">“</div>
              <p className="wish-message font-display">
                <em>{wish.message}</em>
              </p>
              <div className="wish-footer">
                <div>
                  <strong className="wish-author">{wish.author}</strong>
                  <span className="wish-rel">{wish.relation || 'Invitado'}</span>
                </div>
                <button
                  type="button"
                  className="wish-heart-btn"
                  onClick={() => heartWish(wish.id)}
                  title="Enviar cariño"
                >
                  <Heart size={13} fill="currentColor" /> {wish.hearts || 0}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .wish-form-card {
          background: linear-gradient(135deg, #FFFDFB 0%, #FAF3EC 100%);
          border: 1px solid var(--border-gold-subtle);
          border-radius: 18px;
          padding: 1.35rem;
          margin-bottom: 1.8rem;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        .wish-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }
        .wishes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
          gap: 1.15rem;
        }
        .wish-paper-card {
          background: #FFFDF9;
          border: 1px solid rgba(196, 160, 98, 0.32);
          border-radius: 18px;
          padding: 1.35rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 1rem;
          box-shadow: var(--shadow-sm);
          position: relative;
        }
        .wish-quote-mark {
          font-family: var(--font-serif);
          font-size: 2.5rem;
          line-height: 0.7;
          color: rgba(196, 160, 98, 0.45);
        }
        .wish-message {
          font-size: 1.12rem;
          color: var(--text-primary);
          line-height: 1.55;
          margin: 0;
        }
        .wish-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 0.75rem;
          border-top: 1px solid rgba(196, 160, 98, 0.18);
        }
        .wish-author {
          display: block;
          font-size: 0.86rem;
          color: var(--burgundy-800);
        }
        .wish-rel {
          display: block;
          font-size: 0.74rem;
          color: var(--text-muted);
        }
        .wish-heart-btn {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border: 1px solid var(--border-burgundy-subtle);
          padding: 0.25rem 0.65rem;
          border-radius: 9999px;
          font-size: 0.76rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.28rem;
        }
        @media (max-width: 600px) {
          .wish-form-row { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
};
