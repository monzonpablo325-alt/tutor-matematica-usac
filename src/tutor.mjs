const FORMATO_RESPUESTA = 'Escribe números separados por comas, como 1/2, -3, o escribe «sin solución».';

function leerNumero(texto) {
  const fraccion = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(texto);
  if (fraccion) {
    const denominador = BigInt(fraccion[2]);
    if (denominador === 0n) return null;
    return { numerador: BigInt(fraccion[1]), denominador };
  }

  const decimal = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(texto);
  if (!decimal) return null;

  const [, signo, parteEntera, digitosDecimales = ''] = decimal;
  const magnitud = BigInt(parteEntera + digitosDecimales);
  return {
    numerador: signo === '-' ? -magnitud : magnitud,
    denominador: 10n ** BigInt(digitosDecimales.length),
  };
}

function sonIguales(primera, segunda) {
  return primera.numerador * segunda.denominador === segunda.numerador * primera.denominador;
}

function sinDuplicados(valores) {
  return valores.filter((valor, indice) =>
    valores.findIndex((otro) => sonIguales(valor, otro)) === indice,
  );
}

function raizCuadradaEntera(numero) {
  let inferior = 0n;
  let superior = numero + 1n;
  while (superior - inferior > 1n) {
    const medio = (inferior + superior) / 2n;
    if (medio * medio <= numero) inferior = medio;
    else superior = medio;
  }
  return inferior;
}

function raicesDelNumerador([constante, lineal = 0n, cuadratico = 0n], id) {
  if (cuadratico === 0n) {
    if (lineal !== 0n) return [{ numerador: -constante, denominador: lineal }];
    if (constante !== 0n) return [];
    throw new Error(`El ejercicio ${id} tiene un numerador idénticamente cero.`);
  }

  const discriminante = lineal * lineal - 4n * cuadratico * constante;
  if (discriminante < 0n) return [];

  const raiz = raizCuadradaEntera(discriminante);
  if (raiz * raiz !== discriminante) {
    throw new Error(`El ejercicio ${id} tiene raíces irracionales, fuera del alcance del tutor.`);
  }

  const denominador = 2n * cuadratico;
  if (raiz === 0n) return [{ numerador: -lineal, denominador }];
  return [
    { numerador: -lineal + raiz, denominador },
    { numerador: -lineal - raiz, denominador },
  ];
}

function coeficientesExactos(coeficientes, longitudMaxima, id) {
  if (!Array.isArray(coeficientes) || coeficientes.length === 0 ||
      coeficientes.length > longitudMaxima || !Array.from(coeficientes).every(Number.isSafeInteger)) {
    throw new Error(`El ejercicio ${id} tiene coeficientes fuera de los grados o rangos admitidos.`);
  }
  return coeficientes.map((coeficiente) => BigInt(coeficiente));
}

export function evaluarRespuesta(ejercicio, entrada) {
  if (typeof entrada !== 'string' || entrada.length > 256) {
    return { estado: 'invalida', mensaje: FORMATO_RESPUESTA };
  }

  const texto = entrada.trim().replaceAll('−', '-');
  const indicaSinSolucion = /^sin\s+soluci(?:[oó]n|ones)$/iu.test(texto);
  const valores = indicaSinSolucion ? [] : texto.split(',').map((parte) => leerNumero(parte.trim()));
  if (valores.includes(null)) return { estado: 'invalida', mensaje: FORMATO_RESPUESTA };

  const { id, ecuacion, pistas } = ejercicio;
  const numerador = coeficientesExactos(ecuacion.numerador, 3, id);
  const [constante, lineal = 0n] = coeficientesExactos(ecuacion.denominador ?? [1], 2, id);
  if (constante === 0n && lineal === 0n) {
    throw new Error(`El ejercicio ${id} tiene un denominador idénticamente cero.`);
  }

  const perteneceAlDominio = ({ numerador, denominador }) =>
    constante * denominador + lineal * numerador !== 0n;
  const soluciones = raicesDelNumerador(numerador, id).filter(perteneceAlDominio);
  const candidatos = sinDuplicados(valores);
  const pista = pistas[0];

  if (!candidatos.every(perteneceAlDominio)) {
    return {
      estado: 'incorrecta',
      mensaje: 'Al menos un valor hace cero el denominador. Revisa las restricciones de la ecuación original.',
      pista,
    };
  }

  if (!candidatos.every((valor) => soluciones.some((solucion) => sonIguales(valor, solucion)))) {
    return {
      estado: 'incorrecta',
      mensaje: 'Al menos un valor propuesto no satisface la ecuación. Sustituye cada valor para comprobarlo.',
      pista,
    };
  }

  if (candidatos.length === soluciones.length) {
    return { estado: 'correcta', mensaje: 'Correcto. Identificaste el conjunto de soluciones reales.' };
  }

  if (indicaSinSolucion) {
    return { estado: 'incorrecta', mensaje: 'La ecuación tiene al menos una solución real. Revisa el despeje.', pista };
  }

  return { estado: 'parcial', mensaje: 'Los valores que diste son correctos. Todavía falta al menos una solución.', pista };
}
