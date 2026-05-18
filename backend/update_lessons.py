"""
Actualiza SOLO las lecciones 5-11 con contenido completo.
Las lecciones 1-4 ya fueron editadas manualmente y no se tocan.
Ejecutar desde la carpeta backend: python update_lessons.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, Base, engine
from models.lesson import Lesson

Base.metadata.create_all(bind=engine)

UPDATES = {

"escalas-mayores": {
  "content": [
    {"t":"h1","c":"¿Qué es una escala?"},
    {"t":"p","c":"Una escala es una secuencia ordenada de notas que sube y baja siguiendo un patrón de distancias fijas. Es como una escalera musical: cada peldaño es una nota y la distancia entre peldaños sigue siempre el mismo patrón. Todas las melodías, solos e improvisaciones están construidas sobre escalas."},
    {"t":"h2","c":"Tono y semitono"},
    {"t":"parts","items":[
      {"n":"Semitono (S)","d":"La distancia más pequeña entre dos notas. En el saxofón, generalmente implica mover un solo dedo. Ejemplos: de Mi a Fa, de Si a Do."},
      {"n":"Tono (T)","d":"Equivale a dos semitonos. Es una distancia más amplia. Ejemplos: de Do a Re, de Sol a La."}
    ]},
    {"t":"tip","c":"Hay solo dos semitonos naturales entre las notas sin alteraciones: de Mi a Fa y de Si a Do. Todas las demás notas consecutivas están separadas por un tono."},
    {"t":"h2","c":"La fórmula de la escala mayor"},
    {"t":"p","c":"Toda escala mayor del mundo sigue exactamente el mismo patrón de distancias: T – T – S – T – T – T – S. Tono, tono, semitono, tono, tono, tono, semitono. Siete intervalos que conectan ocho notas. Si aplicas esta fórmula desde cualquier nota, obtienes la escala mayor de esa nota."},
    {"t":"h2","c":"Do mayor: la escala sin alteraciones"},
    {"t":"p","c":"Do mayor es la escala más importante para empezar porque no tiene ninguna alteración — ni sostenidos ni bemoles. Solo usa las notas naturales."},
    {"t":"steps","items":[
      "Do → (tono) → Re",
      "Re → (tono) → Mi",
      "Mi → (semitono) → Fa",
      "Fa → (tono) → Sol",
      "Sol → (tono) → La",
      "La → (tono) → Si",
      "Si → (semitono) → Do"
    ]},
    {"t":"image","src":"scale_c_major","caption":"Escala de Do mayor: Do – Re – Mi – Fa – Sol – La – Si – Do"},
    {"t":"h2","c":"Los grados de la escala"},
    {"t":"parts","items":[
      {"n":"Grado I (Tónica)","d":"La nota que da nombre a la escala. En Do mayor: Do. Es la nota de 'casa', donde todo se siente resuelto."},
      {"n":"Grado III (Mediante)","d":"Define si la escala suena mayor o menor. En Do mayor: Mi."},
      {"n":"Grado V (Dominante)","d":"La nota con más tensión que quiere resolver hacia la tónica. En Do mayor: Sol."},
      {"n":"Grado VII (Sensible)","d":"Está a un semitono de la tónica. Crea una fuerte atracción hacia ella. En Do mayor: Si."}
    ]},
    {"t":"tip","c":"No necesitas memorizar todos los grados ahora. Lo importante es entender que I (tónica), III (mediante) y V (dominante) son los tres pilares de cualquier escala mayor."},
    {"t":"h2","c":"Cómo practicar la escala de Do mayor"},
    {"t":"p","c":"La escala se practica siempre ascendente y descendente, como un camino de ida y vuelta. Empieza lento — muy lento. La velocidad vendrá sola con la repetición."},
    {"t":"tip","c":"La escala de Do mayor en el saxofón alto suena como Mi♭ mayor en tono de concierto, porque es un instrumento transpositor en Mi♭. Esto no afecta cómo la tocas ni cómo la lees."}
  ],
  "practice": [
    {"type":"theory","title":"Paso 1: Toca la escala de Do mayor","subtitle":"Ascendente y descendente","text":"Toca la escala completa subiendo y bajando: Do – Re – Mi – Fa – Sol – La – Si – Do – Si – La – Sol – Fa – Mi – Re – Do. Una nota por tiempo. Hazlo lento, sin metrónomo, concentrándote en que cada nota suene limpia. Repite 3 veces."},
    {"type":"theory","title":"Paso 2: Identifica tonos y semitonos","subtitle":"Escucha las distancias","text":"Toca solo las parejas de semitono: Mi → Fa y Si → Do. Escucha lo cerca que suenan. Ahora toca una pareja de tono: Do → Re o Sol → La. Compara la distancia sonora. Alterna entre parejas de tono y semitono hasta que tu oído distinga la diferencia."},
    {"type":"quiz_abc","title":"Paso 3: La fórmula mayor","subtitle":"¿La recuerdas?","question":"¿Cuál es la fórmula de la escala mayor?","options":["S–T–T–S–T–T–S","T–S–T–T–S–T–S","T–T–S–T–T–T–S","T–T–T–S–T–T–S"],"correct":2}
  ],
  "tips": [
    "Practica la escala siempre de ida y vuelta. Muchos principiantes solo la suben y descuidan el camino de regreso.",
    "No tengas prisa por aumentar la velocidad. Un músico que toca lento y limpio está más avanzado que uno que toca rápido y sucio.",
    "Usa el metrónomo desde el principio, aunque sea a 50 o 60 BPM. Tocar con ritmo constante es un hábito que se forma ahora o no se forma nunca.",
    "La fórmula T–T–S–T–T–T–S es tu herramienta más poderosa. Con ella puedes construir cualquier escala mayor desde cualquier nota.",
    "Si una nota no sale limpia, no la pases por alto. Detente, repítela sola varias veces, y luego vuelve a integrarla en la escala."
  ]
},

"entrenamiento-ritmico": {
  "content": [
    {"t":"h1","c":"El ritmo: la estructura del tiempo"},
    {"t":"p","c":"Puedes tocar las notas correctas, pero si no las tocas en el momento correcto, la música no funciona. El ritmo es la organización del sonido en el tiempo. Un músico con buen ritmo y notas simples suena mejor que uno con muchas notas y mal ritmo."},
    {"t":"h2","c":"Los valores rítmicos"},
    {"t":"parts","items":[
      {"n":"Redonda","d":"4 tiempos. Ocupa un compás completo. Óvalo vacío sin plica (palito)."},
      {"n":"Blanca","d":"2 tiempos. Medio compás. Óvalo vacío con plica."},
      {"n":"Negra","d":"1 tiempo. La unidad base en 4/4. Óvalo relleno con plica."},
      {"n":"Corchea","d":"½ tiempo. Dos corcheas caben en un tiempo. Óvalo relleno con plica y un corchete."},
      {"n":"Semicorchea","d":"¼ de tiempo. Cuatro caben en un tiempo. Óvalo relleno con plica y dos corchetes."}
    ]},
    {"t":"image","src":"rhythm_tree","caption":"Árbol rítmico: 1 redonda = 2 blancas = 4 negras = 8 corcheas = 16 semicorcheas"},
    {"t":"tip","c":"La relación es siempre de 2 a 1. Cada figura vale el doble de la siguiente y la mitad de la anterior."},
    {"t":"h2","c":"Los silencios"},
    {"t":"p","c":"Cada figura tiene su silencio equivalente. Un silencio indica que no tocas durante esa duración, pero el tiempo sigue corriendo. Los silencios son tan importantes como las notas."},
    {"t":"parts","items":[
      {"n":"Silencio de redonda","d":"4 tiempos sin tocar. Rectángulo colgando de la cuarta línea."},
      {"n":"Silencio de blanca","d":"2 tiempos. Rectángulo apoyado sobre la tercera línea."},
      {"n":"Silencio de negra","d":"1 tiempo. Tiene forma de zigzag vertical."},
      {"n":"Silencio de corchea","d":"½ tiempo. Parece un '7' pequeño."}
    ]},
    {"t":"tip","c":"El error más común es ignorar los silencios o acortarlos. Cuando veas un silencio, córtale el aire limpiamente con la lengua y cuenta su duración como si fuera una nota."},
    {"t":"h2","c":"El punto y la ligadura"},
    {"t":"parts","items":[
      {"n":"Puntillo","d":"Un punto al lado de la nota le agrega la mitad de su valor. Negra con puntillo = 1.5 tiempos. Blanca con puntillo = 3 tiempos."},
      {"n":"Ligadura de prolongación","d":"Línea curva que une dos notas de la misma altura. Se toca como una sola nota con la duración de ambas sumadas."}
    ]},
    {"t":"h2","c":"Cómo contar el ritmo"},
    {"t":"p","c":"Para contar correctamente en 4/4, divide cada tiempo en dos partes usando la palabra 'y': '1 y 2 y 3 y 4 y'. Los números caen en los tiempos fuertes. Las 'y' caen entre los tiempos."},
    {"t":"steps","items":[
      "Negras: tocas en 1 – 2 – 3 – 4 (ignoras las 'y').",
      "Corcheas: tocas en 1 y 2 y 3 y 4 y (tocas en todo).",
      "Blancas: tocas en 1, sostienes en 2, tocas en 3, sostienes en 4.",
      "Redonda: tocas en 1, sostienes durante 2, 3 y 4."
    ]},
    {"t":"tip","c":"Siempre practica el ritmo con metrónomo. El metrónomo marca los tiempos fuertes (1–2–3–4). Tu trabajo es encajar las notas y silencios dentro de esos clics."},
    {"t":"h2","c":"El compás 4/4"},
    {"t":"p","c":"El compás más común es el 4/4. El 4 de arriba: cada compás tiene 4 tiempos. El 4 de abajo: la negra vale un tiempo. Se cuenta: 1 – 2 – 3 – 4 | 1 – 2 – 3 – 4. Es tan frecuente que también se representa con el símbolo C (common time)."},
    {"t":"image","src":"time_sig_44","caption":"Compás 4/4: 4 tiempos por compás, la negra vale 1 tiempo"},
    {"t":"h2","c":"Otros compases comunes"},
    {"t":"parts","items":[
      {"n":"3/4 (Vals)","d":"Tres tiempos por compás. Se cuenta: 1 – 2 – 3. Compás del vals y muchas baladas."},
      {"n":"2/4 (Marcha)","d":"Dos tiempos por compás. Se cuenta: 1 – 2. Usado en marchas."},
      {"n":"6/8 (Compuesto)","d":"Seis corcheas agrupadas en dos grupos de tres: 1-2-3 / 4-5-6."}
    ]},
    {"t":"h2","c":"Acentuación y tiempos fuertes"},
    {"t":"p","c":"En el compás 4/4, los tiempos 1 y 3 son fuertes — llevan más énfasis natural. Los tiempos 2 y 4 son débiles. En el jazz y blues, esto se invierte: el acento cae en los tiempos 2 y 4, lo que le da su carácter rítmico particular."}
  ],
  "practice": [
    {"type":"exercise","title":"Paso 1: Palmea los valores rítmicos","subtitle":"Sin instrumento","text":"Pon el metrónomo a 60 BPM. Cuenta en voz alta '1 y 2 y 3 y 4 y'. Primero palmea solo en los números (negras). Luego en todo (corcheas). Después solo en 1 y 3 (blancas). Repite cada variación 4 compases seguidos.","bpm":60},
    {"type":"exercise","title":"Paso 2: Toca los valores con una sola nota","subtitle":"Ritmo en el saxofón","text":"Elige Sol, La o Si. Con metrónomo a 60 BPM, toca esa nota como negras (una por tiempo), luego blancas (una cada 2 tiempos), luego redondas (una por compás), y luego corcheas (dos por tiempo). Aire constante, cortar limpiamente con la lengua.","bpm":60},
    {"type":"quiz_abc","title":"Paso 3: Quiz — Valores rítmicos","subtitle":"¿Cuánto dura?","question":"¿Cuántos tiempos vale una blanca con puntillo en un compás 4/4?","options":["2 tiempos","3 tiempos","4 tiempos","1.5 tiempos"],"correct":1}
  ],
  "tips": [
    "Practica siempre con el metrónomo, aunque sea a 50 BPM. Tocar con ritmo constante es un hábito que se forma ahora o no se forma nunca.",
    "Cuenta siempre en voz alta mientras tocas. Los músicos profesionales siguen contando mentalmente aunque lleven décadas tocando.",
    "No confundas velocidad con ritmo. Tocar lento pero constante es mejor que rápido pero desigual.",
    "Los silencios son parte de la música. Practicarlos con la misma precisión que las notas es señal de madurez musical.",
    "Tu oído se entrena mejor escuchando que tocando. Grábate y escúchate."
  ]
},

"los-tres-registros": {
  "content": [
    {"t":"h1","c":"Los tres registros del saxofón"},
    {"t":"p","c":"El saxofón alto tiene un rango de aproximadamente dos octavas y media, que se dividen en tres registros con características sonoras y técnicas distintas: grave, medio y agudo."},
    {"t":"image","src":"register_overview","caption":"Los tres registros del saxofón: grave, medio y agudo"},
    {"t":"h2","c":"Registro grave (Si♭3 – Sol4)"},
    {"t":"p","c":"El registro grave requiere un flujo de aire más lento y abundante, y una embocadura ligeramente más relajada. Las notas graves tienen un sonido rico y cálido pero son más difíciles de afinar."},
    {"t":"image","src":"register_low","caption":"Registro grave: notas desde Si♭3 hasta Sol4"},
    {"t":"h2","c":"Registro medio (Sol4 – Do5)"},
    {"t":"p","c":"El registro medio es donde aprendiste tus primeras notas. Es el más equilibrado — ni demasiado grave ni demasiado agudo — y donde el sonido es naturalmente más bello y fácil de controlar."},
    {"t":"h2","c":"Registro agudo y la llave de octava"},
    {"t":"p","c":"Para pasar al agudo se usa la llave de octava. Al presionarla con el pulgar izquierdo, el instrumento sube exactamente una octava: Sol4 → Sol5, La4 → La5, etc. Las digitaciones son idénticas — solo se añade la llave de octava."},
    {"t":"image","src":"octave_key","caption":"La llave de octava: pulgar izquierdo trasero"},
    {"t":"h2","c":"Registro agudo con palm keys (Do6+)"},
    {"t":"p","c":"A partir de Do6, se usan las 'palm keys' — llaves presionadas con la palma de la mano izquierda. Re6, Mi♭6, Mi6 requieren combinaciones de estas llaves."},
    {"t":"h2","c":"Ajustes por registro"},
    {"t":"parts","items":[
      {"n":"Grave","d":"Más volumen de aire, flujo lento y amplio. Embocadura relajada. Piensa en 'oh'."},
      {"n":"Medio","d":"Flujo equilibrado. Embocadura normal. La referencia base."},
      {"n":"Agudo","d":"Más soporte de aire, flujo rápido. Embocadura más firme. Piensa en 'ee'."}
    ]},
    {"t":"tip","c":"El cruce entre registros debe ser fluido. Se practica con notas largas pasando lentamente de un registro a otro."}
  ],
  "practice": [
    {"type":"exercise","title":"Paso 1: Comparar registros","subtitle":"Con afinador","text":"60 BPM, notas largas: Sol4 (4 tiempos) → Sol grave (4 tiempos) → Sol agudo con octava (4 tiempos). Nota la diferencia de timbre y resistencia. Repite 5 veces.","bpm":60},
    {"type":"exercise","title":"Paso 2: Transición fluida","subtitle":"Entre los tres registros","text":"50 BPM: Do grave (4t) → Sol medio (4t) → Do agudo (4t) → Sol medio → Do grave. La transición no debe sonar como un salto brusco. 8 repeticiones.","bpm":50},
    {"type":"quiz_abc","title":"Paso 3: Quiz — Registros","subtitle":"¿Entiendes los registros?","question":"¿Qué hace la llave de octava cuando la presionas?","options":["Cambia la nota a sostenido","Sube la nota exactamente una octava","Baja el volumen","Activa el vibrato"],"correct":1}
  ],
  "tips": [
    "Las notas graves necesitan más aire del que crees. Si no suenan, sopla con más caudal y relaja la embocadura.",
    "Al subir al agudo, no aprietes la embocadura. Piensa en 'ee' con la garganta mientras los labios quedan relajados.",
    "Practica los cruces de registro lentamente. Un cruce limpio a 50 BPM vale más que uno sucio a 100.",
    "Las palm keys requieren práctica específica. Toca Do6 – Re6 – Mi♭6 en notas largas.",
    "Grábate tocando una escala completa de grave a agudo. Escucha si el sonido cambia de carácter."
  ]
},

"afinacion-y-oido": {
  "content": [
    {"t":"h1","c":"Afinar el oído y el instrumento"},
    {"t":"p","c":"La afinación es la habilidad de producir cada nota exactamente en la frecuencia correcta. Es una habilidad que se desarrolla, no con la que se nace. Los músicos profesionales trabajan la afinación toda su carrera."},
    {"t":"image","src":"tuner_display","caption":"El afinador muestra la nota detectada y la desviación en cents"},
    {"t":"h2","c":"¿Qué son los cents?"},
    {"t":"p","c":"Un semitono tiene 100 cents. Estar a +10 cents significa que tu nota está 10 centésimos de semitono por encima. Los profesionales se mantienen dentro de ±5 cents."},
    {"t":"h2","c":"La referencia: La = 440 Hz"},
    {"t":"p","c":"El estándar internacional establece que La (A4) vibra a 440 Hz. Todos los afinadores usan esta referencia."},
    {"t":"h2","c":"Cómo ajustar la afinación"},
    {"t":"parts","items":[
      {"n":"Nota alta (+cents)","d":"Relaja embocadura, o empuja boquilla más adentro del cuello."},
      {"n":"Nota baja (-cents)","d":"Tensa embocadura, o jala boquilla hacia afuera del cuello."},
      {"n":"Afinación global","d":"Si todas están desviadas, ajusta posición de boquilla en el cuello."}
    ]},
    {"t":"h2","c":"Factores que afectan la afinación"},
    {"t":"parts","items":[
      {"n":"Temperatura","d":"Saxofón frío = suena más bajo. Calentar soplando 2-3 min antes de afinar."},
      {"n":"Embocadura","d":"Más presión = nota sube. Menos presión = nota baja."},
      {"n":"Flujo de aire","d":"Más soporte = mejor afinación. Flujo débil = inestable."},
      {"n":"Caña","d":"Caña gastada o muy blanda = afinación inestable. Rota entre 3-4 cañas."}
    ]},
    {"t":"tip","c":"Siempre calienta el instrumento soplando aire suave 2-3 minutos antes de afinar."},
    {"t":"h2","c":"Desarrollar el oído interno"},
    {"t":"p","c":"El oído interno es la capacidad de 'escuchar' la nota correcta en tu mente antes de tocarla. Se desarrolla cantando las notas antes de tocarlas y practicando intervalos de memoria."}
  ],
  "practice": [
    {"type":"exercise","title":"Paso 1: Calibración inicial","subtitle":"Afinador activo","text":"Abre el afinador. Toca La (A4) y observa la aguja. Si marca +, relaja embocadura. Si marca -, tensa. Centra en 0. Luego verifica Sol, Si y Do."},
    {"type":"exercise","title":"Paso 2: Escala con afinador","subtitle":"Do mayor afinada","text":"Toca Do mayor lento (60 BPM, blancas) con afinador visible. Anota qué notas tienden a estar altas o bajas. Repite corrigiendo. Objetivo: ±10 cents.","bpm":60},
    {"type":"quiz_abc","title":"Paso 3: Quiz — Afinación","subtitle":"¿Entiendes los cents?","question":"Si el afinador muestra +25 cents, ¿qué significa?","options":["La nota está 25 cents por debajo","La nota está perfectamente afinada","La nota está 25 cents por encima de lo correcto","El afinador está descalibrado"],"correct":2}
  ],
  "tips": [
    "Usa el afinador como herramienta de aprendizaje, no como muleta. El objetivo es que tu oído aprenda a detectar desviaciones solo.",
    "Practica cantar una nota antes de tocarla. Si puedes cantarla, tu embocadura la producirá mejor.",
    "Las notas graves tienden a estar bajas y las agudas altas. Es normal y se compensa con embocadura.",
    "No obsesiones con la afinación perfecta al principio. Primero sonido limpio, luego afinación.",
    "Afina siempre al La (A4) antes de cada sesión."
  ]
},

"sobreagudos-registro-extendido": {
  "content": [
    {"t":"h1","c":"El registro extendido: sobreagudos"},
    {"t":"p","c":"El saxofón estándar termina en Fa#5. Más allá existe el registro altísimo — notas producidas por control de columna de aire, embocadura y garganta, usando sobretonos naturales."},
    {"t":"image","src":"altissimo_range","caption":"El registro altísimo: notas más allá del Sol5"},
    {"t":"h2","c":"El principio de los sobretonos"},
    {"t":"p","c":"Cada nota es una serie de frecuencias: fundamental más armónicos. Modificando la tensión de garganta y labios, se suprime la fundamental y suena un armónico superior, produciendo una nota más aguda sin cambiar digitación."},
    {"t":"image","src":"harmonic_series","caption":"Serie armónica: los sobretonos de una nota fundamental"},
    {"t":"h2","c":"Cómo se producen"},
    {"t":"parts","items":[
      {"n":"La garganta","d":"Control principal. Piensa en 'ee' para agudo, 'oh' para grave."},
      {"n":"La columna de aire","d":"Más rápida y concentrada. Como un rayo láser, no un abanico."},
      {"n":"La embocadura","d":"NO fuerces con los labios. El control viene de la garganta, no de morder."}
    ]},
    {"t":"h2","c":"Ejercicios de sobretonos"},
    {"t":"p","c":"Ejercicio fundamental: toca Si♭ grave. Mantén la digitación. Modifica la garganta para subir. Primero aparece Si♭ una octava arriba. Luego Fa. Luego Si♭ más agudo."},
    {"t":"tip","c":"Los sobretonos requieren oído desarrollado. Antes de trabajar el altísimo, debes dominar el registro estándar con afinación consistente."}
  ],
  "practice": [
    {"type":"exercise","title":"Paso 1: Sobretonos en Si♭","subtitle":"Sin cambiar digitación","text":"Toca Si♭ grave. Mantén digitación. Modifica garganta ('ee' en vez de 'ah') para subir a Si♭ una octava arriba. Solo garganta. Practica hasta lograr el salto limpio."},
    {"type":"exercise","title":"Paso 2: Serie armónica","subtitle":"Subiendo por sobretonos","text":"Con digitación de Si♭ grave: 1) Si♭2 → 2) Si♭3 (octava) → 3) Fa3 (doceava) → 4) Si♭4 (quinceava). Cada paso requiere más tensión de garganta. No subas sin dominar el anterior."},
    {"type":"quiz_abc","title":"Paso 3: Quiz — Sobretonos","subtitle":"Concepto clave","question":"¿Qué parte del cuerpo controla principalmente el acceso al registro altísimo?","options":["Los labios","Los dedos","La garganta","Los pulmones"],"correct":2}
  ],
  "tips": [
    "10 minutos diarios de sobretonos durante 3 meses transforman el sonido en todo el registro.",
    "No fuerces con la embocadura. Si muerdes para sacarlos, el sonido será pobre.",
    "La paciencia es fundamental. Pueden tomar semanas en aparecer.",
    "Practica siempre con afinador activo. Un sobretono muy desafinado no es un sobretono real.",
    "Escucha a Michael Brecker, John Coltrane y Kenny Garrett usando el altísimo."
  ]
},

"escalas-pentatonicas-blues": {
  "content": [
    {"t":"h1","c":"Pentatónicas y blues: las escalas de la improvisación"},
    {"t":"p","c":"Si la escala mayor es el vocabulario de la música clásica, la pentatónica y la escala de blues son el vocabulario del jazz, rock y música popular. Son más fáciles y suenan musicales de inmediato — no hay notas 'malas'."},
    {"t":"h2","c":"La escala pentatónica mayor"},
    {"t":"p","c":"Pentatónica = cinco tonos. Es la escala mayor sin los grados 4 y 7. En Do: Do – Re – Mi – Sol – La. No tiene tensiones."},
    {"t":"image","src":"pentatonic_major","caption":"Pentatónica mayor de Do: Do-Re-Mi-Sol-La"},
    {"t":"h2","c":"La escala pentatónica menor"},
    {"t":"p","c":"La pentatónica menor de La usa las mismas notas que la mayor de Do, pero desde La: La – Do – Re – Mi – Sol. Son relativas. Es la base del rock, blues y jazz."},
    {"t":"image","src":"pentatonic_minor","caption":"Pentatónica menor de La: La-Do-Re-Mi-Sol"},
    {"t":"h2","c":"La escala de blues"},
    {"t":"p","c":"Es la pentatónica menor con una nota extra: el b5 (blue note). En La: La – Do – Re – Re# – Mi – Sol. Esa nota le da el carácter expresivo del blues."},
    {"t":"image","src":"blues_scale","caption":"Blues de La: pentatónica menor + Re# (blue note)"},
    {"t":"h2","c":"Escalas de blues en otras tonalidades"},
    {"t":"parts","items":[
      {"n":"Blues de Do","d":"Do – Mi♭ – Fa – Sol♭ – Sol – Si♭ – Do"},
      {"n":"Blues de Sol","d":"Sol – Si♭ – Do – Do# – Re – Fa – Sol"},
      {"n":"Blues de Fa","d":"Fa – La♭ – Si♭ – Si – Do – Mi♭ – Fa"},
      {"n":"Blues de La","d":"La – Do – Re – Re# – Mi – Sol – La"}
    ]},
    {"t":"tip","c":"La blue note no se toca mecánicamente. Debe tener expresión: bend, vibrato o deslizamiento desde abajo."}
  ],
  "practice": [
    {"type":"exercise","title":"Paso 1: Pentatónica menor de Sol","subtitle":"5 notas","text":"Toca Sol – Si♭ – Do – Re – Fa – Sol. Sube y baja 5 veces a 60 BPM. Memoriza los saltos.","bpm":60},
    {"type":"exercise","title":"Paso 2: Blues de Sol","subtitle":"Añade la blue note","text":"Sol – Si♭ – Do – Do# – Re – Fa – Sol. El Do# es la blue note. Tócala con deslizamiento desde abajo. 5 repeticiones a 60 BPM.","bpm":60},
    {"type":"exercise","title":"Paso 3: Improvisa libre","subtitle":"Tu primera improvisación","text":"Con metrónomo a 60 BPM, improvisa usando solo la blues de Sol. No hay notas incorrectas. Deja silencios. No pienses — juega. 3 minutos.","bpm":60}
  ],
  "tips": [
    "La pentatónica menor de Sol = pentatónica mayor de Si♭. Aprende una y tienes dos.",
    "La blue note se toca con sentimiento. Un deslizamiento suave desde medio tono abajo es más efectivo que tocarla directa.",
    "Cuando improvises, no toques todas las notas. Los silencios son igual de musicales.",
    "Escucha blues mientras practicas. Tu oído aprende el idioma y tus dedos lo siguen.",
    "Memoriza blues de Do y Sol primero. Son las más usadas."
  ]
},

"jazz-y-blues-primeros-pasos": {
  "content": [
    {"t":"h1","c":"El jazz: el idioma del saxofón"},
    {"t":"p","c":"El saxofón y el jazz son inseparables. Desde Charlie Parker hasta John Coltrane, el sax ha definido el jazz por más de un siglo. Aquí comenzamos: swing, blue notes, estructura del blues e improvisación."},
    {"t":"h2","c":"El swing feel"},
    {"t":"p","c":"En el jazz, las corcheas NO son iguales. La primera de cada par es más larga (~67%) y la segunda más corta (~33%). Esta desigualdad crea el groove del jazz. Se describe como 'larga-corta-larga-corta'."},
    {"t":"image","src":"swing_rhythm","caption":"Swing: corcheas desiguales"},
    {"t":"tip","c":"El swing no se aprende leyendo — se aprende escuchando. Pon grabaciones de Charlie Parker o Cannonball Adderley y toca encima."},
    {"t":"h2","c":"Las blue notes"},
    {"t":"p","c":"Son los grados 3, 5 y 7 bajados medio tono. En Do: Mi♭, Sol♭ y Si♭. Le dan al blues y jazz su carácter emocional."},
    {"t":"h2","c":"La estructura del blues de 12 compases"},
    {"t":"p","c":"El blues tiene una estructura fija de 12 compases que se repite. En Do:"},
    {"t":"steps","items":[
      "Compases 1-4: C7 (tónica)",
      "Compases 5-6: F7 (subdominante)",
      "Compases 7-8: C7 (vuelta a tónica)",
      "Compás 9: G7 (dominante)",
      "Compás 10: F7 (subdominante)",
      "Compases 11-12: C7 → G7 (turnaround)"
    ]},
    {"t":"p","c":"Cada vuelta de 12 compases es un 'chorus'. La melodía va primero y la improvisación en los siguientes chorus."},
    {"t":"h2","c":"Primeros pasos de improvisación"},
    {"t":"p","c":"Improvisar no es tocar al azar — es crear melodías en tiempo real usando la escala correcta sobre la armonía. Para empezar, usa la escala de blues de la tonalidad del tema."},
    {"t":"h2","c":"Call and response"},
    {"t":"p","c":"Pregunta y respuesta: tocas una frase corta, dejas silencio, y tocas otra que responde. Es un diálogo contigo mismo. La clave es dejar espacio."},
    {"t":"tip","c":"Cuando empieces a improvisar, usa máximo 4-5 notas por frase. La simplicidad es musical; llenar todo de notas es ruido."},
    {"t":"h2","c":"Repertorio para empezar"},
    {"t":"parts","items":[
      {"n":"C Jam Blues (Ellington)","d":"Solo 2 notas en la melodía. Blues de 12 compases en Do. Punto de partida perfecto."},
      {"n":"All of Me","d":"Standard en Do Mayor. Melodía cantable, ideal para primera improvisación."},
      {"n":"Fly Me to the Moon","d":"Progresión ii-V-I clara. Excelente para practicar swing."},
      {"n":"Autumn Leaves","d":"Standard fundamental en Sol menor. Primer contacto con tonalidades menores."}
    ]}
  ],
  "practice": [
    {"type":"exercise","title":"Paso 1: Swing feel","subtitle":"Corcheas desiguales","text":"90 BPM. Toca Sol en corcheas. Primero cuadradas (iguales). Luego: primera larga, segunda corta. Alterna 2 compases cuadrados y 2 swing.","bpm":90},
    {"type":"exercise","title":"Paso 2: Blues de 12 compases","subtitle":"Estructura completa","text":"70 BPM. Toca blues de Do (Do-Mi♭-Fa-Sol♭-Sol-Si♭) sobre la estructura: 4c de C7, 2c F7, 2c C7, 1c G7, 1c F7, 2c C7. Repite 3 chorus.","bpm":70},
    {"type":"exercise","title":"Paso 3: Call and response","subtitle":"Pregunta y respuesta","text":"60 BPM. Toca frase corta (2-4 notas) con blues de Do. Deja 2 compases de silencio. Toca respuesta. Repite. El silencio es obligatorio.","bpm":60}
  ],
  "tips": [
    "El swing se siente antes de entenderse. Escucha jazz todos los días, aunque sea de fondo.",
    "Cuando improvises, menos es más. Una frase de 3 notas con intención vale más que 20 sin dirección.",
    "Grábate improvisando y escúchate. Incómodo pero es la forma más rápida de mejorar.",
    "El blues de 12 compases es LA estructura del jazz. Memorízala hasta contarla dormido.",
    "Canta lo que quieres tocar antes de tocarlo. Si puedes cantarlo, tus dedos encontrarán las notas."
  ]
}

}

async def update():
    db = SessionLocal()
    updated = 0
    for slug, data in UPDATES.items():
        lesson = db.query(Lesson).filter(Lesson.slug == slug).first()
        if not lesson:
            print(f"  ⚠ No encontrada: {slug}")
            continue
        if "content" in data:
            lesson.content = data["content"]
        if "practice" in data:
            lesson.practice = data["practice"]
        if "tips" in data:
            lesson.tips = data["tips"]
        db.commit()
        updated += 1
        print(f"  ✅ {lesson.title}")
    db.close()
    print(f"\n✅ {updated} lecciones actualizadas.\n")

if __name__ == "__main__":
    import asyncio
    asyncio.run(update())
