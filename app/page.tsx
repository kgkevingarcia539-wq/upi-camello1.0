import Link from 'next/link';

const funciones = [
  {
    icono: '🌦️',
    titulo: 'Clima por vereda',
    texto:
      'Temperatura, lluvia, viento y pronóstico por horas y días para cada vereda de Barranca de Upía.',
  },
  {
    icono: '🌱',
    titulo: 'Humedad del suelo',
    texto:
      'Una estimación de qué tan húmeda está la tierra, para decidir mejor cuándo sembrar o regar.',
  },
  {
    icono: '🗺️',
    titulo: 'Mapa rural',
    texto:
      'Ubica veredas y fincas en el mapa y calcula la distancia desde donde estás.',
  },
  {
    icono: '🏡',
    titulo: 'Mi finca',
    texto: 'Consulta el clima justo en la ubicación de tu finca.',
  },
];

export default function PaginaInicio() {
  return (
    <main className="min-h-screen bg-slate-100">
      <section className="bg-gradient-to-br from-blue-950 via-blue-800 to-sky-500 text-white">
        <div className="max-w-5xl mx-auto px-4 pt-6 pb-16">
          <nav className="flex items-center justify-between">
            <span className="text-2xl font-black">🌤️ upi-camello</span>
            <Link
              href="/login"
              className="bg-white/15 hover:bg-white/25 rounded-xl px-4 py-2 text-sm font-bold"
            >
              Entrar
            </Link>
          </nav>

          <div className="mt-14 max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wide text-sky-200">
              Barranca de Upía · Meta · Colombia
            </p>
            <h1 className="mt-3 text-4xl sm:text-5xl font-black leading-tight">
              El clima y la tierra de tu vereda, en tu celular
            </h1>
            <p className="mt-4 text-lg text-blue-100">
              Información del clima y de la humedad del suelo pensada para
              quienes trabajan el campo en la región del río Upía.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/login?modo=registro"
                className="bg-white text-blue-800 hover:bg-blue-50 rounded-xl px-6 py-3 font-black text-center"
              >
                Crear mi cuenta
              </Link>
              <Link
                href="/login"
                className="border border-white/60 hover:bg-white/10 rounded-xl px-6 py-3 font-bold text-center"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 -mt-8 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {funciones.map((f) => (
            <article
              key={f.titulo}
              className="bg-white rounded-2xl shadow p-5 border border-slate-200"
            >
              <p className="text-3xl">{f.icono}</p>
              <h2 className="mt-2 text-lg font-black text-slate-800">
                {f.titulo}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{f.texto}</p>
            </article>
          ))}
        </div>

        <p className="text-center text-sm text-slate-600 mt-10">
          Para usar la aplicación necesitas entrar con tu número de cédula.
        </p>
      </section>

      <footer className="text-center text-xs text-slate-500 pb-8">
        Datos meteorológicos de Open-Meteo · Estimaciones del modelo
      </footer>
    </main>
  );
}
