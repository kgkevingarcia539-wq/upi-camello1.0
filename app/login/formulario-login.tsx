'use client';

import { useActionState, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  iniciarSesion,
  registrarse,
  type EstadoFormulario,
} from './actions';

const estadoInicial: EstadoFormulario = {};

const claseInput =
  'w-full rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500';
const claseEtiqueta =
  'block text-xs font-bold text-slate-500 uppercase mb-1';

export function FormularioLogin() {
  const searchParams = useSearchParams();
  const [modo, setModo] = useState<'entrar' | 'registro'>(
    searchParams.get('modo') === 'registro' ? 'registro' : 'entrar'
  );
  const next = searchParams.get('next') ?? '/veredas';

  const [estadoEntrar, accionEntrar, entrando] = useActionState(
    iniciarSesion,
    estadoInicial
  );
  const [estadoRegistro, accionRegistro, registrando] = useActionState(
    registrarse,
    estadoInicial
  );

  const esRegistro = modo === 'registro';
  const estado = esRegistro ? estadoRegistro : estadoEntrar;
  const pendiente = esRegistro ? registrando : entrando;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="grid grid-cols-2 gap-2 bg-slate-100 rounded-xl p-1 mb-6 text-sm font-bold">
        <button
          type="button"
          onClick={() => setModo('entrar')}
          className={`rounded-lg p-2 ${
            !esRegistro ? 'bg-white text-blue-800 shadow' : 'text-slate-500'
          }`}
        >
          Entrar
        </button>
        <button
          type="button"
          onClick={() => setModo('registro')}
          className={`rounded-lg p-2 ${
            esRegistro ? 'bg-white text-blue-800 shadow' : 'text-slate-500'
          }`}
        >
          Crear cuenta
        </button>
      </div>

      <form
        key={modo}
        action={esRegistro ? accionRegistro : accionEntrar}
        className="space-y-4"
      >
        <input type="hidden" name="next" value={next} />

        {esRegistro && (
          <div>
            <label htmlFor="nombre" className={claseEtiqueta}>
              Nombre completo
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              autoComplete="name"
              required
              placeholder="Ej: María Pérez"
              className={claseInput}
            />
          </div>
        )}

        <div>
          <label htmlFor="cedula" className={claseEtiqueta}>
            Número de cédula
          </label>
          <input
            id="cedula"
            name="cedula"
            type="text"
            inputMode="numeric"
            autoComplete="username"
            required
            placeholder="Ej: 1012345678"
            className={claseInput}
          />
        </div>

        <div>
          <label htmlFor="password" className={claseEtiqueta}>
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={esRegistro ? 'new-password' : 'current-password'}
            required
            minLength={6}
            placeholder="Mínimo 6 caracteres"
            className={claseInput}
          />
        </div>

        <div aria-live="polite">
          {estado.error && (
            <p className="bg-red-50 text-red-800 text-sm p-3 rounded-xl">
              {estado.error}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={pendiente}
          className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-black rounded-xl p-3"
        >
          {pendiente
            ? 'Un momento...'
            : esRegistro
              ? 'Crear cuenta'
              : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
