export const initialWeddingData = {
  _datesSyncedOct89: true,
  couple: {
    bride: "Yanet",
    groom: "Julián",
    date: "2027-10-09T21:00:00",
    venue: "Ituzaingó · Buenos Aires",
    address: "Ituzaingó, Buenos Aires",
    totalBudget: 25000000,
    currency: "ARS",
    avatarUrl: "/assets/couple.jpg",
    heroImageUrl: "/assets/couple.jpg",
    rsvpDeadline: "1 de Septiembre de 2027",
    invitationMessage:
      "Love never fails. Nos llena el corazón de alegría compartir con vos el comienzo de nuestra vida juntos.",
    storyHeadline: "Nuestra Historia",
    storyNarrative:
      "Todo empezó como empiezan las mejores historias: compartiendo los momentos simples. Entre charlas infinitas, cafés con tostadas de palta, caminatas al aire libre y escapadas a la naturaleza, descubrimos que juntos cualquier plan se vuelve nuestro lugar favorito. Con el tiempo fuimos construyendo nuestro propio equipo, acompañándonos en cada proyecto, cada meta y cada sueño que nos propusimos. En noviembre de 2026, dimos el paso de comprometernos con la certeza de querer caminar toda la vida a la par. Hoy estamos listos para celebrar este amor rodeados de las personas que más queremos. El 8 de octubre de 2027 daremos el 'sí' en el civil, y el 9 de octubre los esperamos para brindar, bailar y festejar el comienzo de nuestra próxima gran aventura: nuestra vida de casados y nuestra luna de miel en Bariloche.",
    music: {
      enabled: true,
      trackTitle: "Die With A Smile — Lady Gaga & Bruno Mars",
      songUrl: "/sounds/wedding-song.mp3",
      foleyCrackUrl: "/sounds/wax-crack.mp3",
      foleySlideUrl: "/sounds/paper-slide.mp3"
    },
    moderatePhotosBeforePublish: false,
    moderateWishesBeforePublish: false,
    civil: {
      enabled: true,
      title: "Ceremonia Civil",
      date: "2027-10-08T11:30:00",
      venue: "Registro Civil de Ituzaingó",
      address: "Ituzaingó, Buenos Aires",
      mapsUrl: "https://maps.google.com/?q=Ituzaingo+Buenos+Aires",
      wazeUrl: "https://waze.com/ul?q=Ituzaingo+Buenos+Aires",
      directions:
        "Les pedimos puntualidad (15 minutos antes). Al salir celebraremos la lluvia de pétalos y brindis íntimo.",
      parking: "Estacionamiento disponible en calles aledañas."
    },
    party: {
      enabled: true,
      title: "Recepción & Fiesta",
      date: "2027-10-09T21:00:00",
      venue: "Ituzaingó · Buenos Aires",
      address: "Ituzaingó, Buenos Aires",
      mapsUrl: "https://maps.google.com/?q=Ituzaingo+Buenos+Aires",
      wazeUrl: "https://waze.com/ul?q=Ituzaingo+Buenos+Aires",
      directions:
        "Recepción 21:00 hs. Brindis, banquete y fiesta para celebrar hasta el amanecer.",
      parking: "Estacionamiento privado gratuito con seguridad."
    },
    dressCode: {
      title: "Elegante / Formal de Noche",
      description:
        "Nos encantaría que luzcas tu mejor atuendo de gala para vivir juntos una noche mágica.",
      womenTips:
        "Vestido largo o midi elegante. Como la recepción se realiza en los jardines, recomendamos taco ancho o plataforma cómoda.",
      menTips:
        "Traje oscuro o smoking, camisa clara y corbata o moño opcional.",
      avoidedColors: [
        { name: "Blanco Puro", hex: "#FFFFFF" },
        { name: "Marfil", hex: "#F7F3E9" },
        { name: "Champagne Claro", hex: "#F2E2C4" }
      ],
      weatherTip:
        "Las noches de octubre en Buenos Aires suelen refrescar (14°C - 18°C). Sugerimos llevar un abrigo ligero o chalina."
    },
    gifts: {
      intro:
        "Tu presencia en nuestro gran día es el regalo más valioso. Si además deseas acompañarnos con un presente para nuestra Luna de Miel en Bariloche:",
      alias: "BODA.YANET.JULIAN",
      cbu: "0000003100012345678901",
      bank: "Banco Santander / Mercado Pago",
      holder: "Yanet & Julián Sotelo"
    },
    giftAlias: "BODA.YANET.JULIAN",
    giftCbu: "0000003100012345678901",
    giftBank: "Banco Santander / Mercado Pago",
    giftAccountHolder: "Yanet & Julián Sotelo"
  },

  // Listas de datos iniciadas limpias
  guests: [],

  tables: [
    { id: "t-novios", name: "Mesa Nupcial (Yanet & Julián)", capacity: 2, shape: "presidential", x: 292, y: 76, color: "#6E1428" },
    { id: "t-fam1", name: "Familia Yanet", capacity: 10, shape: "round", x: 96, y: 185, color: "#8A1F38" },
    { id: "t-fam2", name: "Familia Julián", capacity: 10, shape: "round", x: 545, y: 185, color: "#8A1F38" }
  ],

  salonLayout: {
    elements: [
      {
        id: "el-dj",
        type: "dj",
        label: "ESCENARIO & CABINA DJ",
        sublabel: "",
        icon: "🎧",
        x: 255,
        y: 16,
        width: 245,
        height: 44,
        color: "#440C18",
        borderColor: "#B86B58",
        textColor: "#FAF5EE",
        rotation: 0,
        dashed: false
      },
      {
        id: "el-bar",
        type: "bar",
        label: "BARRA DE TRAGOS",
        sublabel: "",
        icon: "🥂",
        x: 22,
        y: 16,
        width: 162,
        height: 44,
        color: "#FAF5EE",
        borderColor: "#B86B58",
        textColor: "#5B1322",
        rotation: 0,
        dashed: false
      },
      {
        id: "el-candy",
        type: "candy",
        label: "MESA DULCE",
        sublabel: "",
        icon: "🍰",
        x: 565,
        y: 16,
        width: 155,
        height: 44,
        color: "#FAF5EE",
        borderColor: "#B86B58",
        textColor: "#5B1322",
        rotation: 0,
        dashed: false
      },
      {
        id: "el-dance",
        type: "dancefloor",
        label: "PISTA DE BAILE",
        sublabel: "Yanet & Julián",
        icon: "✨",
        x: 265,
        y: 225,
        width: 225,
        height: 165,
        color: "#FFFFFF",
        borderColor: "#B86B58",
        textColor: "#5B1322",
        rotation: 0,
        dashed: true
      },
      {
        id: "el-entrance",
        type: "entrance",
        label: "INGRESO AL SALÓN",
        sublabel: "",
        icon: "🚪",
        x: 285,
        y: 960,
        width: 185,
        height: 40,
        color: "#FFFFFF",
        borderColor: "#B86B58",
        textColor: "#5E464A",
        rotation: 0,
        dashed: false
      }
    ],
    strokes: [],
    canvasWidth: 1300,
    canvasHeight: 1050
  },

  tasks: [],

  timeline: [
    // Civil - Viernes 8 de Octubre 2027 (sincronizado con la Invitación Pública)
    {
      id: "tl-c1",
      day: "civil",
      startTime: "11:15",
      endTime: "11:30",
      title: "Llegada al Registro Civil",
      location: "Registro Civil de Ituzaingó",
      description: "Recepción de familiares, testigos y fotos previas en el hall.",
      icon: "Users",
      isPublic: true,
      orderIndex: 0
    },
    {
      id: "tl-c2",
      day: "civil",
      startTime: "11:30",
      endTime: "12:15",
      title: "Ceremonia Civil & Firma de Libreta",
      location: "Sala de Ceremonias",
      description: "¡El momento oficial! Lectura del acta, intercambio de firmas y alianzas.",
      icon: "Heart",
      isPublic: true,
      orderIndex: 1
    },
    {
      id: "tl-c3",
      day: "civil",
      startTime: "12:15",
      endTime: "13:00",
      title: "Lluvia de Pétalos & Fotos",
      location: "Explanada de Salida",
      description: "Celebración con pétalos y fotos con todos los presentes.",
      icon: "Camera",
      isPublic: true,
      orderIndex: 2
    },
    {
      id: "tl-c4",
      day: "civil",
      startTime: "13:00",
      endTime: "15:30",
      title: "Brindis Íntimo",
      location: "Ituzaingó",
      description: "Brindis con espumante celebrando a los nuevos esposos.",
      icon: "Wine",
      isPublic: true,
      orderIndex: 3
    },
    // Fiesta - Sábado 9 de Octubre 2027 (21:00 hs — sincronizado con la Invitación Pública)
    {
      id: "tl-p1",
      day: "party",
      startTime: "21:00",
      endTime: "22:00",
      title: "Recepción y Cóctel",
      location: "Ituzaingó · Buenos Aires",
      description: "Bienvenida con cócteles de autor, finger food y música acústica.",
      icon: "Wine",
      isPublic: true,
      orderIndex: 0
    },
    {
      id: "tl-p2",
      day: "party",
      startTime: "22:00",
      endTime: "22:30",
      title: "Entrada de los Novios",
      location: "Salón Principal",
      description: "Ingreso triunfal de Yanet & Julián junto a todos sus seres queridos.",
      icon: "Heart",
      isPublic: true,
      orderIndex: 1
    },
    {
      id: "tl-p3",
      day: "party",
      startTime: "22:30",
      endTime: "00:00",
      title: "Cena de Gala (3 Pasos)",
      location: "Salón Principal",
      description: "Entrada gourmet, plato principal a elección y postre emplatado.",
      icon: "Utensils",
      isPublic: true,
      orderIndex: 2
    },
    {
      id: "tl-p4",
      day: "party",
      startTime: "00:00",
      endTime: "00:30",
      title: "Brindis y Vals Nupcial",
      location: "Pista Central",
      description: "Primer baile como esposos, corte de torta y copa de champagne.",
      icon: "Sparkles",
      isPublic: true,
      orderIndex: 3
    },
    {
      id: "tl-p5",
      day: "party",
      startTime: "00:30",
      endTime: "03:00",
      title: "¡A Bailar! DJ & Barra Libre",
      location: "Salón & Pista",
      description: "Cotillón, música en vivo y barra libre toda la noche.",
      icon: "Music",
      isPublic: true,
      orderIndex: 4
    },
    {
      id: "tl-p6",
      day: "party",
      startTime: "03:00",
      endTime: "05:00",
      title: "Mesa Dulce, Trasnoche & Fin de Fiesta",
      location: "Salón Principal",
      description: "Mini burgers, pizzas artesanales y el gran cierre hasta el amanecer.",
      icon: "Clock",
      isPublic: true,
      orderIndex: 5
    }
  ],

  guestbook: [],

  budgetItems: [],

  vendors: [],

  photos: [],

  songs: [],

  // Módulo Banquete & Menú Gastronómico (3 Pasos + Mesa Dulce + Trasnoche)
  catering: {
    format: "Catering de 3 pasos (Recepción / Entrada, Plato Principal y Postre) + Mesa Dulce y Fin de fiesta",
    cocktail: [
      { id: "c1", title: "Cazuelas de lomo braseado al malbec con papitas noisette", category: "Caliente" },
      { id: "c2", title: "Bruschettas de jamón crudo serrano, rúcula y brie", category: "Frío" },
      { id: "c3", title: "Empanaditas de cordero patagónico cortado a cuchillo", category: "Caliente" },
      { id: "c4", title: "Shots de ceviche fresco de lenguado y mango", category: "Gourmet" }
    ],
    mainCourses: [
      { id: "m1", title: "Ojo de bife en cocción lenta al Malbec con gratén de papas trufadas", type: "Tradicional" },
      { id: "m2", title: "Salmón rosado con costra crocante de almendras y puré rústico", type: "Pescado" },
      { id: "m3", title: "Risotto de hongos de pino y vegetales asados", type: "Vegetariano / Vegano" },
      { id: "m4", title: "Milanesitas de lomo con papas bastón", type: "Menú Infantil" }
    ],
    desserts: [
      { id: "d1", title: "Volcán de chocolate belga tibio con helado artesanal de crema y coulis de frutos rojos" }
    ],
    sweetTable: [
      { id: "s1", title: "Torta Nupcial de Yanet & Julián (Red Velvet y Buttercream de vainilla)" },
      { id: "s2", title: "Minitartas: Lemon pie, Cabsha de dulce de leche, Cheesecake de maracuyá" },
      { id: "s3", title: "Rogel tradicional con dulce de leche repostero y merengue italiano" }
    ],
    lateNight: [
      { id: "ln1", title: "Mini burgers gourmet con panceta crocante y dip de cheddar fundido" },
      { id: "ln2", title: "Pizzas artesanales a la pala de muzzarella, rúcula y fugazzeta" }
    ],
    openBar: [
      { id: "ob1", title: "Barra Libre Premium: Gin Tonic de autor, Aperol Spritz, Fernet Branca, Mojitos" },
      { id: "ob2", title: "Vinos Reserva Malbec & Chardonnay y Espumante Extra Brut para el Brindis" }
    ]
  },

  honeymoon: {
    destination: "San Carlos de Bariloche, Patagonia Argentina",
    dates: "12 al 21 de Octubre de 2027",
    budget: 6500000,
    description:
      "Lagos cristalinos, montañas nevadas, Circuito Chico, chocolaterías artesanales y atardeceres inolvidables frente al Lago Nahuel Huapi.",
    items: [
      { id: "h1", type: "Vuelo", title: "Vuelos ida y vuelta Buenos Aires ↔ Bariloche (BRC)", cost: 950000, status: "Planificado", dates: "12 - 21 Oct 2027" },
      { id: "h2", type: "Hotel", title: "Hotel Boutique & Spa frente al Lago Nahuel Huapi", cost: 2100000, status: "Planificado", dates: "12 - 21 Oct 2027" },
      { id: "h3", type: "Alquiler Auto", title: "Alquiler de vehículo para recorrer Circuito Chico y Siete Lagos", cost: 750000, status: "Planificado", dates: "13 - 20 Oct 2027" },
      { id: "h4", type: "Actividad", title: "Navegación Isla Victoria, Bosque de Arrayanes y Puerto Blest", cost: 480000, status: "Planificado", dates: "15 Oct 2027" },
      { id: "h5", type: "Actividad", title: "Cena romántica en mirador del Cerro Otto y Chocolaterías", cost: 360000, status: "Planificado", dates: "18 Oct 2027" }
    ],
    experiences: [
      {
        id: "exp-1",
        title: "Cena romántica frente al Lago Nahuel Huapi",
        description: "Velada a la luz de las velas con trucha patagónica y Malbec reserva.",
        amount: 120000,
        icon: "Utensils",
        fundedCount: 0
      },
      {
        id: "exp-2",
        title: "Excursión Circuito Chico & Cerro Campanario",
        description: "Aerosilla a la mejor vista panorámica de los lagos Moreno y Nahuel Huapi.",
        amount: 85000,
        icon: "Compass",
        fundedCount: 0
      },
      {
        id: "exp-3",
        title: "Navegación a Isla Victoria & Bosque de Arrayanes",
        description: "Travesía en catamarán entre aguas turquesas y bosques centenarios.",
        amount: 140000,
        icon: "Ship",
        fundedCount: 0
      },
      {
        id: "exp-4",
        title: "Degustación de Chocolates Artesanales & Fondue",
        description: "Tarde dulce en la emblemática Calle Mitre y Colonia Suiza.",
        amount: 60000,
        icon: "Heart",
        fundedCount: 0
      },
      {
        id: "exp-5",
        title: "Tarde de Spa & Sauna con vista a la Cordillera",
        description: "Circuito hídrico y masajes relajantes después de la boda.",
        amount: 180000,
        icon: "Sparkles",
        fundedCount: 0
      },
      {
        id: "exp-6",
        title: "Noche en Hotel Boutique de Montaña",
        description: "Desayuno patagónico con vista a las cumbres nevadas.",
        amount: 250000,
        icon: "Home",
        fundedCount: 0
      },
      {
        id: "exp-7",
        title: "Brindis en Cervecería Artesanal Patagonia",
        description: "Cervezas tiradas y picada frente a los atardeceres del sur.",
        amount: 50000,
        icon: "Wine",
        fundedCount: 0
      }
    ],
    giftsReceived: []
  },

  physicalGifts: [
    {
      id: "pg-1",
      name: "Cafetera Espresso Automática",
      category: "Electrodomésticos",
      description: "Para arrancar nuestras mañanas de casados con un buen café en casa.",
      estimatedPrice: 280000,
      storeUrl: "",
      icon: "☕",
      status: "available",
      reservedBy: "",
      reservedMessage: "",
      reservedAt: ""
    },
    {
      id: "pg-2",
      name: "Freidora de Aire (Air Fryer)",
      category: "Electrodomésticos",
      description: "Capacidad familiar 5L o superior, ideal en color negro o acero.",
      estimatedPrice: 165000,
      storeUrl: "",
      icon: "🍟",
      status: "available",
      reservedBy: "",
      reservedMessage: "",
      reservedAt: ""
    },
    {
      id: "pg-3",
      name: "Licuadora / Procesadora Multifunción",
      category: "Electrodomésticos",
      description: "Vaso de vidrio de alta potencia para licuados y recetas de todos los días.",
      estimatedPrice: 120000,
      storeUrl: "",
      icon: "🥤",
      status: "available",
      reservedBy: "",
      reservedMessage: "",
      reservedAt: ""
    },
    {
      id: "pg-4",
      name: "Juego de Vajilla de Porcelana (24 piezas)",
      category: "Vajilla",
      description: "Platos playos, hondos y de postre para 6 u 8 personas, tonos blanco o crema.",
      estimatedPrice: 190000,
      storeUrl: "",
      icon: "🍽️",
      status: "available",
      reservedBy: "",
      reservedMessage: "",
      reservedAt: ""
    },
    {
      id: "pg-5",
      name: "Set de Copas de Cristal x12",
      category: "Vajilla",
      description: "6 copas de vino y 6 de brindis para celebrar cada aniversario en casa.",
      estimatedPrice: 95000,
      storeUrl: "",
      icon: "🥂",
      status: "available",
      reservedBy: "",
      reservedMessage: "",
      reservedAt: ""
    },
    {
      id: "pg-6",
      name: "Juego de Sábanas Algodón 400 Hilos (King Size)",
      category: "Blanquería & Sábanas",
      description: "Medida King (2 x 2 m), tonos blanco, marfil, arena o beige suave.",
      estimatedPrice: 135000,
      storeUrl: "",
      icon: "🛏️",
      status: "available",
      reservedBy: "",
      reservedMessage: "",
      reservedAt: ""
    },
    {
      id: "pg-7",
      name: "Juego de Toallas y Toallones Premium",
      category: "Blanquería & Sábanas",
      description: "100% algodón de alto gramaje, colores neutros (blanco, beige o gris piedra).",
      estimatedPrice: 85000,
      storeUrl: "",
      icon: "🧺",
      status: "available",
      reservedBy: "",
      reservedMessage: "",
      reservedAt: ""
    },
    {
      id: "pg-8",
      name: "Batería de Cocina / Juego de Ollas",
      category: "Cocina",
      description: "Set de ollas y sartén antiadherente o acero inoxidable apto cocina a gas/inducción.",
      estimatedPrice: 220000,
      storeUrl: "",
      icon: "🍳",
      status: "available",
      reservedBy: "",
      reservedMessage: "",
      reservedAt: ""
    }
  ]
};
