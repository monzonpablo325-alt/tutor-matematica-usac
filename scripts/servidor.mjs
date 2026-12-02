import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const raiz = new URL('../', import.meta.url);
const archivos = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/estilos.css', ['estilos.css', 'text/css']],
  ['/src/interfaz.mjs', ['src/interfaz.mjs', 'text/javascript']],
  ['/src/tutor.mjs', ['src/tutor.mjs', 'text/javascript']],
  ['/data/ejercicios.json', ['data/ejercicios.json', 'application/json']],
]);
const puerto = Number(process.env.PORT ?? 8080);

const servidor = createServer(async (solicitud, respuesta) => {
  if (solicitud.method !== 'GET' && solicitud.method !== 'HEAD') {
    respuesta.writeHead(405, { Allow: 'GET, HEAD' }).end('Método no permitido');
    return;
  }

  const ruta = solicitud.url?.split('?')[0];
  const archivo = archivos.get(ruta);
  if (!archivo) {
    respuesta.writeHead(404).end('Página no encontrada');
    return;
  }

  const [nombre, tipo] = archivo;
  try {
    const contenido = await readFile(new URL(nombre, raiz));
    respuesta.writeHead(200, {
      'Content-Type': `${tipo}; charset=utf-8`,
      'Content-Length': contenido.byteLength,
    });
    respuesta.end(solicitud.method === 'HEAD' ? undefined : contenido);
  } catch (error) {
    console.error(error.message);
    respuesta.writeHead(500).end('No se pudo cargar este recurso');
  }
});

servidor.on('error', (error) => {
  console.error(`No se pudo iniciar el tutor. ${error.message}`);
  process.exitCode = 1;
});
servidor.listen(puerto, '127.0.0.1', () => {
  console.log(`Tutor disponible en http://127.0.0.1:${servidor.address().port}`);
});
