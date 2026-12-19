/**
 * Límite máximo de caracteres permitido para la carta dirigida a Papá Noel.
 */
export const LIMITE_CARACTERES_CARTA = 500;

/**
 * Datos de entrada necesarios para generar la respuesta de Papá Noel.
 */
export interface DatosCarta {
  nombre: string;
  ciudad: string;
  carta: string;
}

/**
 * Representación pública de una carta procesada y respondida por Papá Noel.
 */
export interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

/**
 * Registro completo de una carta recibida y su respuesta correspondiente.
 */
export interface RegistroCarta extends CartaReciente {
  carta?: string;
}

type PlantillaRespuesta = (datos: {
  nombre: string;
  ciudad: string;
  detalleCarta: string;
}) => string;

/**
 * Extrae una breve mención respetuosa sobre el contenido de la carta
 * para dar mayor calidez sin depender de modelos externos.
 */
function resumirIntencionCarta(carta: string): string {
  const texto = carta.toLowerCase();

  if (/(familia|mamá|papá|abuel|herman|amig)/.test(texto)) {
    return "Me conmovió especialmente leer el cariño con el que pensás en tus seres queridos.";
  }
  if (/(paz|amor|salud|alegr|felicidad|abrazo)/.test(texto)) {
    return "Tus buenos deseos llenan de luz nuestro taller en estos días tan fríos.";
  }
  if (/(libro|cuento|música|guitarra|dibujo|pintura|bicicleta|juguete)/.test(texto)) {
    return "Ya tomé nota en mi libreta dorada de cada ilusión que compartiste conmigo.";
  }
  return "Leí cada palabra con una gran sonrisa junto a la chimenea del Polo Norte.";
}

const PLANTILLAS_PAPA_NOEL: PlantillaRespuesta[] = [
  ({ nombre, ciudad, detalleCarta }) =>
    `Querido/a ${nombre}:\n\n` +
    `¡Jo, jo, jo! Muchas gracias por enviarme tu carta desde ${ciudad}. ${detalleCarta}\n\n` +
    `Aquí en el Polo Norte los elfos están trabajando sin descanso entre lazos rojos y papel de regalo, mientras yo reviso la ruta sobre ${ciudad} para la gran noche. Rodolfo ya tiene la nariz brillando con fuerza para guiar nuestro trineo entre las nubes de invierno.\n\n` +
    `Seguí contagiando alegría a quienes te rodean. ¡Muy pronto nos vemos bajo el cielo estrellado!\n\n` +
    `Con todo mi cariño,\nPapá Noel, Polo Norte`,

  ({ nombre, ciudad, detalleCarta }) =>
    `Hola, ${nombre}, hasta ${ciudad}:\n\n` +
    `Gracias de corazón por tomarte el tiempo de escribirme esta carta tan especial. ${detalleCarta}\n\n` +
    `Esta mañana leí tus líneas frente a los elfos del correo y todos aplaudieron de emoción. Ahora mismo estamos preparando el trineo con campanas nuevas, y Rodolfo practica sus mejores vuelos para iluminar el camino hacia ${ciudad} sin perder ni una estrella.\n\n` +
    `Guardá un lugar en tu corazón para la magia de estas fiestas.\n\n` +
    `Un abrazo gigante,\nPapá Noel, Polo Norte`,

  ({ nombre, ciudad, detalleCarta }) =>
    `Estimado/a ${nombre} en ${ciudad}:\n\n` +
    `¡Qué alegría enorme recibir tu carta en nuestro buzón nevado! Te agradezco muchísimo por confiarme tus pensamientos e ilusiones. ${detalleCarta}\n\n` +
    `Los elfos carpinteros y yo ya marcamos ${ciudad} en el mapa brillante del taller. El trineo está casi listo y Rodolfo se encarga de revisar que cada cascabel suene afinado antes de emprender el viaje nocturno.\n\n` +
    `Deseo que esta Navidad llene tu hogar de paz, chocolate caliente y hermosos recuerdos.\n\n` +
    `Con afecto navideño,\nPapá Noel, Polo Norte`,

  ({ nombre, ciudad, detalleCarta }) =>
    `Para ${nombre}, con destino a ${ciudad}:\n\n` +
    `Mil gracias por esta carta tan cálida que acaba de llegar al Polo Norte. ${detalleCarta}\n\n` +
    `Entre galletas de jengibre y música de villancicos, los elfos ordenan los últimos paquetes mientras Rodolfo lidera al equipo de renos frente al trineo. Tené por seguro que nuestra brújula mágica apuntará derechito hacia ${ciudad} en Nochebuena.\n\n` +
    `Nunca dejes de creer en la bondad ni en los pequeños milagros de cada día.\n\n` +
    `Tu amigo de siempre,\nPapá Noel, Polo Norte`,
];

/**
 * Genera una respuesta cálida y festiva de Papá Noel a partir de plantillas en español.
 *
 * Nota de arquitectura: esta función mantiene una firma simple y aislada para poder
 * reemplazarse fácilmente en el futuro por una llamada a un modelo de IA (ej. Gemini).
 */
export function generarRespuesta({ nombre, ciudad, carta }: DatosCarta): string {
  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const detalleCarta = resumirIntencionCarta(carta);

  // Selección variada usando el contenido y un componente aleatorio suave
  const indice = Math.floor(Math.random() * PLANTILLAS_PAPA_NOEL.length);
  const plantilla = PLANTILLAS_PAPA_NOEL[indice];

  return plantilla({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    detalleCarta,
  });
}
