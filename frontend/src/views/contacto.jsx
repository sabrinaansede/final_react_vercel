import React, { useState } from "react";
import { ArrowUpRight, CheckCircle2, Mail, MessageCircle, Send } from "lucide-react";
import { IconoAcompanamiento } from "../components/AppIcons.jsx";
import "../styles/contacto.css";

const Contacto = () => {
  const [form, setForm] = useState({ nombre: "", email: "", tipo: "consulta", mensaje: "" });
  const [estado, setEstado] = useState({ ok: false, msg: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setEstado({ ok: true, msg: "Gracias por escribirnos. Recibimos tu mensaje y nos pondremos en contacto." });
    setForm({ nombre: "", email: "", tipo: "consulta", mensaje: "" });
  };

  return (
    <main className="contact-page">
      <div className="contact-shell">
        <header className="contact-header">
          <span className="contact-eyebrow"><MessageCircle size={15} /> ESTAMOS PARA ESCUCHARTE</span>
          <h1>Hablemos</h1>
          <p>¿Tenés una consulta, una idea o querés sumarte a AutiSi? Nos encantaría leerte.</p>
        </header>

        <div className="contact-layout">
          <section className="contact-form-card" aria-labelledby="contact-form-title">
            <div className="contact-card-heading">
              <span className="contact-heading-icon"><Mail size={19} /></span>
              <div>
                <h2 id="contact-form-title">Escribinos un mensaje</h2>
                <p>Completá tus datos y contanos cómo podemos ayudarte.</p>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-fields-pair">
                <div className="contact-field">
                  <label htmlFor="contact-nombre">Nombre</label>
                  <input id="contact-nombre" type="text" name="nombre" autoComplete="name" placeholder="¿Cómo te llamás?" value={form.nombre} onChange={handleChange} required />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-email">Email</label>
                  <input id="contact-email" type="email" name="email" autoComplete="email" placeholder="nombre@correo.com" value={form.email} onChange={handleChange} required />
                </div>
              </div>
              <div className="contact-field">
                <label htmlFor="contact-tipo">¿Sobre qué querés escribirnos?</label>
                <select id="contact-tipo" name="tipo" value={form.tipo} onChange={handleChange}>
                  <option value="consulta">Consulta general</option>
                  <option value="sugerencia">Sugerencia de mejora</option>
                  <option value="nuevo-lugar">Sugerir un lugar o una ciudad</option>
                  <option value="colaboracion">Quiero colaborar</option>
                </select>
              </div>
              <div className="contact-field">
                <label htmlFor="contact-mensaje">Tu mensaje</label>
                <textarea id="contact-mensaje" name="mensaje" rows={5} placeholder="Escribí acá tu consulta o propuesta…" value={form.mensaje} onChange={handleChange} required />
              </div>
              <button type="submit" className="contact-submit"><Send size={17} /> Enviar mensaje</button>
            </form>
            {estado.msg && (
              <p className={`contact-feedback ${estado.ok ? "is-success" : "is-error"}`} role="status">
                {estado.ok && <CheckCircle2 size={18} />} {estado.msg}
              </p>
            )}
          </section>

          <aside className="contact-about-card" aria-labelledby="contact-about-title">
            <span className="contact-about-icon"><IconoAcompanamiento size={22} /></span>
            <span className="contact-eyebrow">AUTISI, EN COMUNIDAD</span>
            <h2 id="contact-about-title">Cada aporte ayuda a crecer</h2>
            <p>AutiSi reúne herramientas, información y conexiones para acompañar a personas autistas, familias y quienes forman parte de su entorno.</p>
            <h3>Podés escribirnos para:</h3>
            <ul>
              <li>Compartir una sugerencia o contarnos tu experiencia.</li>
              <li>Proponer un lugar inclusivo o una nueva colaboración.</li>
              <li>Ayudarnos a mejorar la plataforma.</li>
            </ul>
            <a className="contact-email-link" href="mailto:contacto@lugaresseseguros.app">
              <Mail size={17} /> contacto@lugaresseseguros.app <ArrowUpRight size={15} />
            </a>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default Contacto;
