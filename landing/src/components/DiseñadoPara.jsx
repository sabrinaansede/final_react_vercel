const DiseñadoPara = () => {
  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-center">
          
          <div className="lg:col-span-2 relative min-w-0">
            <img
              src="/assets/chica_autismo.jpg"
              alt="Una niña compartiendo una actividad con su familia"
              className="relative w-full max-h-[420px] lg:max-h-none rounded-[1.75rem] object-cover aspect-[4/3] lg:aspect-[3/4]"
              loading="lazy"
            />
          </div>

          <div className="lg:col-span-3 min-w-0">
            <span className="text-xs font-extrabold uppercase tracking-[.14em] text-teal-dark">Un espacio compartido</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-navy mt-3 mb-4 leading-tight">
              Un lugar donde cada experiencia tiene espacio
              {' '}
              <span className="text-primary">forma de sentir y vivir.</span>
            </h2>
            
            <p className="text-gray-700 text-base leading-relaxed mb-6 max-w-2xl">
              AutiSi está pensado para personas autistas, familias y acompañantes, profesionales y espacios que buscan recursos para organizarse, informarse y acompañar distintas experiencias.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['Personas autistas', 'Recursos para explorar y elegir a tu manera.', 'bg-sky text-primary'],
                ['Familias y acompañantes', 'Ideas y herramientas para acompañar.', 'bg-teal-light text-teal-dark'],
                ['Profesionales', 'Un espacio para acercar opciones de apoyo.', 'bg-orange/10 text-orange'],
                ['Espacios inclusivos', 'Lugares que quieren ser más accesibles.', 'bg-[#FCEEF5] text-[#961E67]'],
              ].map(([title, description, color]) => (
                <article key={title} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm shadow-navy/[.035]">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-extrabold ${color}`}>{title}</span>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{description}</p>
                </article>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default DiseñadoPara
