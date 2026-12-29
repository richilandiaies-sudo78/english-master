/* =========================================================
   topics.js - 36 Temas de Conversación y Debate IA (A1 → C2)
   Incluye vocabulario previo, frases hechas y arrancadores
   ========================================================= */
window.CONVERSATION_TOPICS = [
  {
    "id": "conv_a1_01",
    "cefr": "A1",
    "category": "Vida cotidiana",
    "icon": "☕",
    "title": "En una cafetería de Londres",
    "subtitle": "Saludar, pedir bebidas y comida, preguntar precios y pagar",
    "aiName": "Sam (Barista)",
    "aiAvatar": "🧑‍🍳",
    "aiRole": "friendly café barista in London",
    "scenario": "Entras a desayunar en una cafetería acogedora de Londres. Pide una bebida, algo para comer y pregunta cómo pagar.",
    "goal": "Completa tu pedido con cortesía y pide la cuenta.",
    "openerEn": "Good morning! Welcome to Oak Café. What would you like to drink today?",
    "openerEs": "¡Buenos días! Bienvenido a Oak Café. ¿Qué le gustaría beber hoy?",
    "vocab": [
      {
        "en": "black coffee",
        "es": "café solo",
        "pron": "blak kó-fi",
        "ex": "I'd like a black coffee, please."
      },
      {
        "en": "sparkling water",
        "es": "agua con gas",
        "pron": "spár-kling uó-ter",
        "ex": "Can I have sparkling water?"
      },
      {
        "en": "to take away",
        "es": "para llevar",
        "pron": "tu teik a-uéi",
        "ex": "A tea to take away, please."
      },
      {
        "en": "oat milk",
        "es": "leche de avena",
        "pron": "out milk",
        "ex": "Do you have oat milk?"
      },
      {
        "en": "napkin",
        "es": "servilleta",
        "pron": "náp-kin",
        "ex": "Can I have a napkin?"
      },
      {
        "en": "the bill",
        "es": "la cuenta",
        "pron": "de bil",
        "ex": "The bill, please."
      }
    ],
    "phrases": [
      {
        "en": "I would like...",
        "es": "Me gustaría...",
        "use": "Pedir con educación"
      },
      {
        "en": "Can I have... please?",
        "es": "¿Me puede dar... por favor?",
        "use": "Petición directa y amable"
      },
      {
        "en": "How much is it?",
        "es": "¿Cuánto cuesta?",
        "use": "Preguntar el precio"
      },
      {
        "en": "Can I pay by card?",
        "es": "¿Puedo pagar con tarjeta?",
        "use": "Pagar"
      },
      {
        "en": "Have a nice day!",
        "es": "¡Que tengas un buen día!",
        "use": "Despedida"
      }
    ],
    "starters": [
      "Good morning! I would like a coffee with milk, please.",
      "Can I have a cheese sandwich and some water?",
      "How much is it? Can I pay by card?"
    ]
  },
  {
    "id": "conv_a1_02",
    "cefr": "A1",
    "category": "Viajes",
    "icon": "🏨",
    "title": "Check-in en un hotel",
    "subtitle": "Reserva, pasaporte, desayuno y horario de salida",
    "aiName": "Claire (Reception)",
    "aiAvatar": "🛎️",
    "aiRole": "polite hotel receptionist in Edinburgh",
    "scenario": "Llegas a tu hotel en Edimburgo tras un viaje largo. Tienes reserva para tres noches.",
    "goal": "Confirma tu reserva, pregunta por el wifi y el desayuno.",
    "openerEn": "Good evening! Welcome to Castle View Hotel. Do you have a reservation?",
    "openerEs": "¡Buenas noches! Bienvenido al Castle View Hotel. ¿Tiene una reserva?",
    "vocab": [
      {
        "en": "reservation",
        "es": "reserva",
        "pron": "re-zer-véi-shon",
        "ex": "I have a reservation under Garcia."
      },
      {
        "en": "single room",
        "es": "habitación individual",
        "pron": "síng-gol rum",
        "ex": "I booked a single room."
      },
      {
        "en": "key card",
        "es": "tarjeta llave",
        "pron": "ki kard",
        "ex": "Here is your key card."
      },
      {
        "en": "breakfast",
        "es": "desayuno",
        "pron": "brék-fast",
        "ex": "Is breakfast included?"
      },
      {
        "en": "Wi-Fi password",
        "es": "contraseña del wifi",
        "pron": "uái-fai pás-uerd",
        "ex": "What is the Wi-Fi password?"
      },
      {
        "en": "elevator / lift",
        "es": "ascensor",
        "pron": "é-le-vei-tor / lift",
        "ex": "Where is the lift?"
      }
    ],
    "phrases": [
      {
        "en": "I have a reservation for...",
        "es": "Tengo una reserva para...",
        "use": "Al llegar"
      },
      {
        "en": "Here you are.",
        "es": "Aquí tiene.",
        "use": "Al entregar el pasaporte"
      },
      {
        "en": "What time is breakfast?",
        "es": "¿A qué hora es el desayuno?",
        "use": "Horarios"
      },
      {
        "en": "Is it included?",
        "es": "¿Está incluido?",
        "use": "Precios"
      },
      {
        "en": "Thank you very much!",
        "es": "¡Muchas gracias!",
        "use": "Agradecer"
      }
    ],
    "starters": [
      "Good evening! Yes, I have a reservation for three nights.",
      "Here you are, my passport. Is breakfast included?",
      "Excuse me, what is the Wi-Fi password?"
    ]
  },
  {
    "id": "conv_a1_03",
    "cefr": "A1",
    "category": "Vida cotidiana",
    "icon": "👋",
    "title": "Conociendo a un nuevo vecino",
    "subtitle": "Presentaciones, familia, profesión y aficiones sencillas",
    "aiName": "Ben (Neighbour)",
    "aiAvatar": "🏡",
    "aiRole": "warm British neighbour",
    "scenario": "Te acabas de mudar al edificio y tu vecino Ben te saluda en el portal.",
    "goal": "Preséntate, di de dónde eres, a qué te dedicas y qué te gusta hacer.",
    "openerEn": "Hi there! Are you the new neighbour on the second floor? I'm Ben!",
    "openerEs": "¡Hola! ¿Eres el nuevo vecino del segundo piso? ¡Soy Ben!",
    "vocab": [
      {
        "en": "neighbour",
        "es": "vecino",
        "pron": "néi-bor",
        "ex": "My neighbours are friendly."
      },
      {
        "en": "move in",
        "es": "mudarse / instalarse",
        "pron": "muv in",
        "ex": "I moved in yesterday."
      },
      {
        "en": "from",
        "es": "de (origen)",
        "pron": "from",
        "ex": "I am from Spain."
      },
      {
        "en": "hobby",
        "es": "afición",
        "pron": "jó-bi",
        "ex": "My hobby is cooking."
      },
      {
        "en": "flat / apartment",
        "es": "piso / apartamento",
        "pron": "flat / a-párt-ment",
        "ex": "I like my new flat."
      },
      {
        "en": "supermarket",
        "es": "supermercado",
        "pron": "sú-per-mar-ket",
        "ex": "Is there a supermarket near here?"
      }
    ],
    "phrases": [
      {
        "en": "Nice to meet you!",
        "es": "¡Mucho gusto!",
        "use": "Saludo inicial"
      },
      {
        "en": "I work as a...",
        "es": "Trabajo como...",
        "use": "Decir tu oficio"
      },
      {
        "en": "In my free time, I like...",
        "es": "En mi tiempo libre me gusta...",
        "use": "Hablar de gustos"
      },
      {
        "en": "Is there a ... near here?",
        "es": "¿Hay un/a ... cerca de aquí?",
        "use": "Preguntar por el barrio"
      },
      {
        "en": "See you around!",
        "es": "¡Nos vemos por aquí!",
        "use": "Despedida"
      }
    ],
    "starters": [
      "Hi Ben! Nice to meet you. Yes, I moved in yesterday!",
      "I am from Spain and I am a teacher.",
      "Is there a good café or supermarket near here?"
    ]
  },
  {
    "id": "conv_a1_04",
    "cefr": "A1",
    "category": "Compras",
    "icon": "🛍️",
    "title": "Comprando ropa y regalos",
    "subtitle": "Colores, tallas, probadores y descuentos básicos",
    "aiName": "Maya (Shop)",
    "aiAvatar": "🧥",
    "aiRole": "helpful clothes shop assistant",
    "scenario": "Buscas una chaqueta o un regalo para tu familia en una tienda de ropa.",
    "goal": "Pregunta por tu talla, pide probarte algo y consulta el precio.",
    "openerEn": "Hello! Welcome in. Are you looking for anything special today?",
    "openerEs": "¡Hola! Bienvenido. ¿Busca algo especial hoy?",
    "vocab": [
      {
        "en": "size medium",
        "es": "talla mediana",
        "pron": "saiz mí-diam",
        "ex": "Do you have size medium?"
      },
      {
        "en": "jacket",
        "es": "chaqueta",
        "pron": "yá-ket",
        "ex": "I like this blue jacket."
      },
      {
        "en": "fitting room",
        "es": "probador",
        "pron": "fí-ting rum",
        "ex": "Where is the fitting room?"
      },
      {
        "en": "cheap",
        "es": "barato",
        "pron": "chip",
        "ex": "This T-shirt is very cheap."
      },
      {
        "en": "expensive",
        "es": "caro",
        "pron": "eks-pén-siv",
        "ex": "That coat is expensive."
      },
      {
        "en": "receipt",
        "es": "ticket / recibo",
        "pron": "ri-sít",
        "ex": "Can I have the receipt?"
      }
    ],
    "phrases": [
      {
        "en": "I'm just looking, thanks.",
        "es": "Solo estoy mirando, gracias.",
        "use": "Al entrar"
      },
      {
        "en": "Do you have this in...?",
        "es": "¿Tiene esto en...?",
        "use": "Color o talla"
      },
      {
        "en": "Can I try it on?",
        "es": "¿Me lo puedo probar?",
        "use": "Probador"
      },
      {
        "en": "It fits well!",
        "es": "¡Me queda bien!",
        "use": "Después de probar"
      },
      {
        "en": "I'll take it.",
        "es": "Me lo llevo.",
        "use": "Decidir comprar"
      }
    ],
    "starters": [
      "Yes, please! I am looking for a warm jacket.",
      "Do you have this in blue, size large?",
      "Can I try it on? Where is the fitting room?"
    ]
  },
  {
    "id": "conv_a1_05",
    "cefr": "A1",
    "category": "Salud",
    "icon": "💊",
    "title": "En la farmacia",
    "subtitle": "Describir síntomas simples y entender consejos básicos",
    "aiName": "Dr. Patel (Pharmacy)",
    "aiAvatar": "🩺",
    "aiRole": "kind pharmacist",
    "scenario": "No te encuentras bien durante un viaje y pides ayuda en una farmacia.",
    "goal": "Explica tus síntomas y pregunta cómo tomar la medicina.",
    "openerEn": "Good afternoon! How can I help you today? Don't you feel well?",
    "openerEs": "¡Buenas tardes! ¿En qué puedo ayudarle? ¿No se encuentra bien?",
    "vocab": [
      {
        "en": "headache",
        "es": "dolor de cabeza",
        "pron": "jéd-eik",
        "ex": "I have a bad headache."
      },
      {
        "en": "sore throat",
        "es": "dolor de garganta",
        "pron": "sor zrout",
        "ex": "She has a sore throat."
      },
      {
        "en": "cough",
        "es": "tos",
        "pron": "kof",
        "ex": "I need something for a cough."
      },
      {
        "en": "fever",
        "es": "fiebre",
        "pron": "fí-ver",
        "ex": "I don't have a fever."
      },
      {
        "en": "painkiller",
        "es": "analgésico",
        "pron": "péin-ki-ler",
        "ex": "Take one painkiller."
      },
      {
        "en": "twice a day",
        "es": "dos veces al día",
        "pron": "tuáis a dei",
        "ex": "Take this twice a day."
      }
    ],
    "phrases": [
      {
        "en": "I don't feel well.",
        "es": "No me siento bien.",
        "use": "Empezar"
      },
      {
        "en": "I have a...",
        "es": "Tengo un/a...",
        "use": "Decir un síntoma"
      },
      {
        "en": "My ... hurts.",
        "es": "Me duele...",
        "use": "Parte del cuerpo"
      },
      {
        "en": "What should I take?",
        "es": "¿Qué debería tomar?",
        "use": "Pedir consejo"
      },
      {
        "en": "Get well soon!",
        "es": "¡Que te mejores pronto!",
        "use": "Respuesta común"
      }
    ],
    "starters": [
      "Hello, I don't feel well. I have a sore throat and a headache.",
      "Do you have any medicine for a cough?",
      "How many times a day should I take it?"
    ]
  },
  {
    "id": "conv_a1_06",
    "cefr": "A1",
    "category": "Cultura y Ocio",
    "icon": "⚽",
    "title": "Tus planes del fin de semana",
    "subtitle": "Hablar de deportes, música, películas y tiempo atmosférico",
    "aiName": "Emma (Friend)",
    "aiAvatar": "😊",
    "aiRole": "friendly classmate talking about weekend plans",
    "scenario": "Hablas con tu amiga Emma el viernes por la tarde sobre qué vais a hacer este fin de semana.",
    "goal": "Cuenta qué te gusta hacer y propón un plan según el tiempo.",
    "openerEn": "Hey! It's finally Friday! What's your favourite thing to do on weekends?",
    "openerEs": "¡Hola! ¡Por fin es viernes! ¿Qué es lo que más te gusta hacer los fines de semana?",
    "vocab": [
      {
        "en": "sunny",
        "es": "soleado",
        "pron": "sá-ni",
        "ex": "It is sunny today."
      },
      {
        "en": "walk in the park",
        "es": "pasear por el parque",
        "pron": "uok in de park",
        "ex": "I like walking in the park."
      },
      {
        "en": "watch a movie",
        "es": "ver una película",
        "pron": "uoch a mú-vi",
        "ex": "Let's watch a movie!"
      },
      {
        "en": "cook dinner",
        "es": "hacer la cena",
        "pron": "kuk dí-ner",
        "ex": "I love cooking dinner."
      },
      {
        "en": "listen to music",
        "es": "escuchar música",
        "pron": "lí-sen tu miú-zik",
        "ex": "I listen to music every day."
      },
      {
        "en": "rainy",
        "es": "lluvioso",
        "pron": "réi-ni",
        "ex": "If it is rainy, stay home."
      }
    ],
    "phrases": [
      {
        "en": "I love / I like + -ing",
        "es": "Me encanta / Me gusta...",
        "use": "Expresar gustos"
      },
      {
        "en": "What's the weather like?",
        "es": "¿Qué tiempo hace?",
        "use": "Preguntar por el clima"
      },
      {
        "en": "Let's...",
        "es": "Vamos a...",
        "use": "Proponer plan"
      },
      {
        "en": "Sounds great!",
        "es": "¡Suena genial!",
        "use": "Aceptar plan"
      },
      {
        "en": "What about you?",
        "es": "¿Y tú?",
        "use": "Devolver pregunta"
      }
    ],
    "starters": [
      "I love walking in the park and listening to music. What about you?",
      "It is sunny tomorrow! Let's play football or have coffee.",
      "Sounds great! What time can we meet?"
    ]
  },
  {
    "id": "conv_a2_01",
    "cefr": "A2",
    "category": "Viajes",
    "icon": "🚆",
    "title": "Un retraso en la estación de tren",
    "subtitle": "Explicar un imprevisto, preguntar andén y cambiar el billete",
    "aiName": "Mark (Station Clerk)",
    "aiAvatar": "🎫",
    "aiRole": "helpful train station ticket clerk",
    "scenario": "Has perdido tu tren por un atasco y necesitas coger el siguiente sin pagar un billete nuevo.",
    "goal": "Explica qué pasó en pasado y confirma andén y hora de salida.",
    "openerEn": "Good morning! How can I help you at the ticket office today?",
    "openerEs": "¡Buenos días! ¿En qué puedo ayudarle hoy en la taquilla?",
    "vocab": [
      {
        "en": "miss a train",
        "es": "perder un tren",
        "pron": "mis a trein",
        "ex": "I missed my 9:15 train."
      },
      {
        "en": "traffic jam",
        "es": "atasco",
        "pron": "trá-fik yam",
        "ex": "We were stuck in a traffic jam."
      },
      {
        "en": "platform",
        "es": "andén",
        "pron": "plát-form",
        "ex": "Which platform does it leave from?"
      },
      {
        "en": "return ticket",
        "es": "billete ida y vuelta",
        "pron": "ri-térn tí-ket",
        "ex": "Here is my return ticket."
      },
      {
        "en": "delay",
        "es": "retraso",
        "pron": "di-léi",
        "ex": "Is there a delay on this line?"
      },
      {
        "en": "extra cost",
        "es": "coste extra",
        "pron": "éks-tra kost",
        "ex": "No extra cost needed."
      }
    ],
    "phrases": [
      {
        "en": "I'm afraid I missed...",
        "es": "Me temo que perdí...",
        "use": "Explicar problema con tacto"
      },
      {
        "en": "Can I take the next one?",
        "es": "¿Puedo coger el siguiente?",
        "use": "Pedir alternativa"
      },
      {
        "en": "Which platform does it leave from?",
        "es": "¿De qué andén sale?",
        "use": "Ubicación en estación"
      },
      {
        "en": "What a relief!",
        "es": "¡Qué alivio!",
        "use": "Reacción positiva"
      },
      {
        "en": "Thanks for your help!",
        "es": "¡Gracias por tu ayuda!",
        "use": "Cierre"
      }
    ],
    "starters": [
      "Hello! I'm afraid I missed my train because of a big traffic jam.",
      "Can I change my return ticket for the next train?",
      "Thank you! Which platform does it leave from?"
    ]
  },
  {
    "id": "conv_a2_02",
    "cefr": "A2",
    "category": "Comida y Ocio",
    "icon": "🍽️",
    "title": "Alergias y queja educada en restaurante",
    "subtitle": "Preguntar ingredientes y resolver un pequeño error con el plato",
    "aiName": "Lucia (Waitress)",
    "aiAvatar": "🍝",
    "aiRole": "attentive restaurant waitress",
    "scenario": "Cenas en un bistró italiano; tienes una alergia alimentaria y además llega un plato frío o equivocado.",
    "goal": "Comprueba ingredientes, pide cambio educadamente y pide la cuenta.",
    "openerEn": "Good evening! Welcome to Bella Vista. Can I tell you about our specials or take your order?",
    "openerEs": "¡Buenas noches! Bienvenido a Bella Vista. ¿Le cuento los platos del día o tomo nota?",
    "vocab": [
      {
        "en": "allergic to",
        "es": "alérgico a",
        "pron": "a-lér-yik tu",
        "ex": "I'm allergic to nuts."
      },
      {
        "en": "starter",
        "es": "entrante",
        "pron": "stár-ter",
        "ex": "Soup for my starter, please."
      },
      {
        "en": "main course",
        "es": "plato principal",
        "pron": "mein kors",
        "ex": "Pasta for my main course."
      },
      {
        "en": "undercooked",
        "es": "poco hecho",
        "pron": "an-der-kúkt",
        "ex": "I'm afraid the chicken is undercooked."
      },
      {
        "en": "spicy",
        "es": "picante",
        "pron": "spái-si",
        "ex": "Is this sauce very spicy?"
      },
      {
        "en": "tip",
        "es": "propina",
        "pron": "tip",
        "ex": "Is service included?"
      }
    ],
    "phrases": [
      {
        "en": "Excuse me, I'm afraid...",
        "es": "Disculpe, me temo que...",
        "use": "Queja suave y educada"
      },
      {
        "en": "Does this contain...?",
        "es": "¿Esto lleva...?",
        "use": "Preguntar ingredientes"
      },
      {
        "en": "Could you bring me...?",
        "es": "¿Podría traerme...?",
        "use": "Pedir cambio"
      },
      {
        "en": "Is service included?",
        "es": "¿El servicio está incluido?",
        "use": "Propinas"
      },
      {
        "en": "Everything was lovely.",
        "es": "Todo estaba delicioso.",
        "use": "Elogiar"
      }
    ],
    "starters": [
      "Excuse me, I'm allergic to nuts. Does the pasta contain any nuts?",
      "I'd like the tomato soup to start, and grilled fish for my main course.",
      "I'm afraid my soup is a bit cold. Could you heat it up, please?"
    ]
  },
  {
    "id": "conv_a2_03",
    "cefr": "A2",
    "category": "Trabajo",
    "icon": "💻",
    "title": "Charlando sobre teletrabajo y oficina",
    "subtitle": "Comparar trabajar en casa vs oficina y rutinas semanales",
    "aiName": "Hannah (Colleague)",
    "aiAvatar": "👩‍💻",
    "aiRole": "friendly office colleague",
    "scenario": "Comentas con tu compañera Hannah si preferís un horario híbrido o ir todos los días a la oficina.",
    "goal": "Usa comparativos y 'have to / don't have to' para defender tu preferencia.",
    "openerEn": "Hey! Did you hear the company might change our schedule? Do you prefer working from home or coming to the office?",
    "openerEs": "¡Hola! ¿Has oído que quizá cambien el horario? ¿Prefieres teletrabajar o venir a la oficina?",
    "vocab": [
      {
        "en": "schedule",
        "es": "horario",
        "pron": "ské-diul",
        "ex": "A flexible schedule helps a lot."
      },
      {
        "en": "traffic",
        "es": "tráfico",
        "pron": "trá-fik",
        "ex": "Less traffic means less stress."
      },
      {
        "en": "colleagues",
        "es": "compañeros",
        "pron": "kó-ligs",
        "ex": "I miss seeing my colleagues."
      },
      {
        "en": "quiet",
        "es": "tranquilo",
        "pron": "kuái-et",
        "ex": "Home is quieter than the office."
      },
      {
        "en": "save time",
        "es": "ahorrar tiempo",
        "pron": "seiv taim",
        "ex": "I save time every morning."
      },
      {
        "en": "day off",
        "es": "día libre",
        "pron": "dei of",
        "ex": "Friday is my favourite day."
      }
    ],
    "phrases": [
      {
        "en": "On the one hand...",
        "es": "Por un lado...",
        "use": "Comparar ventajas"
      },
      {
        "en": "I don't have to...",
        "es": "No tengo que...",
        "use": "Falta de obligación"
      },
      {
        "en": "I think ... is better than...",
        "es": "Creo que ... es mejor que...",
        "use": "Comparar"
      },
      {
        "en": "I agree with you!",
        "es": "¡Estoy de acuerdo contigo!",
        "use": "Acuerdo"
      },
      {
        "en": "For me, the best thing is...",
        "es": "Para mí, lo mejor es...",
        "use": "Resumir"
      }
    ],
    "starters": [
      "I prefer working from home two days a week because it is quieter.",
      "I don't have to spend an hour in traffic, so I save time.",
      "What about you? Do you like going to the office?"
    ]
  },
  {
    "id": "conv_a2_04",
    "cefr": "A2",
    "category": "Cultura y Cine",
    "icon": "🎬",
    "title": "Recomendando películas y series",
    "subtitle": "Describir tramas, opiniones con -ed / -ing y quedar para el cine",
    "aiName": "Leo (Friend)",
    "aiAvatar": "🍿",
    "aiRole": "film-loving friend",
    "scenario": "Buscáis una película o serie para ver este fin de semana con Leo.",
    "goal": "Recomienda algo, explica por qué te pareció emocionante y propone un plan.",
    "openerEn": "I'm so bored tonight! Have you watched any exciting films or series recently?",
    "openerEs": "¡Estoy muy aburrido esta noche! ¿Has visto alguna película o serie emocionante hace poco?",
    "vocab": [
      {
        "en": "plot",
        "es": "trama / historia",
        "pron": "plot",
        "ex": "The plot is very interesting."
      },
      {
        "en": "exciting",
        "es": "emocionante",
        "pron": "ek-sái-ting",
        "ex": "The ending was exciting!"
      },
      {
        "en": "boring",
        "es": "aburrido (cosa)",
        "pron": "bó-ring",
        "ex": "The first part was a bit boring."
      },
      {
        "en": "character",
        "es": "personaje",
        "pron": "ká-rak-ter",
        "ex": "My favourite character is the detective."
      },
      {
        "en": "subtitles",
        "es": "subtítulos",
        "pron": "sáb-tai-tols",
        "ex": "I watch with English subtitles."
      },
      {
        "en": "comedy",
        "es": "comedia",
        "pron": "kó-me-di",
        "ex": "How about a comedy?"
      }
    ],
    "phrases": [
      {
        "en": "I really recommend...",
        "es": "Recomiendo mucho...",
        "use": "Recomendar"
      },
      {
        "en": "It's about...",
        "es": "Trata sobre...",
        "use": "Resumir trama"
      },
      {
        "en": "I was amazed because...",
        "es": "Me sorprendió porque...",
        "use": "Reacción (-ed)"
      },
      {
        "en": "How about watching...?",
        "es": "¿Qué tal si vemos...?",
        "use": "Proponer plan"
      },
      {
        "en": "I've already seen it.",
        "es": "Ya la he visto.",
        "use": "Present Perfect"
      }
    ],
    "starters": [
      "I watched a great mystery series last week! It's about a small town.",
      "The plot was really exciting and I wasn't bored for a minute!",
      "How about watching a comedy at my house on Saturday?"
    ]
  },
  {
    "id": "conv_a2_05",
    "cefr": "A2",
    "category": "Salud",
    "icon": "🏃",
    "title": "Hábitos saludables y deporte",
    "subtitle": "Consejos con should / shouldn't y primer condicional",
    "aiName": "Coach Mia",
    "aiAvatar": "🥗",
    "aiRole": "encouraging fitness coach",
    "scenario": "Quieres crear una rutina sana realista aunque tengas poco tiempo entre semana.",
    "goal": "Cuenta tus hábitos actuales y pregunta qué puedes mejorar.",
    "openerEn": "Hi! Great to see you. How do you usually keep fit during a busy week?",
    "openerEs": "¡Hola! Qué bien verte. ¿Cómo sueles mantenerte en forma en una semana ocupada?",
    "vocab": [
      {
        "en": "keep fit",
        "es": "mantenerse en forma",
        "pron": "kip fit",
        "ex": "I walk every day to keep fit."
      },
      {
        "en": "skip breakfast",
        "es": "saltarse el desayuno",
        "pron": "skip brék-fast",
        "ex": "You shouldn't skip breakfast."
      },
      {
        "en": "stress",
        "es": "estrés",
        "pron": "stres",
        "ex": "Exercise reduces stress."
      },
      {
        "en": "stretch",
        "es": "estirar",
        "pron": "strech",
        "ex": "Remember to stretch."
      },
      {
        "en": "energy",
        "es": "energía",
        "pron": "é-ner-yi",
        "ex": "I need more energy in the afternoon."
      },
      {
        "en": "give up",
        "es": "dejar un hábito",
        "pron": "giv ap",
        "ex": "Don't give up!"
      }
    ],
    "phrases": [
      {
        "en": "I try to...",
        "es": "Intento...",
        "use": "Hablar de hábitos"
      },
      {
        "en": "If I ..., I will...",
        "es": "Si ..., entonces...",
        "use": "Primer condicional"
      },
      {
        "en": "Should I...?",
        "es": "¿Debería...?",
        "use": "Pedir consejo"
      },
      {
        "en": "Twice a week",
        "es": "Dos veces por semana",
        "use": "Frecuencia"
      },
      {
        "en": "That's a good tip!",
        "es": "¡Es un buen consejo!",
        "use": "Agradecer"
      }
    ],
    "starters": [
      "I try to walk twenty minutes every day, but I feel tired in the evening.",
      "Should I go swimming or jogging to reduce stress?",
      "If I sleep eight hours, I will have more energy!"
    ]
  },
  {
    "id": "conv_a2_06",
    "cefr": "A2",
    "category": "Tecnología",
    "icon": "📱",
    "title": "Reclamación por compra online",
    "subtitle": "Explicar un pedido roto y negociar cambio o reembolso",
    "aiName": "Tom (Support)",
    "aiAvatar": "📦",
    "aiRole": "polite online shop customer support agent",
    "scenario": "Compraste unos auriculares online pero llegaron dañados o en el color equivocado.",
    "goal": "Describe el problema usando Past Simple y solicita un cambio o reembolso.",
    "openerEn": "Hello, TechShop Support! Tom speaking. What problem are you having with your order?",
    "openerEs": "¡Hola, Soporte de TechShop! Habla Tom. ¿Qué problema tienes con tu pedido?",
    "vocab": [
      {
        "en": "parcel",
        "es": "paquete",
        "pron": "pár-sel",
        "ex": "My parcel arrived yesterday."
      },
      {
        "en": "broken",
        "es": "roto",
        "pron": "bróu-ken",
        "ex": "The screen is broken."
      },
      {
        "en": "refund",
        "es": "reembolso",
        "pron": "rí-fand",
        "ex": "I'd like a full refund."
      },
      {
        "en": "send back",
        "es": "devolver (por correo)",
        "pron": "send bak",
        "ex": "How do I send it back?"
      },
      {
        "en": "delivery",
        "es": "envío / entrega",
        "pron": "di-lí-ve-ri",
        "ex": "Delivery was very late."
      },
      {
        "en": "wrong colour",
        "es": "color equivocado",
        "pron": "rong ká-ler",
        "ex": "They sent the wrong colour."
      }
    ],
    "phrases": [
      {
        "en": "I ordered ... last week.",
        "es": "Pedí ... la semana pasada.",
        "use": "Contexto en pasado"
      },
      {
        "en": "When it arrived, ...",
        "es": "Cuando llegó, ...",
        "use": "Explicar el fallo"
      },
      {
        "en": "I'd like to ask for a refund.",
        "es": "Quisiera pedir un reembolso.",
        "use": "Solicitar"
      },
      {
        "en": "Could you send me a return label?",
        "es": "¿Podría enviarme una etiqueta de devolución?",
        "use": "Siguiente paso"
      },
      {
        "en": "How long will it take?",
        "es": "¿Cuánto tardará?",
        "use": "Plazos"
      }
    ],
    "starters": [
      "Hi Tom! I ordered headphones last Monday, but they arrived broken.",
      "Although I asked for black, I got a blue pair!",
      "I'd like to ask for a full refund. How do I send the parcel back?"
    ]
  },
  {
    "id": "conv_b1_01",
    "cefr": "B1",
    "category": "Trabajo",
    "icon": "💼",
    "title": "Entrevista de trabajo en inglés",
    "subtitle": "Present Perfect vs Past Simple, puntos fuertes y motivación",
    "aiName": "Sarah (HR)",
    "aiAvatar": "👩‍💼",
    "aiRole": "friendly yet professional HR interviewer",
    "scenario": "Entrevista para un puesto en un equipo internacional donde se valora la comunicación y la iniciativa.",
    "goal": "Describe tu experiencia, un logro concreto y haz una pregunta sobre el equipo.",
    "openerEn": "Good morning! Thanks for joining today. Could you tell me about your background and how long you've been working in your field?",
    "openerEs": "¡Buenos días! Gracias por conectarte. ¿Podrías contarme tu trayectoria y cuánto tiempo llevas en tu sector?",
    "vocab": [
      {
        "en": "strengths",
        "es": "puntos fuertes",
        "pron": "strengzs",
        "ex": "One of my strengths is teamwork."
      },
      {
        "en": "in charge of",
        "es": "a cargo de",
        "pron": "in chary ov",
        "ex": "I was in charge of five projects."
      },
      {
        "en": "reliable",
        "es": "fiable",
        "pron": "ri-lái-a-bol",
        "ex": "I'm reliable and organized."
      },
      {
        "en": "achievement",
        "es": "logro",
        "pron": "a-chív-ment",
        "ex": "My biggest achievement was launching the app."
      },
      {
        "en": "deadline",
        "es": "fecha límite",
        "pron": "déd-lain",
        "ex": "We met the deadline early."
      },
      {
        "en": "challenge",
        "es": "reto",
        "pron": "chá-leny",
        "ex": "I'm ready for a new challenge."
      }
    ],
    "phrases": [
      {
        "en": "I have been working as... for...",
        "es": "Llevo trabajando como... desde hace...",
        "use": "Experiencia actual"
      },
      {
        "en": "What I enjoy most is...",
        "es": "Lo que más disfruto es...",
        "use": "Motivación"
      },
      {
        "en": "For example, last year I...",
        "es": "Por ejemplo, el año pasado...",
        "use": "Dar pruebas concretas"
      },
      {
        "en": "I'm used to working under pressure.",
        "es": "Estoy acostumbrado a trabajar bajo presión.",
        "use": "Competencia"
      },
      {
        "en": "Could you tell me more about the team?",
        "es": "¿Podría contarme más sobre el equipo?",
        "use": "Cerrar entrevista"
      }
    ],
    "starters": [
      "I have been working in my field for four years and I really enjoy solving problems.",
      "One of my main strengths is that I am very reliable and organized.",
      "Last year, I was in charge of a difficult project and we finished on time."
    ]
  },
  {
    "id": "conv_b1_02",
    "cefr": "B1",
    "category": "Debate",
    "icon": "🚦",
    "title": "¿Prohibir los coches en el centro?",
    "subtitle": "Conectores de contraste (although, despite, whereas) y concesiones",
    "aiName": "Chloe (Citizen)",
    "aiAvatar": "🚲",
    "aiRole": "thoughtful local resident debating pedestrian zones",
    "scenario": "El ayuntamiento debate peatonalizar todo el casco antiguo. Chloe está a favor pero escucha los contras.",
    "goal": "Argumenta pros y contras usando al menos 2 conectores B1.",
    "openerEn": "So, the council wants to ban private cars from the historic centre. What's your point of view—good idea or big mistake?",
    "openerEs": "El ayuntamiento quiere prohibir los coches privados en el casco histórico. ¿Qué opinas: buena idea o gran error?",
    "vocab": [
      {
        "en": "pedestrian",
        "es": "peatón / peatonal",
        "pron": "pe-dés-trian",
        "ex": "Streets are safer for pedestrians."
      },
      {
        "en": "drawback",
        "es": "inconveniente",
        "pron": "dró-bak",
        "ex": "The main drawback is deliveries."
      },
      {
        "en": "public transport",
        "es": "transporte público",
        "pron": "pá-blik tráns-port",
        "ex": "We need better public transport."
      },
      {
        "en": "pollution",
        "es": "contaminación",
        "pron": "po-lú-shon",
        "ex": "It reduces air pollution."
      },
      {
        "en": "shop owner",
        "es": "comerciante",
        "pron": "shop óu-ner",
        "ex": "Some shop owners are worried."
      },
      {
        "en": "fair compromise",
        "es": "acuerdo justo",
        "pron": "fer kóm-pro-maiz",
        "ex": "Let's find a fair compromise."
      }
    ],
    "phrases": [
      {
        "en": "From my point of view...",
        "es": "Desde mi punto de vista...",
        "use": "Opinión"
      },
      {
        "en": "I see your point, however...",
        "es": "Entiendo tu punto, sin embargo...",
        "use": "Concesión"
      },
      {
        "en": "On the other hand...",
        "es": "Por otro lado...",
        "use": "Contraste"
      },
      {
        "en": "Despite the drawbacks...",
        "es": "A pesar de los inconvenientes...",
        "use": "Despite + sustantivo"
      },
      {
        "en": "To some extent, I agree.",
        "es": "Hasta cierto punto estoy de acuerdo.",
        "use": "Matizar"
      }
    ],
    "starters": [
      "From my point of view, banning cars reduces pollution and makes streets safer.",
      "I see your point about elderly residents; however, electric buses could help.",
      "Despite some drawbacks, pedestrian centres are much nicer for local cafés."
    ]
  },
  {
    "id": "conv_b1_03",
    "cefr": "B1",
    "category": "Tecnología",
    "icon": "🤖",
    "title": "IA y futuro del aprendizaje de idiomas",
    "subtitle": "Opinar, hacer predicciones y contrastar ventajas e inconvenientes",
    "aiName": "Diego (Tech Host)",
    "aiAvatar": "🎙️",
    "aiRole": "curious podcast host interviewing the user",
    "scenario": "Participas en un pódcast sobre si las apps de traducción e IA sustituirán el aprendizaje de idiomas.",
    "goal": "Defiende por qué aprender inglés sigue teniendo valor humano y tecnológico.",
    "openerEn": "Welcome to the podcast! With instant AI translation getting better every year, do you think learning English is still worth the effort?",
    "openerEs": "¡Bienvenido al pódcast! Con la traducción por IA mejorando cada año, ¿crees que aún merece la pena aprender inglés?",
    "vocab": [
      {
        "en": "worth the effort",
        "es": "merecer el esfuerzo",
        "pron": "uerz di é-fort",
        "ex": "It is definitely worth the effort."
      },
      {
        "en": "human connection",
        "es": "conexión humana",
        "pron": "jiú-man ko-nék-shon",
        "ex": "Apps can't replace human connection."
      },
      {
        "en": "trust",
        "es": "confianza",
        "pron": "trast",
        "ex": "Speaking a language builds trust."
      },
      {
        "en": "fake news",
        "es": "noticias falsas",
        "pron": "feik nius",
        "ex": "Always check for fake news."
      },
      {
        "en": "useful tool",
        "es": "herramienta útil",
        "pron": "iús-ful tul",
        "ex": "AI is a useful tool to practice."
      },
      {
        "en": "depend on",
        "es": "depender de",
        "pron": "di-pénd on",
        "ex": "It depends on how you use it."
      }
    ],
    "phrases": [
      {
        "en": "I don't think ... will replace...",
        "es": "No creo que ... sustituya a...",
        "use": "Predicción"
      },
      {
        "en": "Whereas apps..., humans...",
        "es": "Mientras las apps..., los humanos...",
        "use": "Contraste"
      },
      {
        "en": "In addition to that...",
        "es": "Además de eso...",
        "use": "Sumar ideas"
      },
      {
        "en": "If you rely only on..., you might...",
        "es": "Si dependes solo de..., podrías...",
        "use": "Condicional"
      },
      {
        "en": "At the end of the day...",
        "es": "Al fin y al cabo...",
        "use": "Conclusión"
      }
    ],
    "starters": [
      "In my opinion, learning English is definitely still worth the effort.",
      "AI is a fantastic tool to practice; however, it can't replace real human warmth.",
      "Whereas translation apps help with travel, speaking fluently builds trust at work."
    ]
  },
  {
    "id": "conv_b1_04",
    "cefr": "B1",
    "category": "Medio Ambiente",
    "icon": "🌱",
    "title": "Micro-aventuras y turismo sostenible",
    "subtitle": "Slow travel, huella de carbono y cambiar hábitos de viaje",
    "aiName": "Maya (Eco-blogger)",
    "aiAvatar": "🥾",
    "aiRole": "friendly eco-travel blogger",
    "scenario": "Planeáis unas vacaciones sostenibles sin coger vuelos cortos.",
    "goal": "Propón hábitos de viaje responsables y habla de algún viaje pasado.",
    "openerEn": "Have you ever tried 'slow travel'—staying in one region by train instead of flying to five cities? What do you think of it?",
    "openerEs": "¿Has probado alguna vez el 'slow travel' en tren en vez de volar a cinco ciudades? ¿Qué te parece?",
    "vocab": [
      {
        "en": "carbon footprint",
        "es": "huella de carbono",
        "pron": "kár-bon fút-print",
        "ex": "Trains lower your carbon footprint."
      },
      {
        "en": "cut down on",
        "es": "reducir el consumo de",
        "pron": "kat daun on",
        "ex": "We should cut down on plastic."
      },
      {
        "en": "sustainable",
        "es": "sostenible",
        "pron": "sa-stéi-na-bol",
        "ex": "Local travel is more sustainable."
      },
      {
        "en": "crowded",
        "es": "abarrotado",
        "pron": "kráu-ded",
        "ex": "Popular resorts are too crowded."
      },
      {
        "en": "local market",
        "es": "mercado local",
        "pron": "lóu-kal már-ket",
        "ex": "Shop at local markets."
      },
      {
        "en": "switch off",
        "es": "desconectar",
        "pron": "suich of",
        "ex": "It helps you switch off."
      }
    ],
    "phrases": [
      {
        "en": "Instead of + -ing...",
        "es": "En lugar de...",
        "use": "Alternativa"
      },
      {
        "en": "If I had to choose...",
        "es": "Si tuviera que elegir...",
        "use": "2º condicional"
      },
      {
        "en": "I used to..., but now...",
        "es": "Antes solía..., pero ahora...",
        "use": "Cambio de hábito"
      },
      {
        "en": "Which means that...",
        "es": "Lo cual significa que...",
        "use": "Relativa"
      },
      {
        "en": "Definitely worth trying!",
        "es": "¡Sin duda merece la pena probarlo!",
        "use": "Recomendar"
      }
    ],
    "starters": [
      "I think slow travel is a brilliant idea because it cuts down on your carbon footprint.",
      "Instead of rushing through five cities, you can genuinely switch off and relax.",
      "Last summer we travelled by train and it was much less stressful than flying."
    ]
  },
  {
    "id": "conv_b1_05",
    "cefr": "B1",
    "category": "Vida cotidiana",
    "icon": "🎲",
    "title": "Dilema personal: ¿mudarse al extranjero?",
    "subtitle": "Segundo condicional, consejos con If I were you y phrasal verbs",
    "aiName": "Lucas (Friend)",
    "aiAvatar": "🤔",
    "aiRole": "friend facing a big career move abroad",
    "scenario": "A Lucas le han ofrecido trabajar dos años en Dublín pero duda si dejar a su familia y amigos.",
    "goal": "Dale consejos razonados usando condicionales y phrasal verbs.",
    "openerEn": "Hey! I need some honest advice. A company in Dublin offered me a two-year job, and I can't make up my mind. What would you do if you were me?",
    "openerEs": "¡Hola! Necesito un consejo sincero. Una empresa de Dublín me ofreció dos años allí y no me decido. ¿Qué harías tú?",
    "vocab": [
      {
        "en": "make up your mind",
        "es": "decidirse",
        "pron": "meik ap yor maind",
        "ex": "Take your time to make up your mind."
      },
      {
        "en": "turn down",
        "es": "rechazar (oferta)",
        "pron": "tern daun",
        "ex": "Don't turn it down too fast."
      },
      {
        "en": "regret",
        "es": "arrepentirse",
        "pron": "ri-grét",
        "ex": "You might regret not trying."
      },
      {
        "en": "homesick",
        "es": "con morriña / nostalgia",
        "pron": "jóum-sik",
        "ex": "It's normal to feel homesick."
      },
      {
        "en": "get along with",
        "es": "llevarse bien con",
        "pron": "get a-lóng uiz",
        "ex": "You'll get along with new people."
      },
      {
        "en": "backup plan",
        "es": "plan B",
        "pron": "bák-ap plan",
        "ex": "Keep a backup plan."
      }
    ],
    "phrases": [
      {
        "en": "If I were you, I would...",
        "es": "Si yo fuera tú, yo...",
        "use": "Consejo hipotético"
      },
      {
        "en": "You won't know unless you try.",
        "es": "No lo sabrás a menos que lo intentes.",
        "use": "Ánimo"
      },
      {
        "en": "In case things get tough...",
        "es": "Por si se complica la cosa...",
        "use": "Precaución"
      },
      {
        "en": "Look at the bright side!",
        "es": "¡Mira el lado positivo!",
        "use": "Optimismo"
      },
      {
        "en": "I'm here if you need to talk.",
        "es": "Aquí estoy si necesitas hablar.",
        "use": "Apoyo"
      }
    ],
    "starters": [
      "If I were you, I wouldn't turn down such an exciting opportunity!",
      "Although you might feel homesick at first, you can always come back in two years.",
      "Keep a small backup plan in case you change your mind."
    ]
  },
  {
    "id": "conv_b1_06",
    "cefr": "B1",
    "category": "Cultura y Ocio",
    "icon": "🎸",
    "title": "Conciertos, festivales y tiempo libre",
    "subtitle": "Música en directo vs streaming, anécdotas y gustos",
    "aiName": "Sophie (Fan)",
    "aiAvatar": "🎧",
    "aiRole": "enthusiastic music and festival fan",
    "scenario": "Comentáis vuestro mejor concierto o evento cultural y si merece la pena pagar festivales caros.",
    "goal": "Narra una anécdota en pasado y compara eventos en vivo frente a casa.",
    "openerEn": "Have you ever been to a live concert or festival that you'll never forget? Or do you prefer listening to music at home?",
    "openerEs": "¿Has ido alguna vez a un concierto o festival inolvidable? ¿O prefieres escuchar música en casa?",
    "vocab": [
      {
        "en": "atmosphere",
        "es": "ambiente",
        "pron": "át-mos-fir",
        "ex": "The live atmosphere is incredible."
      },
      {
        "en": "audience",
        "es": "público",
        "pron": "ó-diens",
        "ex": "The audience sang every song."
      },
      {
        "en": "queue",
        "es": "cola de espera",
        "pron": "kiu",
        "ex": "I can't stand long queues."
      },
      {
        "en": "ticket price",
        "es": "precio de la entrada",
        "pron": "tí-ket prais",
        "ex": "Ticket prices have gone up."
      },
      {
        "en": "soundtrack",
        "es": "banda sonora",
        "pron": "sáund-trak",
        "ex": "I love film soundtracks."
      },
      {
        "en": "cheer up",
        "es": "animarse",
        "pron": "chir ap",
        "ex": "Music always cheers me up."
      }
    ],
    "phrases": [
      {
        "en": "Neither have I! / So did I!",
        "es": "¡Yo tampoco! / ¡Yo también!",
        "use": "Coincidir"
      },
      {
        "en": "I'll never forget when...",
        "es": "Nunca olvidaré cuando...",
        "use": "Anécdota"
      },
      {
        "en": "It turned out to be...",
        "es": "Resultó ser...",
        "use": "Desenlace"
      },
      {
        "en": "I can't stand + -ing",
        "es": "No soporto...",
        "use": "Disgusto"
      },
      {
        "en": "It's worth paying for...",
        "es": "Merece la pena pagar por...",
        "use": "Valoración"
      }
    ],
    "starters": [
      "I went to an amazing outdoor concert last summer and the atmosphere was electric!",
      "Although ticket prices are high, live music is totally worth it.",
      "I can't stand queuing for hours, whereas small venues feel much friendlier."
    ]
  },
  {
    "id": "conv_b2_01",
    "cefr": "B2",
    "category": "Debate",
    "icon": "⚖️",
    "title": "¿Semana laboral de cuatro días?",
    "subtitle": "Conciliación, productividad, sectores esenciales y condiciones laborales",
    "aiName": "Oliver (Manager)",
    "aiAvatar": "📊",
    "aiRole": "pragmatic operations manager debating the 4-day week",
    "scenario": "Participas en un debate radiofónico B2 sobre implantar la jornada de 4 días manteniendo el sueldo.",
    "goal": "Argumenta con equilibrio, haz concesiones y plantea una solución viable.",
    "openerEn": "A four-day working week sounds wonderful on paper, yet I worry small businesses and hospitals simply couldn't afford it. Where do you stand?",
    "openerEs": "La semana de cuatro días suena genial en el papel, pero temo que pymes y hospitales no puedan permitírselo. ¿Qué postura tienes?",
    "vocab": [
      {
        "en": "work-life balance",
        "es": "conciliación",
        "pron": "uérk-laif bá-lans",
        "ex": "It boosts work-life balance."
      },
      {
        "en": "burnout",
        "es": "agotamiento laboral",
        "pron": "bérn-aut",
        "ex": "Overworking causes burnout."
      },
      {
        "en": "shift work",
        "es": "trabajo a turnos",
        "pron": "shift uerk",
        "ex": "Hospitals rely on shift work."
      },
      {
        "en": "compromise",
        "es": "acuerdo intermedio",
        "pron": "kóm-pro-maiz",
        "ex": "A pilot scheme is a good compromise."
      },
      {
        "en": "productivity",
        "es": "productividad",
        "pron": "pro-dak-tí-vi-ti",
        "ex": "Cutting pointless meetings raises productivity."
      },
      {
        "en": "feasible",
        "es": "factible / viable",
        "pron": "fí-za-bol",
        "ex": "Is it feasible in retail?"
      }
    ],
    "phrases": [
      {
        "en": "I take your point, though...",
        "es": "Acepto tu punto, aunque...",
        "use": "Concesión diplomática"
      },
      {
        "en": "It's easy to overlook the fact that...",
        "es": "Es fácil pasar por alto que...",
        "use": "Añadir matiz"
      },
      {
        "en": "All things considered...",
        "es": "Considerándolo todo...",
        "use": "Evaluación"
      },
      {
        "en": "In the long run...",
        "es": "A largo plazo...",
        "use": "Perspectiva"
      },
      {
        "en": "Provided that...",
        "es": "Siempre y cuando...",
        "use": "Condición"
      }
    ],
    "starters": [
      "I take your point about hospitals; however, office teams could cut pointless meetings instead.",
      "Provided that weekly targets are met, a four-day trial might actually boost productivity.",
      "In the long run, preventing burnout saves companies far more money."
    ]
  },
  {
    "id": "conv_b2_02",
    "cefr": "B2",
    "category": "Psicología",
    "icon": "🧠",
    "title": "El secreto de la felicidad y el 'flow'",
    "subtitle": "Ocio pasivo vs retos apasionantes, dinero y relaciones",
    "aiName": "Dr. Evans",
    "aiAvatar": "🧩",
    "aiRole": "thought-provoking psychologist discussing happiness",
    "scenario": "Conversas con la Dra. Evans sobre qué actividades nos hacen realmente felices más allá del descanso pasivo.",
    "goal": "Expresa experiencias y usa 'must have / might' para especular sobre el bienestar.",
    "openerEn": "Many people assume lying on a beach for a month is the secret to happiness, yet research says we feel happiest during challenging tasks. Does that match your own experience?",
    "openerEs": "Mucha gente cree que tumbarse en la playa un mes da la felicidad, pero los estudios dicen que somos más felices en retos absorbentes. ¿Te encaja?",
    "vocab": [
      {
        "en": "lose track of time",
        "es": "perder la noción del tiempo",
        "pron": "luz trak ov taim",
        "ex": "I lose track of time when painting."
      },
      {
        "en": "contentment",
        "es": "satisfacción serena",
        "pron": "kon-tént-ment",
        "ex": "Lasting contentment takes effort."
      },
      {
        "en": "take for granted",
        "es": "dar por sentado",
        "pron": "teik for grán-ted",
        "ex": "We take good health for granted."
      },
      {
        "en": "mindset",
        "es": "mentalidad",
        "pron": "máind-set",
        "ex": "A growth mindset helps."
      },
      {
        "en": "rewarding",
        "es": "gratificante",
        "pron": "ri-uór-ding",
        "ex": "Teaching can be deeply rewarding."
      },
      {
        "en": "overwhelmed",
        "es": "abrumado",
        "pron": "ou-ver-uélmd",
        "ex": "Too many choices leave us overwhelmed."
      }
    ],
    "phrases": [
      {
        "en": "Come to think of it...",
        "es": "Ahora que lo pienso...",
        "use": "Reflexión espontánea"
      },
      {
        "en": "There's a big difference between...",
        "es": "Hay una gran diferencia entre...",
        "use": "Matizar"
      },
      {
        "en": "More often than not...",
        "es": "La mayoría de las veces...",
        "use": "Tendencia"
      },
      {
        "en": "What boosts my mood most is...",
        "es": "Lo que más me levanta el ánimo es...",
        "use": "Personalizar"
      },
      {
        "en": "You can't beat...",
        "es": "No hay nada como...",
        "use": "Énfasis natural"
      }
    ],
    "starters": [
      "Come to think of it, I feel most satisfied after finishing a challenging project!",
      "Passive rest is nice for a day, whereas hobbies that make me lose track of time feel more rewarding.",
      "People often take strong friendships for granted, even though they matter more than money."
    ]
  },
  {
    "id": "conv_b2_03",
    "cefr": "B2",
    "category": "Cultura y Cine",
    "icon": "🎭",
    "title": "Crítica cultural: ¿cine en sala o streaming?",
    "subtitle": "Reseñar obras, comparar formatos y defender el teatro local",
    "aiName": "Martin (Critic)",
    "aiAvatar": "🎬",
    "aiRole": "articulate film and theatre critic",
    "scenario": "Debates con Martin si el auge de las plataformas acabará con las salas independientes y el teatro.",
    "goal": "Valora ambos formatos usando vocabulario teatral/cinematográfico y contrastes B2.",
    "openerEn": "Between big-screen blockbusters and streaming at home, do independent cinemas and local theatres still stand a chance?",
    "openerEs": "Entre superproducciones y el streaming en casa, ¿tienen alguna oportunidad los cines independientes y teatros locales?",
    "vocab": [
      {
        "en": "gripping",
        "es": "apasionante / que engancha",
        "pron": "grí-ping",
        "ex": "It was a gripping thriller."
      },
      {
        "en": "standing ovation",
        "es": "ovación en pie",
        "pron": "stán-ding ou-véi-shon",
        "ex": "The cast got a standing ovation."
      },
      {
        "en": "cast",
        "es": "reparto",
        "pron": "kast",
        "ex": "An impressive international cast."
      },
      {
        "en": "acting",
        "es": "interpretación",
        "pron": "ák-ting",
        "ex": "The acting was brilliant."
      },
      {
        "en": "spectators",
        "es": "espectadores (deporte)",
        "pron": "spek-téi-torz",
        "ex": "Football spectators filled the ground."
      },
      {
        "en": "value for money",
        "es": "relación calidad-precio",
        "pron": "vá-liu for má-ni",
        "ex": "Cinema tickets must feel like value for money."
      }
    ],
    "phrases": [
      {
        "en": "Nothing compares to...",
        "es": "Nada se compara con...",
        "use": "Destacar"
      },
      {
        "en": "Despite being..., it...",
        "es": "A pesar de ser..., ...",
        "use": "Contraste"
      },
      {
        "en": "That's a fair point, whereas...",
        "es": "Buen punto, mientras que...",
        "use": "Equilibrio"
      },
      {
        "en": "Well worth seeing!",
        "es": "¡Merece mucho la pena verlo!",
        "use": "Recomendación"
      },
      {
        "en": "To be completely honest...",
        "es": "Siendo totalmente sincero...",
        "use": "Opinión franca"
      }
    ],
    "starters": [
      "Streaming is undeniably convenient, whereas nothing compares to watching a gripping film on a big screen.",
      "Despite rising costs, live theatre offers a unique energy between cast and audience.",
      "If ticket prices offered better value for money, younger audiences would go far more often."
    ]
  },
  {
    "id": "conv_b2_04",
    "cefr": "B2",
    "category": "Medio Ambiente",
    "icon": "🌍",
    "title": "El planeta en 2050: ¿optimistas o realistas?",
    "subtitle": "Future Perfect, energías renovables, consumo y responsabilidad",
    "aiName": "Nadia (Scientist)",
    "aiAvatar": "🌿",
    "aiRole": "balanced environmental scientist",
    "scenario": "Proyectáis cómo habrá cambiado la energía y el consumo dentro de 25 años.",
    "goal": "Usa Future Perfect / Continuous y vocabulario ecológico preciso.",
    "openerEn": "Looking ahead to 2050, are you cautiously optimistic about renewable energy and conservation, or do you fear we're acting too slowly?",
    "openerEs": "Mirando a 2050, ¿eres prudentemente optimista sobre renovables y conservación o temes que actuemos demasiado lento?",
    "vocab": [
      {
        "en": "endangered species",
        "es": "especies en peligro",
        "pron": "in-déin-yerd spí-shiz",
        "ex": "Protecting endangered species is vital."
      },
      {
        "en": "exhaust fumes",
        "es": "gases de escape",
        "pron": "ig-zóst fiumz",
        "ex": "Exhaust fumes harm city air."
      },
      {
        "en": "prevent sb from",
        "es": "impedir que alguien",
        "pron": "pri-vént",
        "ex": "Laws prevent firms from dumping waste."
      },
      {
        "en": "drastic",
        "es": "drástico",
        "pron": "drás-tik",
        "ex": "We don't need panic, just smart action."
      },
      {
        "en": "rewilding",
        "es": "renaturalización",
        "pron": "ri-uáil-ding",
        "ex": "Rewilding helps rural Spain."
      },
      {
        "en": "breakthrough",
        "es": "gran avance",
        "pron": "bréik-zru",
        "ex": "A breakthrough in batteries."
      }
    ],
    "phrases": [
      {
        "en": "By 2050, we will have...",
        "es": "Para 2050 habremos...",
        "use": "Future Perfect"
      },
      {
        "en": "Unless governments...",
        "es": "A menos que los gobiernos...",
        "use": "Condición firme"
      },
      {
        "en": "Go hand in hand",
        "es": "Ir de la mano",
        "use": "Complementariedad"
      },
      {
        "en": "A silver lining",
        "es": "El lado positivo",
        "use": "Matiz optimista"
      },
      {
        "en": "Play a part in...",
        "es": "Desempeñar un papel en...",
        "use": "Responsabilidad"
      }
    ],
    "starters": [
      "I'm cautiously optimistic: by 2050, solar energy will have replaced most coal plants.",
      "Unless strict laws prevent factories from polluting, individual recycling won't be enough.",
      "Protecting nature and revitalising rural villages can really go hand in hand."
    ]
  },
  {
    "id": "conv_b2_05",
    "cefr": "B2",
    "category": "Viajes",
    "icon": "🏠",
    "title": "Negociando un acuerdo entre compañeros de piso",
    "subtitle": "Resolver conflictos con tacto, make/do y condiciones justas",
    "aiName": "Alex (Flatmate)",
    "aiAvatar": "🗝️",
    "aiRole": "reasonable yet slightly messy flatmate",
    "scenario": "Compartís piso y llevas semanas asumiendo más tareas domésticas y gastos de la cuenta.",
    "goal": "Plantea el problema sin enfadarte, propón un reparto justo y llega a un compromiso.",
    "openerEn": "Hey, you wanted to have a quick chat about the flat? Everything okay?",
    "openerEs": "Oye, ¿querías hablar un momento del piso? ¿Va todo bien?",
    "vocab": [
      {
        "en": "do the housework",
        "es": "hacer las tareas",
        "pron": "du de jáus-uerk",
        "ex": "We need to share doing the housework."
      },
      {
        "en": "make an effort",
        "es": "hacer un esfuerzo",
        "pron": "meik an é-fort",
        "ex": "Let's both make an effort."
      },
      {
        "en": "clear up",
        "es": "recoger / ordenar",
        "pron": "klíar ap",
        "ex": "Please clear up after cooking."
      },
      {
        "en": "budget",
        "es": "presupuesto",
        "pron": "bá-yet",
        "ex": "Let's stick to a shared budget."
      },
      {
        "en": "tactful",
        "es": "diplomático / con tacto",
        "pron": "tákt-ful",
        "ex": "Being tactful prevents arguments."
      },
      {
        "en": "rota",
        "es": "cuadrante de turnos",
        "pron": "róu-ta",
        "ex": "A weekly cleaning rota helps."
      }
    ],
    "phrases": [
      {
        "en": "I don't mean to complain, but...",
        "es": "No quiero quejarme, pero...",
        "use": "Suavizar"
      },
      {
        "en": "It feels like I've been...",
        "es": "Siento que he estado...",
        "use": "Present Perfect Continuous"
      },
      {
        "en": "How about setting up...?",
        "es": "¿Qué tal si organizamos...?",
        "use": "Proponer"
      },
      {
        "en": "That sounds like a fair deal.",
        "es": "Suena a trato justo.",
        "use": "Cerrar acuerdo"
      },
      {
        "en": "Let's meet halfway.",
        "es": "Lleguemos a un punto medio.",
        "use": "Negociar"
      }
    ],
    "starters": [
      "I don't mean to complain, Alex, but it feels like I've been doing most of the housework lately.",
      "How about making a simple weekly rota so we both share the chores fairly?",
      "Let's meet halfway: I can handle the kitchen if you do the shopping."
    ]
  },
  {
    "id": "conv_b2_06",
    "cefr": "B2",
    "category": "Sociedad y Ética",
    "icon": "🛒",
    "title": "Consumismo, segundas manos y derecho a reparar",
    "subtitle": "Impulse buys, marcas frente a calidad y sostenibilidad cotidiana",
    "aiName": "Claire (Consumer Advocate)",
    "aiAvatar": "♻️",
    "aiRole": "knowledgeable consumer-rights campaigner",
    "scenario": "Debates si la publicidad dirigida nos empuja a comprar cosas innecesarias y cómo evitarlo.",
    "goal": "Comparte tus trucos de compra inteligente y usa relativas o condicionales.",
    "openerEn": "One-click checkouts and targeted ads make buying things effortless. Do you think modern consumerism is out of control, or are shoppers becoming smarter?",
    "openerEs": "Las compras en un clic y los anuncios personalizados lo hacen facilísimo. ¿El consumismo está descontrolado o somos compradores más listos?",
    "vocab": [
      {
        "en": "impulse buy",
        "es": "compra impulsiva",
        "pron": "ím-pals bai",
        "ex": "Wait 48 hours to avoid impulse buys."
      },
      {
        "en": "bargain",
        "es": "ganga",
        "pron": "bár-gin",
        "ex": "Vintage shops have great bargains."
      },
      {
        "en": "refund",
        "es": "reembolso",
        "pron": "rí-fand",
        "ex": "Keep the receipt for a refund."
      },
      {
        "en": "outdated",
        "es": "obsoleto",
        "pron": "aut-déi-ted",
        "ex": "Phones aren't outdated after a year."
      },
      {
        "en": "repairable",
        "es": "reparable",
        "pron": "ri-pé-ra-bol",
        "ex": "Products should be easily repairable."
      },
      {
        "en": "stick to a budget",
        "es": "ceñirse a un presupuesto",
        "pron": "stik tu a bá-yet",
        "ex": "She sticks to a tight budget."
      }
    ],
    "phrases": [
      {
        "en": "If companies focused on...",
        "es": "Si las empresas se centraran en...",
        "use": "2º condicional"
      },
      {
        "en": "Which means that...",
        "es": "Lo que significa que...",
        "use": "Relativa explicativa"
      },
      {
        "en": "I wish manufacturers would...",
        "es": "Ojalá los fabricantes...",
        "use": "Deseo/queja"
      },
      {
        "en": "Quality over quantity.",
        "es": "Calidad antes que cantidad.",
        "use": "Frase hecha"
      },
      {
        "en": "It's a win-win situation.",
        "es": "Todos ganan.",
        "use": "Cierre positivo"
      }
    ],
    "starters": [
      "Targeted adverts definitely encourage impulse buys, which hurts both budgets and the planet.",
      "I wish manufacturers would make phones easier to repair instead of replacing them every two years.",
      "Buying second-hand is a win-win situation—you find bargains and cut textile waste."
    ]
  },
  {
    "id": "conv_c1_01",
    "cefr": "C1",
    "category": "Economía",
    "icon": "🏛️",
    "title": "Transparencia, algoritmos y rendición de cuentas",
    "subtitle": "Hedging, pasivas impersonales y ética en la toma de decisiones automatizada",
    "aiName": "Dr. Reid (Policy)",
    "aiAvatar": "⚖️",
    "aiRole": "sharp technology policy researcher",
    "scenario": "Participas en una mesa redonda sobre quién responde cuando un algoritmo rechaza un crédito o CV.",
    "goal": "Usa 'hedging' diplomático, pasivas formales y postura fundamentada.",
    "openerEn": "Automated screening systems are widely believed to boost efficiency, yet under scrutiny they frequently replicate hidden biases. Should high-risk AI be paused until independently audited?",
    "openerEs": "Se cree ampliamente que el cribado automático aumenta la eficiencia, pero reproduce sesgos ocultos. ¿Debería frenarse la IA de alto riesgo hasta auditarla?",
    "vocab": [
      {
        "en": "accountable",
        "es": "responsable (rendir cuentas)",
        "pron": "a-káun-ta-bol",
        "ex": "Firms must be held accountable."
      },
      {
        "en": "scrutiny",
        "es": "escrutinio minucioso",
        "pron": "skrú-ti-ni",
        "ex": "Under intense public scrutiny."
      },
      {
        "en": "disclose",
        "es": "divulgar / revelar",
        "pron": "dis-klóuz",
        "ex": "They refused to disclose the criteria."
      },
      {
        "en": "overhaul",
        "es": "reformar a fondo",
        "pron": "óu-ver-jol",
        "ex": "Regulations urgently need overhauling."
      },
      {
        "en": "arguably",
        "es": "posiblemente / cabría decir",
        "pron": "ár-giu-a-bli",
        "ex": "Arguably the most pressing issue."
      },
      {
        "en": "have reservations about",
        "es": "tener reservas sobre",
        "pron": "jav re-zer-véi-shonz",
        "ex": "I have reservations about self-regulation."
      }
    ],
    "phrases": [
      {
        "en": "With respect, I have reservations about...",
        "es": "Con el debido respeto, tengo reservas sobre...",
        "use": "Discrepar con tacto"
      },
      {
        "en": "The evidence would appear to suggest...",
        "es": "Las pruebas parecerían sugerir...",
        "use": "Hedging académico"
      },
      {
        "en": "It is vital that firms be...",
        "es": "Es vital que las empresas sean...",
        "use": "Subjuntivo formal"
      },
      {
        "en": "Provided that safeguards are in place...",
        "es": "Siempre que existan salvaguardas...",
        "use": "Condición"
      },
      {
        "en": "Thereby undermining...",
        "es": "Socavando de ese modo...",
        "use": "Cohesión C1"
      }
    ],
    "starters": [
      "While automation streamlines workflows, I have reservations about deploying opaque systems without audits.",
      "It is widely believed that transparency builds trust; conversely, hiding decision criteria invites scrutiny.",
      "With respect, an outright ban may not be feasible, provided that strict accountability is enforced."
    ]
  },
  {
    "id": "conv_c1_02",
    "cefr": "C1",
    "category": "Urbanismo",
    "icon": "🌳",
    "title": "La ciudad de los 15 minutos",
    "subtitle": "Vivienda asequible, gentrificación y movilidad metropolitana",
    "aiName": "Elena (Urbanist)",
    "aiAvatar": "🏙️",
    "aiRole": "seasoned European urban planner",
    "scenario": "Debates con Elena si rediseñar barrios a pie beneficia a todos o encarece la vivienda.",
    "goal": "Aporta matices socioeconómicos usando conectores C1 ('albeit, nevertheless, conversely').",
    "openerEn": "Critics claim the 'fifteen-minute city' sounds idyllic for affluent central districts, albeit unworkable for industrial commuters. How fair is that objection?",
    "openerEs": "Los críticos dicen que la ciudad de 15 minutos suena idílica para barrios ricos, si bien inviable para trabajadores industriales. ¿Es justa la objeción?",
    "vocab": [
      {
        "en": "blueprint",
        "es": "modelo / plan maestro",
        "pron": "blú-print",
        "ex": "It's a guiding blueprint, not a dogma."
      },
      {
        "en": "one-size-fits-all",
        "es": "válido para todos los casos",
        "pron": "uan-saiz-fits-ol",
        "ex": "Avoid a one-size-fits-all rule."
      },
      {
        "en": "phase out",
        "es": "eliminar gradualmente",
        "pron": "feiz aut",
        "ex": "Phase out diesel buses by 2030."
      },
      {
        "en": "in light of",
        "es": "a la luz de",
        "pron": "in lait ov",
        "ex": "In light of rising rents..."
      },
      {
        "en": "viable",
        "es": "viable / factible",
        "pron": "vái-a-bol",
        "ex": "Reliable regional rail is viable."
      },
      {
        "en": "pave the way for",
        "es": "allanar el camino para",
        "pron": "peiv de uei for",
        "ex": "Pave the way for greener streets."
      }
    ],
    "phrases": [
      {
        "en": "Albeit + adj/phrase",
        "es": "Si bien / Aunque...",
        "use": "Concesión elegante"
      },
      {
        "en": "In light of these concerns...",
        "es": "A la luz de estas preocupaciones...",
        "use": "Transición"
      },
      {
        "en": "Nevertheless, it stands to reason...",
        "es": "No obstante, es lógico que...",
        "use": "Argumento"
      },
      {
        "en": "By contrast, those living in...",
        "es": "En cambio, quienes viven en...",
        "use": "Sustitución"
      },
      {
        "en": "Comes down to pairing...",
        "es": "Se reduce a combinar...",
        "use": "Síntesis"
      }
    ],
    "starters": [
      "It is a pertinent objection; nevertheless, treating the blueprint flexibly avoids a one-size-fits-all trap.",
      "In light of rising rents, leafy neighbourhoods must be paired with affordable housing protections.",
      "Provided that regional rail remains fast, commuters needn't rely exclusively on private cars."
    ]
  },
  {
    "id": "conv_c1_03",
    "cefr": "C1",
    "category": "Trabajo",
    "icon": "🤝",
    "title": "Negociación ejecutiva: recortar formación o no",
    "subtitle": "Registro formal, diplomacia, nominalización y costes a largo plazo",
    "aiName": "Richard (CFO)",
    "aiAvatar": "💼",
    "aiRole": "cost-conscious CFO proposing training cuts",
    "scenario": "El director financiero quiere reducir un 50 % la formación de plantilla para cuadrar el trimestre.",
    "goal": "Rebate la propuesta con elegancia ejecutiva y propón una alternativa rentable.",
    "openerEn": "Let's be pragmatic: halving our staff-training budget next quarter would immediately shore up our profit margin. Why shouldn't we push that through?",
    "openerEs": "Seamos pragmáticos: reducir a la mitad la formación el próximo trimestre reforzaría el margen al instante. ¿Por qué no aprobarlo?",
    "vocab": [
      {
        "en": "cost-effective",
        "es": "rentable en costes",
        "pron": "kost i-fék-tiv",
        "ex": "Hybrid workshops are cost-effective."
      },
      {
        "en": "in the long run",
        "es": "a largo plazo",
        "pron": "in de long ran",
        "ex": "It proves costly in the long run."
      },
      {
        "en": "discrepancy",
        "es": "discrepancia",
        "pron": "dis-kré-pan-si",
        "ex": "A discrepancy in retention rates."
      },
      {
        "en": "streamline",
        "es": "agilizar / optimizar",
        "pron": "strím-lain",
        "ex": "Streamline travel expenses instead."
      },
      {
        "en": "substantiate",
        "es": "respaldar con datos",
        "pron": "sab-stán-shi-eit",
        "ex": "Substantiate claims with figures."
      },
      {
        "en": "tentative",
        "es": "provisional",
        "pron": "tén-ta-tiv",
        "ex": "A tentative phased proposal."
      }
    ],
    "phrases": [
      {
        "en": "I appreciate the urgency; however...",
        "es": "Agradezco la urgencia; sin embargo...",
        "use": "Validar y rebatir"
      },
      {
        "en": "May well prove counterproductive.",
        "es": "Bien podría resultar contraproducente.",
        "use": "Advertencia C1"
      },
      {
        "en": "Had we cut this earlier...",
        "es": "De haber recortado esto antes...",
        "use": "Inversión condicional"
      },
      {
        "en": "A sizeable proportion of...",
        "es": "Una proporción considerable de...",
        "use": "Cuantificación prudente"
      },
      {
        "en": "Circulate a tentative plan in due course.",
        "es": "Enviar un plan provisional oportunamente.",
        "use": "Cierre"
      }
    ],
    "starters": [
      "I appreciate the need to control costs, Richard, yet halving training may well prove counterproductive in the long run.",
      "Survey data would appear to suggest a sizeable proportion of junior staff stay thanks to mentoring.",
      "Arguably, streamlining travel expenses and moving half the modules online is far more cost-effective."
    ]
  },
  {
    "id": "conv_c1_04",
    "cefr": "C1",
    "category": "Cultura y Cine",
    "icon": "🏛️",
    "title": "¿Deben los museos devolver patrimonio histórico?",
    "subtitle": "Restitución cultural, réplicas 3D y préstamos compartidos",
    "aiName": "Prof. Grant",
    "aiAvatar": "🏺",
    "aiRole": "museum curator debating artefact restitution",
    "scenario": "Un debate cultural sobre si los grandes museos europeos deben devolver piezas coloniales.",
    "goal": "Explora ambas perspectivas y defiende una solución equilibrada.",
    "openerEn": "Many curators fear that returning colonial-era artefacts would empty European 'universal museums'. On the other hand, restitution advocates insist provenance must come first. What's your take?",
    "openerEs": "Muchos conservadores temen que devolver piezas coloniales vacíe los museos universales. Otros insisten en la procedencia. ¿Qué opinas?",
    "vocab": [
      {
        "en": "provenance",
        "es": "procedencia documentada",
        "pron": "pró-ve-nans",
        "ex": "Transparently disclose provenance."
      },
      {
        "en": "restitution",
        "es": "restitución / devolución",
        "pron": "res-ti-tiú-shon",
        "ex": "Debates over cultural restitution."
      },
      {
        "en": "unanimous",
        "es": "unánime",
        "pron": "iu-ná-ni-mas",
        "ex": "Agreement is rarely unanimous."
      },
      {
        "en": "deadlock",
        "es": "punto muerto",
        "pron": "déd-lok",
        "ex": "Shared loans break the deadlock."
      },
      {
        "en": "overlook",
        "es": "pasar por alto",
        "pron": "ou-ver-lúk",
        "ex": "Don't overlook local access."
      },
      {
        "en": "bring about",
        "es": "provocar un cambio",
        "pron": "bring a-báut",
        "ex": "It could bring about deeper trust."
      }
    ],
    "phrases": [
      {
        "en": "Were it not for...",
        "es": "Si no fuera por...",
        "use": "Inversión 2º cond."
      },
      {
        "en": "Moving beyond an all-or-nothing...",
        "es": "Superando el todo o nada...",
        "use": "Síntesis"
      },
      {
        "en": "That said...",
        "es": "Dicho esto...",
        "use": "Contraste suave"
      },
      {
        "en": "It is recommended that... be...",
        "es": "Se recomienda que... sea...",
        "use": "Subjuntivo"
      },
      {
        "en": "Come down to respect.",
        "es": "Se reduce al respeto.",
        "use": "Phrasal verb C1"
      }
    ],
    "starters": [
      "Moving beyond an all-or-nothing deadlock, long-term collaborative loans offer a constructive middle ground.",
      "Provided that provenance is transparently disclosed, digital 3D replicas can complement physical restitution.",
      "What this debate ultimately comes down to is mutual respect and open scholarship."
    ]
  },
  {
    "id": "conv_c1_05",
    "cefr": "C1",
    "category": "Ciencia",
    "icon": "🔬",
    "title": "Avances lentos frente al mito del 'eureka'",
    "subtitle": "Percepción de progreso, clima y cultura mediática",
    "aiName": "Dr. Vega (Historian)",
    "aiAvatar": "🔭",
    "aiRole": "historian of science",
    "scenario": "Conversáis sobre por qué los avances graduales (como el abaratamiento solar) rara vez abren los telediarios.",
    "goal": "Conecta historia de la ciencia, psicología y medios con vocabulario preciso.",
    "openerEn": "Why do you think people feel the world is getting worse in almost every headline, even when data shows remarkable incremental progress in areas like solar energy and literacy?",
    "openerEs": "¿Por qué crees que la gente siente que todo va peor en los titulares, pese a mejoras graduales notables en energía solar o alfabetización?",
    "vocab": [
      {
        "en": "incremental",
        "es": "gradual / progresivo",
        "pron": "in-kre-mén-tal",
        "ex": "Thousands of incremental refinements."
      },
      {
        "en": "complacency",
        "es": "complacencia",
        "pron": "kom-pléi-sen-si",
        "ex": "Avoid slipping into complacency."
      },
      {
        "en": "thrive on",
        "es": "nutrirse de",
        "pron": "zraiv on",
        "ex": "Newsrooms thrive on dramatic shocks."
      },
      {
        "en": "in hindsight",
        "es": "en retrospectiva",
        "pron": "in jáind-sait",
        "ex": "Clearer in hindsight."
      },
      {
        "en": "turning point",
        "es": "punto de inflexión",
        "pron": "tér-ning point",
        "ex": "A gradual turning point."
      },
      {
        "en": "live up to",
        "es": "estar a la altura de",
        "pron": "liv ap tu",
        "ex": "Hype rarely lives up to reality."
      }
    ],
    "phrases": [
      {
        "en": "We are bound to notice...",
        "es": "Es inevitable que notemos...",
        "use": "Certeza lógica"
      },
      {
        "en": "Seldom do headlines capture...",
        "es": "Rara vez los titulares captan...",
        "use": "Inversión suave"
      },
      {
        "en": "Not to be confused with...",
        "es": "Sin confundirlo con...",
        "use": "Precisión"
      },
      {
        "en": "Thereby distorting...",
        "es": "Distorsionando de ese modo...",
        "use": "Cohesión"
      },
      {
        "en": "Over the foreseeable future...",
        "es": "En el futuro previsible...",
        "use": "Proyección"
      }
    ],
    "starters": [
      "Newsrooms naturally thrive on sudden shocks, whereas quiet incremental progress rarely makes headlines.",
      "Recognising long-term gains shouldn't lead to complacency about urgent climate targets.",
      "In hindsight, steady cumulative effort almost always outweighs dramatic promises."
    ]
  },
  {
    "id": "conv_c1_06",
    "cefr": "C1",
    "category": "Sociedad y Ética",
    "icon": "🎭",
    "title": "Diplomacia cultural y el 'understatement' británico",
    "subtitle": "Diferencias comunicativas entre España, Reino Unido y EE. UU.",
    "aiName": "Arthur (Diplomat)",
    "aiAvatar": "🫖",
    "aiRole": "witty British communication trainer",
    "scenario": "Analizáis con humor cómo evitar choques culturales entre estilos directos y cortesía indirecta.",
    "goal": "Interpreta y practica expresiones sutiles, ironía educada y cambios de registro.",
    "openerEn": "So tell me candidly: when a British colleague says your ambitious proposal is 'rather brave, albeit interesting', what do you hear?",
    "openerEs": "Dime con franqueza: cuando un colega británico te dice que tu propuesta es 'más bien valiente, si bien interesante', ¿qué entiendes?",
    "vocab": [
      {
        "en": "understatement",
        "es": "atenuación / quitar hierro",
        "pron": "án-der-steit-ment",
        "ex": "Mastery of understatement."
      },
      {
        "en": "at face value",
        "es": "al pie de la letra",
        "pron": "at feis vá-liu",
        "ex": "Don't take it at face value."
      },
      {
        "en": "save face",
        "es": "no quedar mal / salvar apariencias",
        "pron": "seiv feis",
        "ex": "Politeness lets everyone save face."
      },
      {
        "en": "baffle",
        "es": "desconcertar",
        "pron": "bá-fol",
        "ex": "Indirect cues baffle newcomers."
      },
      {
        "en": "register",
        "es": "registro lingüístico",
        "pron": "ré-yis-ter",
        "ex": "Adjust register to the audience."
      },
      {
        "en": "iron out",
        "es": "limar asperezas/detalles",
        "pron": "ái-orn aut",
        "ex": "Iron out cultural misunderstandings."
      }
    ],
    "phrases": [
      {
        "en": "With the greatest respect...",
        "es": "Con todo respeto (ojo: desacuerdo)",
        "use": "Código británico"
      },
      {
        "en": "Between the lines...",
        "es": "Entre líneas...",
        "use": "Implicaturas"
      },
      {
        "en": "Come across as...",
        "es": "Dar la impresión de...",
        "use": "Percepción"
      },
      {
        "en": "Not bad at all!",
        "es": "¡Está fenomenal! (en UK)",
        "use": "Elogio discreto"
      },
      {
        "en": "No need to take offence.",
        "es": "No hay que ofenderse.",
        "use": "Humor"
      }
    ],
    "starters": [
      "I've learned not to take British compliments or politeness at face value!",
      "At first, indirect feedback baffled me slightly, yet I now appreciate how it helps everyone save face.",
      "Spanish speakers often come across as blunter purely out of warmth and efficiency."
    ]
  },
  {
    "id": "conv_c2_01",
    "cefr": "C2",
    "category": "Historia y Filosofía",
    "icon": "📜",
    "title": "Preservar el pasado frente a romper con él",
    "subtitle": "Síntesis filosófica, antítesis, inversión enfática y litotes",
    "aiName": "Prof. Sterling",
    "aiAvatar": "👑",
    "aiRole": "incisive Oxford philosophy professor",
    "scenario": "Un seminario de maestría donde analizáis si el verdadero progreso exige conservar la tradición o derribarla.",
    "goal": "Desmonta falsas dicotomías con precisión léxica, paralelismo o inversión.",
    "openerEn": "Every watershed era revives the same stark dichotomy: break cleanly with inherited tradition, or safeguard the past as an anchor. Framed as an either-or choice, does either camp truly convince you?",
    "openerEs": "Cada época decisiva revive la misma dicotomía: romper con la tradición o proteger el pasado. ¿Te convence alguno de los extremos?",
    "vocab": [
      {
        "en": "watershed",
        "es": "hito / momento decisivo",
        "pron": "uó-ter-shed",
        "ex": "A watershed moment in history."
      },
      {
        "en": "tantamount to",
        "es": "equivalente a (negativo)",
        "pron": "tán-ta-maunt tu",
        "ex": "Tantamount to losing our compass."
      },
      {
        "en": "enduring",
        "es": "perdurable",
        "pron": "in-diú-ring",
        "ex": "Enduring civic institutions."
      },
      {
        "en": "ephemeral",
        "es": "efímero",
        "pron": "i-fé-me-ral",
        "ex": "Ephemeral trends vanish fast."
      },
      {
        "en": "cogent",
        "es": "sólidamente razonado",
        "pron": "kóu-yent",
        "ex": "A remarkably cogent thesis."
      },
      {
        "en": "by no means",
        "es": "ni mucho menos",
        "pron": "bai nou minz",
        "ex": "By no means mutually exclusive."
      }
    ],
    "phrases": [
      {
        "en": "Be that as it may...",
        "es": "Sea como fuere...",
        "use": "Subjuntivo culto"
      },
      {
        "en": "Seldom does lasting change...",
        "es": "Rara vez un cambio duradero...",
        "use": "Inversión"
      },
      {
        "en": "What distinguishes X from Y is...",
        "es": "Lo que distingue a X de Y es...",
        "use": "Wh-cleft"
      },
      {
        "en": "Far from being..., it...",
        "es": "Lejos de ser..., ...",
        "use": "Reencuadre"
      },
      {
        "en": "Not merely..., but...",
        "es": "No meramente..., sino...",
        "use": "Antítesis"
      }
    ],
    "starters": [
      "Framed as a stark dichotomy, neither extreme holds up; preservation and progress are by no means adversaries.",
      "Discarding centuries of trial and error outright would be tantamount to sailing without a compass.",
      "What sets enduring innovation apart from ephemeral disruption is its candid dialogue with the past."
    ]
  },
  {
    "id": "conv_c2_02",
    "cefr": "C2",
    "category": "Ciencia",
    "icon": "🔭",
    "title": "Serendipia y el peligro de la hiper-eficiencia",
    "subtitle": "El azar preparado, la holgura creativa y el valor del ocio reflexivo",
    "aiName": "Dr. Morales",
    "aiAvatar": "🕯️",
    "aiRole": "theoretical physicist reflecting on creativity",
    "scenario": "Comentáis si la obsesión por optimizar cada minuto en ciencia y empresa asfixia los hallazgos inesperados.",
    "goal": "Emplea cláusulas participiales, metáforas precisas y matices irónicos.",
    "openerEn": "Pasteur famously remarked that chance favours only the prepared mind. Yet facing back-to-back targets, have modern institutions inadvertently squeezed out the slack that serendipity demands?",
    "openerEs": "Pasteur dijo que el azar solo favorece a la mente preparada. ¿Han eliminado las instituciones modernas el margen que exige la serendipia?",
    "vocab": [
      {
        "en": "serendipity",
        "es": "serendipia",
        "pron": "se-ren-dí-pi-ti",
        "ex": "Serendipity requires open minds."
      },
      {
        "en": "slack",
        "es": "holgura / margen libre",
        "pron": "slak",
        "ex": "Leave modest slack for curiosity."
      },
      {
        "en": "painstaking",
        "es": "minucioso / laborioso",
        "pron": "péinz-tei-king",
        "ex": "Years of painstaking observation."
      },
      {
        "en": "double-edged sword",
        "es": "arma de doble filo",
        "pron": "dá-bol echd sord",
        "ex": "Efficiency is a double-edged sword."
      },
      {
        "en": "unravel",
        "es": "desentrañar / desmoronar",
        "pron": "an-rá-vol",
        "ex": "Unravel a puzzling anomaly."
      },
      {
        "en": "outweigh",
        "es": "superar en importancia",
        "pron": "aut-uéi",
        "ex": "Curiosity outweighs short-term speed."
      }
    ],
    "phrases": [
      {
        "en": "Stripped of its...",
        "es": "Despojado de su...",
        "use": "Participial pasiva"
      },
      {
        "en": "Bearing in mind that...",
        "es": "Teniendo en cuenta que...",
        "use": "Matiz"
      },
      {
        "en": "Part and parcel of...",
        "es": "Parte inherente de...",
        "use": "Binomio"
      },
      {
        "en": "Suffice it to say...",
        "es": "Baste decir que...",
        "use": "Síntesis"
      },
      {
        "en": "Not until ... did...",
        "es": "No fue hasta ... cuando...",
        "use": "Inversión"
      }
    ],
    "starters": [
      "Efficiency is undeniably a double-edged sword: squeezed too tightly, calendars leave zero room for anomalies.",
      "Bearing in mind how many breakthroughs started as accidents, modest slack is a pragmatic investment.",
      "Not until someone pauses to question an odd result does serendipity actually bear fruit."
    ]
  },
  {
    "id": "conv_c2_03",
    "cefr": "C2",
    "category": "Cultura y Cine",
    "icon": "✒️",
    "title": "El arte de traducir el humor, la ironía y la poesía",
    "subtitle": "Polisemia, 'traduttore traditore', connotación y variedad dialectal",
    "aiName": "Daniel (Translator)",
    "aiAvatar": "📖",
    "aiRole": "award-winning literary translator",
    "scenario": "Una tertulia editorial sobre hasta qué punto una obra sobrevive intacta al cruzar de idioma.",
    "goal": "Analiza connotaciones finas, ritmo y modismos comparando español e inglés.",
    "openerEn": "Critics love repeating 'traduttore, traditore'—translator, traitor. Yet I take issue with that cynicism. When translating subtle irony or British understatement into Spanish, what gets lost—and what can be gained?",
    "openerEs": "Suele repetirse 'traduttore, traditore'. Yo discrepo. Al traducir ironía sutil o atenuación británica al español, ¿qué se pierde y qué se gana?",
    "vocab": [
      {
        "en": "nuance",
        "es": "matiz sutil",
        "pron": "niú-ans",
        "ex": "Preserving emotional nuance."
      },
      {
        "en": "take issue with",
        "es": "discrepar de",
        "pron": "teik í-shu uiz",
        "ex": "Take issue with literal translations."
      },
      {
        "en": "invaluable",
        "es": "inestimable (muy valioso)",
        "pron": "in-vá-liu-a-bol",
        "ex": "Human empathy is invaluable."
      },
      {
        "en": "convoluted",
        "es": "enrevesado",
        "pron": "kón-vo-lu-ted",
        "ex": "Avoid convoluted literal phrasing."
      },
      {
        "en": "misconstrue",
        "es": "malinterpretar",
        "pron": "mis-kon-strú",
        "ex": "Easy to misconstrue dry wit."
      },
      {
        "en": "cadence",
        "es": "cadencia / ritmo",
        "pron": "kéi-dens",
        "ex": "Matching the sentence's cadence."
      }
    ],
    "phrases": [
      {
        "en": "It is not ... that ..., but ...",
        "es": "No es ... lo que ..., sino ...",
        "use": "It-cleft antitética"
      },
      {
        "en": "In a nutshell...",
        "es": "En pocas palabras...",
        "use": "Síntesis"
      },
      {
        "en": "Take ... with a pinch of salt.",
        "es": "Tomar ... con pinzas.",
        "use": "Modismo"
      },
      {
        "en": "By and large...",
        "es": "Por lo general...",
        "use": "Binomio"
      },
      {
        "en": "Candidly speaking...",
        "es": "Hablando con franqueza...",
        "use": "Registro culto"
      }
    ],
    "starters": [
      "Candidly, it is not literal accuracy that keeps a translation alive, but capturing its cadence and irony.",
      "Take rigid word-for-word equivalents with a pinch of salt—subtext often requires creative hospitality.",
      "By and large, good translation enriches the target language rather than betraying the original."
    ]
  },
  {
    "id": "conv_c2_04",
    "cefr": "C2",
    "category": "Sociedad y Ética",
    "icon": "🗞️",
    "title": "Prensa en crisis, titulares y desinformación",
    "subtitle": "Headlinese, escrutinio democrático y modelos de financiación",
    "aiName": "Claire (Editor)",
    "aiAvatar": "📰",
    "aiRole": "chief editor of an investigative daily",
    "scenario": "Un coloquio sobre cómo financiar periodismo riguroso cuando el público espera noticias gratuitas.",
    "goal": "Usa paralelismo retórico, vocabulario periodístico y juicio equilibrado.",
    "openerEn": "Regional newsrooms are axing staff amid dwindling print sales, yet citizens still expect fearless investigative reporting for free. Is high-quality journalism commercially viable without public or reader support?",
    "openerEs": "Las redacciones regionales recortan personal, pero se espera periodismo de investigación gratis. ¿Es viable sin apoyo público o de suscriptores?",
    "vocab": [
      {
        "en": "curb",
        "es": "frenar / contener",
        "pron": "kerb",
        "ex": "Curb algorithmic outrage."
      },
      {
        "en": "axe",
        "es": "recortar drásticamente",
        "pron": "aks",
        "ex": "Newsrooms axe local desks."
      },
      {
        "en": "silver bullet",
        "es": "solución mágica",
        "pron": "síl-ver bú-let",
        "ex": "No silver bullet exists."
      },
      {
        "en": "unravel",
        "es": "desmoronarse",
        "pron": "an-rá-vol",
        "ex": "Trust unravels quickly."
      },
      {
        "en": "indispensable",
        "es": "indispensable",
        "pron": "in-dis-pén-sa-bol",
        "ex": "Independent scrutiny is indispensable."
      },
      {
        "en": "ubiquitous",
        "es": "omnipresente",
        "pron": "iu-bí-kui-tas",
        "ex": "Viral feeds are virtually ubiquitous."
      }
    ],
    "phrases": [
      {
        "en": "Under no circumstances should...",
        "es": "Bajo ninguna circunstancia debe...",
        "use": "Inversión"
      },
      {
        "en": "There is no silver bullet for...",
        "es": "No hay panacea para...",
        "use": "Metáfora"
      },
      {
        "en": "Only by ... can societies...",
        "es": "Solo mediante ... pueden las sociedades...",
        "use": "Inversión diferida"
      },
      {
        "en": "To break the deadlock...",
        "es": "Para desbloquear el punto muerto...",
        "use": "Idioma prensa"
      },
      {
        "en": "All things considered...",
        "es": "Considerándolo todo...",
        "use": "Balance"
      }
    ],
    "starters": [
      "Under no circumstances should democratic accountability depend solely on viral advertising clicks.",
      "There is no silver bullet, yet combining reader subscriptions with transparent public funding offers a viable path.",
      "Only by investing in patient verification can newsrooms curb cynicism and rebuild trust."
    ]
  },
  {
    "id": "conv_c2_05",
    "cefr": "C2",
    "category": "Economía",
    "icon": "🏙️",
    "title": "El mito de la productividad y la arquitectura de la oficina",
    "subtitle": "Oficinas abiertas, derecho a la desconexión y calidad frente a rapidez",
    "aiName": "Dr. Chen (Work)",
    "aiAvatar": "🏗️",
    "aiRole": "organisational researcher citing Harvard studies",
    "scenario": "Un debate de alto nivel sobre si las oficinas abiertas y la disponibilidad constante dañan el trabajo intelectual.",
    "goal": "Argumenta con ironía contenida, 'it's high time + Past' y contraste riguroso.",
    "openerEn": "Open-plan offices were championed as collaboration engines, yet empirical studies found staff simply put on headphones and sent 70% more emails to neighbours three metres away. What does that say about corporate fashion?",
    "openerEs": "Las oficinas abiertas se vendieron como motores de colaboración, pero la gente se puso auriculares y mandó un 70 % más de correos. ¿Qué dice esto de las modas corporativas?",
    "vocab": [
      {
        "en": "overstretched",
        "es": "sobrecargado / al límite",
        "pron": "ou-ver-strécht",
        "ex": "Attention is permanently overstretched."
      },
      {
        "en": "draw the line at",
        "es": "poner el límite en",
        "pron": "dro de lain at",
        "ex": "Draw the line at midnight pings."
      },
      {
        "en": "restraint",
        "es": "mesura / contención",
        "pron": "ri-stréint",
        "ex": "Design with acoustic restraint."
      },
      {
        "en": "supersede",
        "es": "sustituir formalmente",
        "pron": "su-per-síd",
        "ex": "Fads rarely supersede human needs."
      },
      {
        "en": "frugal",
        "es": "austero / eficiente (+)",
        "pron": "frú-gol",
        "ex": "Frugal meetings save hours."
      },
      {
        "en": "complement",
        "es": "complementar",
        "pron": "kóm-pli-ment",
        "ex": "Quiet rooms complement open studios."
      }
    ],
    "phrases": [
      {
        "en": "It's high time employers stopped...",
        "es": "Ya va siendo hora de que dejen de...",
        "use": "Unreal time"
      },
      {
        "en": "I'd sooner work ... than ...",
        "es": "Preferiría trabajar ... antes que ...",
        "use": "Preferencia"
      },
      {
        "en": "Exhausted though staff are...",
        "es": "Por agotado que esté el personal...",
        "use": "Fronting"
      },
      {
        "en": "The crux of the matter is...",
        "es": "El quid de la cuestión es...",
        "use": "Enfoque"
      },
      {
        "en": "Hit a snag.",
        "es": "Toparse con un escollo.",
        "use": "Modismo"
      }
    ],
    "starters": [
      "It's high time workplace designers recognised that solitude and collaboration complement each other.",
      "The crux of the matter is mistaking visible busyness for genuine creative output.",
      "I'd sooner have a modest quiet booth than a glamorous hall where nobody can think."
    ]
  },
  {
    "id": "conv_c2_06",
    "cefr": "C2",
    "category": "Historia y Filosofía",
    "icon": "🌐",
    "title": "El inglés global y la muerte de las lenguas pequeñas",
    "subtitle": "Multilingüismo, 'Englishes', identidad y diversidad cognitiva",
    "aiName": "Dr. Walsh",
    "aiAvatar": "🗣️",
    "aiRole": "sociolinguist passionate about multilingual heritage",
    "scenario": "Cerráis un congreso debatiendo cómo disfrutar de un idioma global sin empobrecer la diversidad lingüística.",
    "goal": "Construye una respuesta elocuente con antítesis, paralelismo y precisión semántica.",
    "openerEn": "Non-native speakers of English now outnumber native speakers three to one—an undeniable bridge for science and diplomacy. Yet does a dominant lingua franca inevitably homogenise thought and accelerate the loss of smaller tongues?",
    "openerEs": "Los no nativos de inglés superan 3 a 1 a los nativos. ¿Homogeneiza inevitablemente una lengua franca el pensamiento y acelera la pérdida de lenguas pequeñas?",
    "vocab": [
      {
        "en": "outnumber",
        "es": "superar en número",
        "pron": "aut-nám-ber",
        "ex": "Non-native speakers outnumber natives."
      },
      {
        "en": "paradigm shift",
        "es": "cambio de paradigma",
        "pron": "pá-ra-daim shift",
        "ex": "A historic paradigm shift."
      },
      {
        "en": "bear the brunt",
        "es": "llevarse la peor parte",
        "pron": "ber de brant",
        "ex": "Minority dialects bear the brunt."
      },
      {
        "en": "impede",
        "es": "obstaculizar",
        "pron": "im-píd",
        "ex": "Rarely does an accent impede clarity."
      },
      {
        "en": "eloquent",
        "es": "elocuente",
        "pron": "é-lo-kuent",
        "ex": "Eloquent across two cultures."
      },
      {
        "en": "stewardship",
        "es": "custodia responsable",
        "pron": "stiú-ard-ship",
        "ex": "Active stewardship of regional tongues."
      }
    ],
    "phrases": [
      {
        "en": "By no means a zero-sum game.",
        "es": "En absoluto un juego de suma cero.",
        "use": "Litotes"
      },
      {
        "en": "Neither ... nor ...",
        "es": "Ni ... ni ...",
        "use": "Paralelismo"
      },
      {
        "en": "Come what may...",
        "es": "Pase lo que pase...",
        "use": "Subjuntivo fijo"
      },
      {
        "en": "Judging by...",
        "es": "A juzgar por...",
        "use": "Participial"
      },
      {
        "en": "Command respect.",
        "es": "Infundir respeto.",
        "use": "Colocación C2"
      }
    ],
    "starters": [
      "Multilingualism is by no means a zero-sum game; a shared bridge and local roots enrich one another.",
      "What commands respect in global English is clarity and nuance—not erasing one's own accent.",
      "Letting regional languages vanish would be tantamount to losing irreplaceable maps of human memory."
    ]
  }
];
