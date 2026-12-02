import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { evaluarRespuesta } from '../src/tutor.mjs';

const [ejercicios, casos] = await Promise.all(
  ['ejercicios.json', 'casos.json'].map(async (archivo) => {
    const contenido = await readFile(new URL(`../data/${archivo}`, import.meta.url), 'utf8');
    return JSON.parse(contenido);
  }),
);

const porId = new Map(ejercicios.map((ejercicio) => [ejercicio.id, ejercicio]));

test('cada ejercicio tiene un ID único, pistas y al menos un caso correcto', () => {
  assert.ok(ejercicios.length > 0);
  assert.equal(porId.size, ejercicios.length);
  for (const ejercicio of ejercicios) {
    assert.ok(ejercicio.pistas.length >= 2, ejercicio.id);
    assert.ok(ejercicio.explicacion.trim(), ejercicio.id);
    assert.ok(casos.some((caso) => caso.ejercicio === ejercicio.id && caso.esperado === 'correcta'), ejercicio.id);
  }
});

for (const { ejercicio, respuesta, esperado } of casos) {
  test(`${ejercicio} · ${JSON.stringify(respuesta)} → ${esperado}`, () => {
    assert.ok(porId.has(ejercicio), `El ejercicio ${ejercicio} no existe`);
    const resultado = evaluarRespuesta(porId.get(ejercicio), respuesta);
    assert.equal(resultado.estado, esperado);
    assert.ok(resultado.mensaje.trim());
  });
}
