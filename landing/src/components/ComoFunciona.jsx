import { ArrowRight } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'
import { IconoHerramientasEstrategias, IconoMapa, IconoPerfil } from './AppIcons'

const steps = [
  { number: '01', icon: IconoPerfil, title: 'Creá tu cuenta', description: 'Elegí el perfil que mejor te represente al registrarte.' },
  { number: '02', icon: IconoMapa, title: 'Explorá las secciones', description: 'Conocé el mapa, las técnicas, las listas, la información y la comunidad.' },
  { number: '03', icon: IconoHerramientasEstrategias, title: 'Usá lo que te sirva', description: 'Recorré AutiSi a tu ritmo y volvé a tus herramientas cuando las necesites.' },
]

const ComoFunciona = () => (
  <section id="como-funciona" className="scroll-mt-24 bg-primary-light pt-12 pb-10 sm:pt-16 sm:pb-12">
    <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
      <div className="max-w-md">
        <span className="text-xs font-extrabold uppercase tracking-[.14em] text-teal-dark">Empezá a tu ritmo</span>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">Conocé AutiSi paso a paso</h2>
        <p className="mt-4 text-base leading-relaxed text-gray-500">No hace falta usar todo de una vez. Explorá las opciones y elegí las que te resulten útiles.</p>
        <a href={`${APP_URL}/registro`} className="mt-6 inline-flex items-center gap-2 font-extrabold text-primary-dark hover:text-navy">Crear mi cuenta <ArrowRight size={17} /></a>
      </div>
      <div className="grid gap-3">
        {steps.map(({ number, icon: Icon, title, description }, index) => (
          <article key={number} className="flex items-start gap-4 rounded-2xl border border-primary/15 bg-white p-4 shadow-sm sm:p-5">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${index === 0 ? 'bg-primary-light text-primary' : index === 1 ? 'bg-teal-light text-teal-dark' : 'bg-orange/10 text-orange'}`}><Icon size={22} /></span>
            <div className="min-w-0"><span className="text-[11px] font-extrabold tracking-widest text-gray-400">PASO {number}</span><h3 className="mt-1 font-extrabold text-navy">{title}</h3><p className="mt-1 text-sm leading-relaxed text-gray-500">{description}</p></div>
          </article>
        ))}
      </div>
    </div>
  </section>
)

export default ComoFunciona
