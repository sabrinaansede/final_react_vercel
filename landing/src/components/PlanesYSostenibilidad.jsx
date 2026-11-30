import { ArrowRight, Building2, GraduationCap, HeartHandshake, MapPinned, Stethoscope, Store } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'

const alliances = [
  { icon: Stethoscope, label: 'Centros terapéuticos y profesionales', tone: 'bg-sky text-primary' },
  { icon: GraduationCap, label: 'Instituciones educativas', tone: 'bg-teal-light text-teal-dark' },
  { icon: HeartHandshake, label: 'Organizaciones inclusivas', tone: 'bg-orange/10 text-orange' },
  { icon: Building2, label: 'Espacios que quieran sumarse', tone: 'bg-[#FCEEF5] text-[#961E67]' },
]

const Plans = () => (
  <section id="planes" className="border-t border-sky-deep/60 bg-[#F5F8FA] pt-12 pb-16 sm:pt-16 sm:pb-20">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="text-xs font-extrabold uppercase tracking-[.14em] text-teal-dark">Acceso para cada etapa</span>
        <h2 className="mt-3 text-3xl font-extrabold text-navy sm:text-4xl">Planes AutiSi</h2>
        <p className="mt-3 text-base leading-relaxed text-gray-600">Empezá gratis y conocé AutiSi. La experiencia Plus está en preparación; sus beneficios y condiciones se comunicarán cuando estén confirmados.</p>
      </div>

      <div className="mx-auto grid max-w-5xl items-stretch gap-4 md:grid-cols-3">
        <article className="flex flex-col rounded-[1.75rem] border border-sky-deep bg-[#F2F8FE] p-6 sm:p-7">
          <span className="text-xs font-extrabold uppercase tracking-wider text-primary-dark">Para empezar</span>
          <h3 className="mt-2 text-2xl font-extrabold text-navy">Plan gratuito</h3>
          <p className="mt-2 min-h-12 text-sm leading-relaxed text-gray-600">Acceso gratuito a las herramientas principales de AutiSi.</p>
          <ul className="mt-5 flex-1 space-y-3 border-t border-dashed border-primary/25 pt-5 text-sm text-gray-700">
            {['Buscar lugares inclusivos', 'Calificar y compartir lugares', 'Filtros personalizados', 'Rutas adaptadas', 'Acceso a profesionales capacitados'].map(item => <li key={item} className="flex gap-2"><span className="font-black text-teal-dark">✓</span>{item}</li>)}
          </ul>
          <a href={`${APP_URL}/registro`} className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-primary-dark">Crear cuenta gratis <ArrowRight size={16} /></a>
        </article>

        <article className="relative flex flex-col overflow-hidden rounded-[1.75rem] border-2 border-orange/50 bg-[#FFF3E9] p-6 shadow-lg shadow-orange/10 md:-my-3 sm:p-7">
          <span className="absolute right-5 top-5 rounded-full bg-orange px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">En preparación</span>
          <span className="mt-8 text-xs font-extrabold uppercase tracking-wider text-orange">Más por descubrir</span>
          <h3 className="mt-2 text-2xl font-extrabold text-navy">AutiSi Plus</h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-700">Estamos definiendo sus beneficios y condiciones antes de habilitarlo.</p>
          <div className="my-5 flex-1 rounded-2xl border border-orange/20 bg-white/75 p-4 text-sm leading-relaxed text-gray-600">La información se actualizará en esta sección cuando el plan esté listo para ofrecerse.</div>
          <a href={`${APP_URL}/autisi-plus`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-orange px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#D95D43]">Conocer AutiSi Plus <ArrowRight size={16} /></a>
        </article>

        <article className="flex flex-col rounded-[1.75rem] border border-teal/25 bg-[#F1FAF8] p-6 sm:p-7">
          <span className="text-xs font-extrabold uppercase tracking-wider text-teal-dark">Crecer en comunidad</span>
          <h3 className="mt-2 text-2xl font-extrabold text-navy">Alianzas</h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">AutiSi también se construye junto a quienes acompañan y crean espacios accesibles.</p>
          <ul className="mt-5 flex-1 space-y-3 border-t border-dashed border-teal/30 pt-5 text-sm text-gray-700">
            {alliances.map(({ icon: Icon, label, tone }) => <li key={label} className="flex items-center gap-2.5"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={16} /></span><span>{label}</span></li>)}
          </ul>
          <a href="#contacto" className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-teal/40 bg-white px-4 py-2.5 text-sm font-extrabold text-teal-dark transition hover:bg-teal-light">Quiero formar parte <ArrowRight size={16} /></a>
        </article>
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-[1.5rem] border border-gray-100 bg-[#F8FAFC] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-orange shadow-sm"><Store size={21} /></span><div><h3 className="font-extrabold text-navy">Lugares destacados</h3><p className="mt-1 max-w-2xl text-sm leading-relaxed text-gray-600">Comercios y espacios pueden dar visibilidad a sus servicios accesibles dentro de la plataforma.</p></div></div>
        <a href="#contacto" className="inline-flex shrink-0 items-center gap-2 font-extrabold text-primary-dark hover:text-teal-dark">Conocer más <ArrowRight size={16} /></a>
      </div>
      <p className="mt-4 text-center text-xs leading-relaxed text-gray-500"><MapPinned size={14} className="mr-1 inline" />La información sobre planes y alianzas puede actualizarse a medida que AutiSi confirme nuevas opciones.</p>
    </div>
  </section>
)

export default Plans
