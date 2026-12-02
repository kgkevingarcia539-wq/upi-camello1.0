import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { FormularioLogin } from './formulario-login';

export const metadata: Metadata = {
  title: 'Entrar · upi-camello',
};

export default function PaginaLogin() {
  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-blue-950 to-blue-600 text-white p-6 shadow-lg">
        <div className="max-w-md mx-auto">
          <Link href="/" className="text-3xl font-black">
            🌤️ upi-camello
          </Link>
          <p className="mt-1 text-sm text-blue-100">
            Entra con tu número de cédula
          </p>
        </div>
      </header>

      <section className="max-w-md mx-auto p-4 mt-4">
        <Suspense
          fallback={
            <div className="bg-white rounded-2xl shadow-lg p-6 h-80 animate-pulse" />
          }
        >
          <FormularioLogin />
        </Suspense>

        <p className="text-center text-sm mt-6">
          <Link href="/" className="text-blue-700 font-bold">
            ← Volver al inicio
          </Link>
        </p>
      </section>
    </main>
  );
}
