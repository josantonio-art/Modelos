// Contenido del cuaderno. Cada pliego son dos páginas abiertas.
// lugar: [x, y, ancho, giro], en centésimas del ancho del pliego (el doblez está en 50; el alto es 62.5).
// movil: [margen izquierdo, ancho] en celular, donde las páginas se leen hacia abajo.
// epoca: ese pliego pasa a ser el primero durante su mes.

const PLIEGOS = [
  {
    id: "risa",
    pestana: "la risa",
    epoca: "amor",
    piezas: [
      { foto: "risa", alt: "Una risa escondida detrás de dos manos con las uñas rojas", lugar: [0, 0, 63, 0], alto: 62.5, enfoque: "22% 50%", sangre: true },
      { titulo: "Casi.", texto: "Las manos llegaron a tiempo a la boca. A los ojos ya no.\n\nHay risas que se pueden tapar. Esta salió por los lentes.", lugar: [67, 11, 29, -1], movil: [8, 82] },
      { trazo: "corazon", lugar: [84, 45, 8, 9], movil: [68, 16] },
    ],
  },
  {
    id: "camarita",
    pestana: "la cámara",
    piezas: [
      { foto: "camarita", alt: "Una lengua afuera frente al espejo, con la cámara de juguete en la mano", lugar: [3.5, 5, 43, -1.6], movil: [3, 92], cinta: "arriba" },
      { trazo: "circulo", lugar: [22.5, 7.2, 13, -6], movil: null },
      { trazo: "flecha", lugar: [30, 20, 9, 0], movil: null },
      { titulo: "La culpable", texto: "Entra entre dos dedos. Ve todo medio borroso y nunca sabe qué hora es. Casi todo este cuaderno salió de ahí adentro.", lugar: [6, 34, 38, 1], movil: [6, 86] },
      { titulo: "El testigo", texto: "Lo vio todo y no va a decir nada.", lugar: [57, 5, 36, -1.5], movil: [22, 72] },
      { foto: "pinguino", alt: "Un pingüino de peluche, de perfil contra una pared blanca", lugar: [53.5, 21, 42, 2.2], movil: [5, 90], cinta: "esquinas" },
      { texto: "(salió de perfil, como en los billetes)", lugar: [59, 49, 34, -1], movil: [14, 80], chico: true },
    ],
  },
  {
    id: "minuto",
    pestana: "1:52",
    piezas: [
      { titulo: "Un minuto y 52 segundos", lugar: [4, 2.5, 45, -1], movil: [6, 88] },
      { foto: "pasillo", alt: "Selfie en un pasillo, con los apuntes y tres lapiceros en la mano de atrás", lugar: [3, 12, 42, -1.2], movil: [2, 90], hora: "02:10:51" },
      { texto: "El pasillo, con tanta luz, y la cámara jurando que eran las dos de la mañana.", lugar: [4.5, 40, 23, -1], movil: [8, 80] },
      { foto: "ascensor", alt: "Cuatro caras apretadas en el espejo de un ascensor", lugar: [30, 32, 38, 2], movil: [8, 90], hora: "02:11:14" },
      { texto: "El ascensor: cuatro caras y ni una mirando al mismo sitio.", lugar: [70.5, 45, 25, 1.5], movil: [16, 76] },
      { foto: "exposicion", alt: "Esculturas blancas y una pieza naranja con forma de llama en una exposición", lugar: [55, 4, 41, 1], movil: [3, 90], hora: "02:12:43" },
      { texto: "Y abajo, entre tanta estatua blanca, algo que parecía un corazón en llamas.", lugar: [70.5, 29.5, 26, -1], movil: [8, 82] },
    ],
  },
  {
    id: "patio",
    pestana: "el patio",
    piezas: [
      { titulo: "Descalzos", texto: "El piso mojado, la noche encima y los zapatos quién sabe dónde.\n\nHay sombreros, pañuelos, una banda dorada. Y todos caben en la foto.", lugar: [2.5, 5, 18.5, -1.5], movil: [6, 86] },
      { foto: "patio", alt: "Grupo de baile en un patio de noche, con faldas, sombreros de paja y pañuelos", lugar: [22.5, 3.5, 73.5, 0.6], movil: [2, 96], cinta: "esquinas" },
      { trazo: "sombrero", lugar: [4, 49, 14, -8], movil: [64, 26] },
    ],
  },
  {
    id: "reno",
    pestana: "el bus",
    epoca: "navidad",
    piezas: [
      { foto: "reno", alt: "Media sonrisa en un bus, con una vincha de reno y un Papá Noel pequeñito", lugar: [4, 5, 28, -2], movil: [4, 74], cinta: "arriba" },
      { trazo: "cuernos", lugar: [35, 4, 11, 8], movil: null },
      { titulo: "Reno a bordo", texto: "Un Papá Noel chiquitito agarrado del cuerno para no caerse en las curvas.\n\nMedia cara entró en la foto. La sonrisa entró casi entera.", lugar: [33.5, 15, 14.8, 1], movil: [12, 82] },
      { titulo: "Rosadito", texto: "El billete posó mejor que nadie. Atrás, la Navidad esperando su turno.", lugar: [53, 32, 17, -2], movil: [6, 76] },
      { trazo: "estrella", lugar: [56, 12, 9, 10], movil: null },
      { foto: "billete", alt: "Vestido de flores azules y un billete rosado sostenido con las dos manos", lugar: [71.5, 4, 24, 1.6], movil: [22, 70], cinta: "esquinas" },
    ],
  },
  {
    id: "espejo",
    pestana: "el espejo",
    piezas: [
      { foto: "banderines", alt: "Banderines celestes y verdes colgados en un salón", lugar: [-1, 5, 102, -0.8], movil: [-2, 104] },
      { titulo: "Celeste, verde, celeste", texto: "Alguien recortó cada banderín a mano. Se nota, y por eso son bonitos.", lugar: [5, 20, 42, -1], movil: [6, 84] },
      { foto: "espejo", alt: "Foto frente a un espejo, con casaca de jean y un bolso marrón al lado", lugar: [61, 5, 30, 2], movil: [14, 72], cinta: "arriba" },
      { titulo: "Antes de salir", texto: "Casaca de jean, prendedor bien puesto y un bolso donde entra el día entero.", lugar: [17, 41, 32, 1], movil: [10, 80] },
      { trazo: "flecha", lugar: [50, 43, 9, -62], movil: null },
    ],
  },
  {
    id: "parque",
    pestana: "el parque",
    piezas: [
      { foto: "parque", alt: "Un parque al anochecer, con los faroles recién prendidos", lugar: [0, 0, 100, 0], alto: 62.5, enfoque: "40% 50%", sangre: true },
      { titulo: "Faroles prendidos", texto: "La cámara dijo que eran las 2:27 de la tarde. El cielo dijo otra cosa. Le creímos al cielo.", lugar: [55, 38, 38, -1.5], movil: [8, 84], retazo: true },
      { vacia: "aquí va la próxima", lugar: [7, 31, 22, -5], movil: [24, 54] },
    ],
  },
];
