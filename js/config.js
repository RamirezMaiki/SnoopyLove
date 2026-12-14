window.SNOOPY_CONFIG = {
  brandName: "Snoopy Love",
  partnerGeneral: "Amor",
  partnerDirect: "nene",
  startDate: "2024-08-16",

  dec16Special: {
    unlockAt: "2026-12-16T00:00:00",
    badge: "16 de diciembre",
    title: "Feliz mes, Amor",
    subtitle: "Un mensaje guardado especialmente para celebrar nuestro mes.",
    lockedMessage: "Este detalle estará disponible el 16 de diciembre. Mi amor por ti no tiene contador.",
    unlockedMessage: "Feliz mes, mi Amor ♥ Gracias por un mes más caminando juntos.",
    note: "Contigo aprendí que los días más simples también pueden sentirse especiales. Gracias por tu paciencia, tu cariño y por elegirme cada día. Te amo mucho, nene.",
    actionLabel: "Celebrar nuestro mes ♥"
  },

  music: {
    src: "assets/music/song.mp3",
    volume: 0.45
  },

  // 1) Ilustraciones principales (pon tus archivos en assets/snoopy/ y assets/woodstock/)
  artwork: {
    welcome: { src: "assets/snoopy/welcome.jpg", alt: "Snoopy y Woodstock", variant: "snoopy" },
    home: { src: "assets/snoopy/home.jpg", alt: "Snoopy", variant: "snoopy" },
    surprise: { src: "assets/woodstock/woodstock1.jpg", alt: "Woodstock", variant: "woodstock" }
  },

  // 2) Imagen de un cielo real (ej: "assets/sky/cielo.jpg")
  sky: {
    imageSrc: "assets/sky/cielo.jpg",
    alt: "Cielo de nuestra fecha"
  },

  // 3) Juego de Snoopy (paso 5)
  game: {
    targetHearts: 10,
    maxLives: 3,
    // Opcional: si pones un PNG transparente aquí, Snoopy lo usará en el juego;
    // si no existe, se dibuja Snoopy automáticamente.
    snoopySprite: "assets/snoopy/runner.png",
    winMessage: "¡Lo lograste, nene! Desbloqueaste los TikToks."
  },

  // 4) Feed estilo TikTok (paso 6)
  // Guarda tus videos descargados en la carpeta assets/tiktok/
  // y escribe SOLO el nombre del archivo en "file" (ej: "video1.mp4").
  // Si pones una ruta con carpeta (ej: "assets/photos/photo4.mp4"), también funciona.
  tiktokFeed: {
    folder: "assets/tiktok",
    videos: [
      {
        file: "tiktok (1).mp4",
        author: "@nosotros",
        caption: "Este me recordó a ti apenas lo vi, nene ♥",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (2).mp4",
        author: "@nosotros",
        caption: "Otro videito para sacarte una sonrisa hoy.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (3).mp4",
        author: "@nosotros",
        caption: "Para cuando me extrañes y quieras reírte un ratico.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (4).mp4",
        author: "@nosotros",
        caption: "Literalmente nosotros en cualquier día normal, Amor.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (5).mp4",
        author: "@nosotros",
        caption: "Lo guardé de una porque tenía tu vibra por todos lados.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (6).mp4",
        author: "@nosotros",
        caption: "Pausa obligatoria para recordarte lo mucho que te amo, nene.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (7).mp4",
        author: "@nosotros",
        caption: "Si el día estuvo pesado, mírate este y respira un poquito.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (8).mp4",
        author: "@nosotros",
        caption: "No sé por qué me dio tanta risa, pero tenía que mostrártelo.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (9).mp4",
        author: "@nosotros",
        caption: "Un poquito de cariño en formato vertical, solo para ti.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (10).mp4",
        author: "@nosotros",
        caption: "Cada vez que veo algo bonito o chistoso, mi cabeza te etiqueta.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (11).mp4",
        author: "@nosotros",
        caption: "Prometo que la próxima vez que nos veamos lo repetimos.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (12).mp4",
        author: "@nosotros",
        caption: "Gracias por hacer que hasta los ratos simples se sientan especiales.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (13).mp4",
        author: "@nosotros",
        caption: "Si ya llegaste hasta aquí, te debo un abrazo bien largo, Amor.",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (14).mp4",
        author: "@nosotros",
        caption: "Penúltimo de la tanda, pero mis ganas de verte no se acaban ♥",
        sound: "Sonido original · Snoopy Love"
      },
      {
        file: "tiktok (15).mp4",
        author: "@nosotros",
        caption: "Cerramos el feed como empezamos: eligiéndote siempre, nene.",
        sound: "Sonido original · Snoopy Love"
      }
    ]
  },

  // 5) Explosión de corazones en el paso 7 (Sorpresa)
  surpriseBoom: {
    clicksToExplode: 12,
    imageSrc: "assets/surprise/boom.png",
    caption: "¡Boom! Así de lleno me tienes el corazón, nene."
  },

  welcome: {
    title: "Para ti, Amor",
    subtitle: "Cada paso desbloquea el siguiente."
  },

  homeNote: "Elegirte sigue siendo mi parte favorita, Amor.",

  mascotLines: [
    "¡Guau! Feliz mes juntos, Amor ♥",
    "Woodstock dice que te ves increíble hoy, nene.",
    "Pista: hay un juego de Snoopy en el paso 5 y TikToks en el 6.",
    "Desde el 16 de agosto de 2024 todo mejora."
  ],

  starMessage: "16 de agosto de 2024: el día en que empezó nuestra historia, Amor.",

  letters: [
    {
      label: "Cuánto te amo",
      title: "Por si hoy lo olvidabas, nene",
      body: "Te amo en los días tranquilos, en las risas rápidas y también cuando el día se pone pesado. Me gusta cómo haces que lo cotidiano se sienta más ligero, Amor, y gracias por seguir caminando conmigo desde aquel 16 de agosto."
    },
    {
      label: "Días pesados",
      title: "Respira un momento, nene",
      body: "No tienes que cargarlo todo por tu cuenta ni resolver el mundo en una sola tarde. Si hoy estás cansada, suelta un poco el ritmo, apóyate en mí y recuerda que aquí sigo a tu lado, Amor."
    },
    {
      label: "Cuando me extrañes",
      title: "Llámame cuando quieras, nene",
      body: "Si en cualquier momento me extrañas, no lo pienses dos veces: llámame o mándame un audio, aunque sea solo para contarme cualquier bobada del día. Yo también estoy pensando en ti, Amor, y siempre voy a tener un ratico para escucharte."
    }
  ],

  // 6) Fotos del álbum (guarda tus imágenes en assets/photos/ y pon la ruta en src)
  photos: [
    { src: "assets/photos/photo1.jpeg", date: "27 de agosto de 2024", title: "Te Amo" },
    { src: "assets/photos/photo2.jpeg", date: "31 de diciembre de 2025", title: "Mucho" },
    { src: "assets/photos/photo3.jpeg", date: "16 de noviembre de 2025", title: "Lindo!!" }
  ],

  surpriseText: "Te amo, nene. Gracias por cada mes juntos desde el 16 de agosto de 2024."
};
