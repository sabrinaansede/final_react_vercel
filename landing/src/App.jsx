import Header from './components/Header'
import Hero from './components/Hero'
import Pilares from './components/Pilares'
import QueEs from './components/QueEs'
import ComoFunciona from './components/ComoFunciona'
import Funciones from './components/Funciones'
import Comunidad from './components/Comunidad'
import FAQ from './components/FAQ'
import DescargarApp from './components/DescargarApp'
import Footer from './components/Footer'

function App() {
  return (
    <>
      <Header />
      <main id="contenido">
        <Hero />
        <Pilares />
        <QueEs />
        <ComoFunciona />
        <Funciones />
        <Comunidad />
        <FAQ />
        <DescargarApp />
      </main>
      <Footer />
    </>
  )
}

export default App
