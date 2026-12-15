import { useState } from 'react'

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null)

  const faqs = [
    {
      question: '¿AutiSi es gratuita?',
      answer: 'Sí. Las funciones disponibles actualmente son gratuitas. AutiSi Plus está en preparación y todavía no habilita suscripciones ni cobros.'
    },
    {
      question: '¿Cómo instalo AutiSi en mi dispositivo?',
      answer: 'Desde el botón “Descargar AutiSi” vas a la aplicación web. Abrila en un navegador compatible y elegí “Instalar aplicación” o “Agregar a pantalla de inicio”. En iPhone o iPad, usá Safari y la opción Compartir.'
    },
    {
      question: '¿Necesito diagnóstico para usar la app?',
      answer: 'No hace falta contar con un diagnóstico para crear una cuenta o consultar los recursos disponibles. Podés elegir el tipo de perfil que mejor te represente.'
    },
    {
      question: '¿Qué perfiles puedo elegir?',
      answer: 'Al registrarte podés elegir persona autista, padre, madre o acompañante, profesional, o local o establecimiento.'
    },
    {
      question: '¿Necesito conexión a internet?',
      answer: 'Sí. Para cargar la información, acceder a las funciones conectadas y guardar cambios en tu cuenta necesitás conexión a internet.'
    },
    {
      question: '¿AutiSi está en Google Play o App Store?',
      answer: 'La landing abre la aplicación web de AutiSi, que podés agregar a la pantalla de inicio desde un navegador compatible. No hay enlaces de descarga desde las tiendas integrados en este proyecto.'
    }
  ]

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section id="faq" className="section-anchor py-14 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-primary mb-4">
            Preguntas Frecuentes
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Todo lo que necesitás saber sobre AutiSi.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100"
            >
              <button
                onClick={() => toggleFAQ(index)}
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
                className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
              >
                <span className="text-base font-bold text-gray-700 pr-4">
                  {faq.question}
                </span>
                <span className="text-primary text-2xl font-light flex-shrink-0" aria-hidden="true">
                  {openIndex === index ? '−' : '+'}
                </span>
              </button>
              <div
                id={`faq-answer-${index}`}
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="px-6 pb-5 pt-0">
                  <p className="text-gray-600 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FAQ
