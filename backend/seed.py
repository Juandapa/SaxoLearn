"""
Seed completo con las 11 lecciones y todo su contenido.
Ejecutar desde la carpeta backend: python seed.py
"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, Base, engine
import models
from models.lesson import Lesson, LessonLevel, LessonCategory

Base.metadata.create_all(bind=engine)

LESSONS = [
  {
    "title": "Anatomía del Saxofón",
    "slug": "anatomia-del-saxofon",
    "subtitle": "Arma tu instrumento y conoce cada pieza",
    "description": "Historia, partes y ensamblaje del saxofón alto.",
    "icon": "🔍",
    "level": LessonLevel.beginner,
    "category": LessonCategory.assembly,
    "order_index": 1,
    "duration_minutes": 20,
    "ai_context": "Partes del saxofón alto, historia, ensamblaje, cuidado de la caña, transposición Mi♭.",
    "content": [
      {"t":"h1","c":"El saxofón: historia y anatomía"},
      {"t":"p","c":"El saxofón fue inventado alrededor de 1840 por el constructor belga Adolphe Sax, quien buscaba un instrumento que combinara la potencia del metal con la calidez de la madera. Fue patentado en París en 1846 y lleva el nombre de su creador desde entonces."},
      {"t":"p","c":"Aunque concebido para la música clásica y bandas militares, el saxofón encontró su verdadero hogar en el jazz americano del siglo XX. Hoy habita con igual comodidad en una orquesta sinfónica, un cuarteto de jazz o una banda de rock."},
      {"t":"image","src":"sax_diagram","caption":"Diagrama completo del saxofón alto con todas sus partes etiquetadas"},
      {"t":"h2","c":"Las partes principales"},
      {"t":"parts","items":[
        {"n":"Campana","d":"La abertura cónica inferior que amplifica y proyecta el sonido hacia el exterior."},
        {"n":"Cuerpo","d":"El tubo cónico de metal donde están montadas todas las llaves y el mecanismo."},
        {"n":"Llaves","d":"Las palancas metálicas que al presionarse cubren los orificios del tubo, cambiando la longitud de la columna de aire y por tanto la nota."},
        {"n":"Llave de octava","d":"La llave del pulgar izquierdo trasero. Al presionarla divide la columna de aire a la mitad, subiendo la nota exactamente una octava."},
        {"n":"Cuello / Tudel","d":"El tubo curvo que conecta la boquilla con el cuerpo. Contiene el mecanismo de la llave de octava y su corcho permite ajustar la afinación global."},
        {"n":"Boquilla","d":"El extremo superior donde va la caña. La forma de la cámara interior determina gran parte del timbre del instrumento."},
        {"n":"Caña","d":"La lámina de bambú que vibra con el aire y es el origen real del sonido. Es el componente más delicado y más importante del sistema."},
        {"n":"Ligadura","d":"La abrazadera metálica que fija la caña a la boquilla. Los tornillos deben ir siempre a los lados, nunca encima de la caña."},
        {"n":"Cordón","d":"La correa que cuelga el instrumento del cuello del músico, distribuyendo el peso."},
        {"n":"Gancho del pulgar","d":"El soporte trasero donde descansa el pulgar derecho, que junto al cordón mantiene el instrumento en posición."}
      ]},
      {"t":"image","src":"reed_diagram","caption":"Anatomía de la caña: punta, cuerpo, corazón y talón"},
      {"t":"h2","c":"La transposición del saxofón alto"},
      {"t":"p","c":"El saxofón alto está afinado en Mi♭: cuando toca un Do escrito, suena un Mi♭ en el mundo real, una sexta mayor más grave. Esto significa que siempre leerás tu partitura transpuesta y el instrumento hace la conversión automáticamente."},
      {"t":"image","src":"transposition_chart","caption":"Tabla de transposición: nota escrita vs nota real en concierto para el saxofón alto"},
      {"t":"tip","c":"Nunca tomes la caña por la punta. La zona vibratoria es extremadamente delgada y un roce brusco puede hacer una grieta invisible que arruina su respuesta. Sostenla siempre por los laterales o por la parte gruesa."}
    ],
    "practice": [
      {"type":"theory","title":"Paso 1: Identifica cada parte","illus":"sax_diagram","text":"Señala con el dedo cada parte en tu instrumento real y dila en voz alta: Campana → Cuerpo → Llaves → Llave de octava → Cuello → Boquilla → Caña → Ligadura. Repite 5 veces sin mirar el diagrama.","subtitle":"Reconocimiento táctil"},
      {"type":"exercise","title":"Paso 2: Inspecciona tus cañas","illus":"reed_inspection","text":"Examina cada caña bajo buena luz: color uniforme marrón dorado, sin manchas oscuras, punta sin astillas ni grietas. Separa las que pasan de las que no. Familiarízate con manipularlas por los bordes, nunca por la punta.","subtitle":"Control de calidad"},
      {"type":"exercise","title":"Paso 3: Memoriza la transposición","illus":"transposition_chart","text":"Estudia la tabla de transposición. Practica mentalmente: si el director dice 'Do de concierto', tú buscas La. Si dice 'Fa de concierto', tú buscas Re. Repite 10 conversiones mentalmente.","subtitle":"Teoría de transposición"}
    ],
    "tips": [
      "El saxofón alto suena una sexta mayor más grave de lo escrito. Cuando en una partitura ves Do, suena Mi♭ en el mundo real.",
      "Después de cada sesión: pasa un paño absorbente por el interior y deja la caña secar completamente antes de guardarla.",
      "Las cañas son consumibles. Una caja de 10 dura 2-4 meses con práctica diaria. No intentes sacarle más vida a una caña gastada.",
      "Rota entre 3 y 4 cañas. Usar siempre la misma la desgasta rápido y te deja sin punto de comparación.",
      "Si una llave no cierra correctamente, no la forces. Lleva el instrumento a un técnico."
    ],
    "review_questions": [
      "¿En qué año fue patentado el saxofón y quién fue su inventor?",
      "¿Qué significa que el saxofón alto esté afinado en Mi♭ y cómo afecta a la lectura de partituras?",
      "¿Cuál es la función de la llave de octava y dónde está ubicada?",
      "¿Por qué los tornillos de la ligadura deben ir a los lados y nunca encima de la caña?"
    ]
  },
  {
    "title": "Postura, Respiración y Embocadura",
    "slug": "postura-respiracion-embocadura",
    "subtitle": "Tu postura, tu aire y tu primer sonido",
    "description": "Postura correcta sentado, respiración diafragmática, embocadura y primer sonido.",
    "icon": "🎷",
    "level": LessonLevel.beginner,
    "category": LessonCategory.embouchure,
    "order_index": 2,
    "duration_minutes": 25,
    "ai_context": "Postura sentado, respiración diafragmática, embocadura, primer sonido con boquilla y saxofón. Errores: chirrido, mejillas infladas, tensión.",
    "content": [
      {"t":"h1","c":"Sentado correctamente: postura, aire y boca"},
      {"t":"p","c":"Esta lección te lleva desde sentarte correctamente hasta producir tu primer sonido real. La postura, la respiración y la embocadura ocurren todas al mismo tiempo cuando tocas — por eso las aprendemos juntas, en una sola sesión."},
      {"t":"h2","c":"1. La postura sentado"},
      {"t":"image","src":"posture_seated","caption":"Postura correcta sentado: espalda erguida, pies planos, instrumento frente al cuerpo"},
      {"t":"steps","items":[
        "Siéntate en el borde delantero de la silla — nunca te recuestes en el respaldo.",
        "Los pies apoyados planos en el suelo, separados al ancho de las caderas.",
        "Pelvis en posición neutra — ni inclinada hacia adelante ni hacia atrás.",
        "La columna se elonga naturalmente. No la fuerzas, simplemente la dejas crecer hacia arriba.",
        "Los hombros caídos y ligeramente hacia atrás. Nunca elevados ni encogidos.",
        "La cabeza en posición neutral. La boquilla llega a tu boca, no tu boca a la boquilla.",
        "El saxofón cuelga del cordón ligeramente hacia tu derecha."
      ]},
      {"t":"tip","c":"⚠️ SEÑALES DE TENSIÓN: Si sientes tensión en cuello, hombros o muñecas, algo en la postura está mal. Un cuerpo tenso produce un sonido tenso."},
      {"t":"h2","c":"2. La respiración diafragmática"},
      {"t":"image","src":"breathing_diagram","caption":"Respiración diafragmática: el abdomen se expande al inhalar, el pecho se mueve mínimamente"},
      {"t":"p","c":"El diafragma es el músculo en forma de cúpula bajo los pulmones. Al contraerse crea espacio para que los pulmones se expandan hacia abajo y los lados — mucho más eficiente que la respiración de pecho."},
      {"t":"steps","items":[
        "Coloca una mano en el pecho y otra en el abdomen, sobre el ombligo.",
        "Inhala lentamente: el ABDOMEN debe expandirse — la mano inferior se mueve hacia adelante. La mano en el pecho se mueve muy poco.",
        "Exhala: el abdomen se contrae gradualmente, sin brusquedad. El aire sale de forma controlada.",
        "Practica varias veces sin el instrumento. Si el pecho sube mucho, estás respirando torácicamente.",
        "La imagen mental: imagina que inflas un globo en tu vientre cada vez que inhalas."
      ]},
      {"t":"h2","c":"3. La embocadura"},
      {"t":"image","src":"embouchure_diagram","caption":"Embocadura correcta: labio inferior doblado sobre los dientes, mejillas planas, dientes superiores sobre la boquilla"},
      {"t":"steps","items":[
        "Dobla levemente el labio inferior hacia adentro sobre los dientes inferiores — como si dijeras 'vvv' muy suavemente.",
        "El labio superior baja y cierra desde arriba formando un sello firme pero no rígido.",
        "Los dientes superiores descansan suavemente sobre la parte superior de la boquilla — no la muerdes.",
        "Las mejillas permanecen completamente planas y firmemente recogidas. Si se inflan, el sonido pierde foco.",
        "Los músculos alrededor de la boca forman un sello circular y uniforme."
      ]},
      {"t":"parts","items":[
        {"n":"Chirrido agudo","d":"Demasiada presión del labio inferior. Relaja gradualmente y prueba con caña más blanda (2.0 o 2.5)."},
        {"n":"Sin sonido","d":"El sello no está completo o el flujo de aire es insuficiente. Revisa que ambos labios sellen bien."},
        {"n":"Sonido tembloroso","d":"La respiración diafragmática aún no está consolidada. Practica el flujo de aire sin el instrumento."},
        {"n":"Mejillas infladas","d":"El aire no está concentrado. Apoya levemente las mejillas con los dedos como recordatorio."},
        {"n":"Mandíbula tensa","d":"La mandíbula inferior debe estar relajada. Una mandíbula apretada bloquea la resonancia."}
      ]},
      {"t":"tip","c":"EL ATAQUE CON 'TU': Para iniciar el sonido, emite el aire como si dijeras la sílaba 'TU'. La T activa la lengua contra el paladar y libera el aire con inicio limpio y definido."}
    ],
    "practice": [
      {"type":"exercise","title":"Paso 1: Respiración sin instrumento","illus":"breathing_diagram","text":"Practica la respiración diafragmática 3 minutos: inhala 4 tiempos expandiendo el abdomen, mantén 2 tiempos, exhala 8 tiempos controladamente. La mano en el abdomen sube y baja. La del pecho casi no se mueve.","subtitle":"4 cuentas adentro — 8 afuera","bpm":60,"duration":180},
      {"type":"exercise","title":"Paso 2: Primer sonido con la boquilla sola","illus":"embouchure_diagram","text":"Arma solo la boquilla con la caña. Forma la embocadura correcta y sopla con el ataque 'TU'. Debes escuchar un sonido limpio y continuo, similar a una nota de clarinete. Si suena chirrante, relaja el labio inferior. Practica 2 minutos.","subtitle":"Solo la boquilla","duration":120},
      {"type":"exercise","title":"Paso 3: Primer sonido con el saxofón completo","illus":"posture_seated","text":"Con el instrumento armado correctamente. Postura correcta sentado. Forma la embocadura. Sopla con 'TU'. La nota que salga será Sol (G4) — las llaves en posición natural de descanso producen Sol. No te preocupes por la afinación todavía, solo por la continuidad y limpieza del sonido. 3 minutos.","subtitle":"Sol natural — 3 minutos","duration":180},
      {"type":"exercise","title":"Paso 4: Notas largas de 4 tiempos","text":"Metrónomo a 50 BPM. Toca Sol sostenido durante exactamente 4 tiempos sin interrupción. Inhala — ataca con TU — mantén uniforme — exhala todo el aire. El sonido debe ser completamente igual de inicio a fin. 5 repeticiones.","subtitle":"50 BPM — 5 repeticiones","bpm":50,"duration":120}
    ],
    "tips": [
      "La postura sentado es la base. Un cuerpo bien alineado respira mejor, y un mejor flujo de aire produce mejor sonido.",
      "Las mejillas infladas son el error más común en principiantes. Practica frente a un espejo los primeros días.",
      "El primer sonido no tiene que ser perfecto. Tiene que ser continuo. La calidad viene con semanas de práctica diaria.",
      "Haz pausas cada 20-25 minutos. Los músculos de la embocadura se fatigan como cualquier otro músculo.",
      "Si el sonido chirría constantemente con la misma caña, prueba con otra. Las cañas defectuosas existen."
    ],
    "review_questions": [
      "¿Qué parte del cuerpo debe expandirse al inhalar correctamente y cómo verificarlo con las manos?",
      "Describe los cinco pasos para formar una embocadura correcta en el saxofón.",
      "¿Qué significa el ataque con 'TU' y por qué es importante para producir un sonido limpio?",
      "¿Cuáles son las cinco señales de problemas de embocadura y su causa probable?"
    ]
  },
  {
    "title": "El Pentagrama y las Notas",
    "slug": "pentagrama-y-notas",
    "subtitle": "Lee la música antes de tocarla",
    "description": "Clave de Sol, notas en el pentagrama, figuras rítmicas y compás 4/4.",
    "icon": "🎼",
    "level": LessonLevel.beginner,
    "category": LessonCategory.theory,
    "order_index": 3,
    "duration_minutes": 25,
    "ai_context": "Pentagrama, clave de Sol, posición de notas (Mi a Re5), figuras rítmicas, compás 4/4, lectura musical básica.",
    "content": [
      {"t":"h1","c":"Leer música: el pentagrama y las notas"},
      {"t":"p","c":"La escritura musical es un sistema de comunicación tan preciso como el lenguaje escrito. Aprender a leerla no es opcional para un músico serio — es la diferencia entre depender siempre de que alguien te enseñe las notas 'de oído' y poder aprender cualquier pieza del mundo por tu cuenta."},
      {"t":"h2","c":"1. El pentagrama y la clave de Sol"},
      {"t":"image","src":"staff_treble_clef","caption":"Pentagrama con clave de Sol: cinco líneas, cuatro espacios, la clave abraza la segunda línea"},
      {"t":"p","c":"El pentagrama son las cinco líneas horizontales donde se escriben las notas. La clave de Sol es el símbolo al inicio que define qué nota corresponde a cada línea. La espiral de la clave abraza la segunda línea de abajo, indicando que esa línea es Sol (G4)."},
      {"t":"h2","c":"2. Las notas en el pentagrama"},
      {"t":"image","src":"staff_notes_labeled","caption":"Las notas del pentagrama: Mi-Sol-Si-Re-Fa en líneas y Fa-La-Do-Mi en espacios"},
      {"t":"parts","items":[
        {"n":"Do (C4)","d":"Línea adicional debajo del pentagrama. Está por debajo de las cinco líneas principales."},
        {"n":"Re (D4)","d":"Espacio justo debajo de la primera línea."},
        {"n":"Mi (E4)","d":"Primera línea (la de más abajo)."},
        {"n":"Fa (F4)","d":"Primer espacio (entre líneas 1 y 2)."},
        {"n":"Sol (G4)","d":"Segunda línea — la que define la clave de Sol. Tu nota de referencia central."},
        {"n":"La (A4)","d":"Segundo espacio (entre líneas 2 y 3)."},
        {"n":"Si (B4)","d":"Tercera línea (la del medio)."},
        {"n":"Do alto (C5)","d":"Tercer espacio (entre líneas 3 y 4). Una octava por encima del Do inicial."},
        {"n":"Re alto (D5)","d":"Cuarta línea. El patrón continúa hacia arriba."}
      ]},
      {"t":"tip","c":"TRUCO DE MEMORIZACIÓN: Líneas de abajo a arriba: Mi–Sol–Si–Re–Fa → 'Mi Gato Se Durmió Feliz'. Espacios de abajo a arriba: Fa–La–Do–Mi → 'FALCOME' o simplemente 'FA LA DO MI'."},
      {"t":"image","src":"memory_trick_staff","caption":"Truco visual: líneas = Mi-Gato-Se-Durmió-Feliz, espacios = Fa-La-Do-Mi"},
      {"t":"h2","c":"3. El compás 4/4"},
      {"t":"image","src":"time_signature_44","caption":"Compás 4/4: el 4 superior indica 4 tiempos por compás, el inferior que la negra vale 1 tiempo"},
      {"t":"p","c":"El número de arriba (4) indica cuántos tiempos hay por compás. El de abajo (4) indica que la negra vale un tiempo. Las barras verticales dividen la música en compases. Siempre se cuenta: 1–2–3–4 | 1–2–3–4."},
      {"t":"h2","c":"4. Los valores rítmicos"},
      {"t":"image","src":"note_values_tree","caption":"Árbol rítmico: 1 redonda = 2 blancas = 4 negras = 8 corcheas = 16 semicorcheas"},
      {"t":"p","c":"El árbol rítmico muestra cómo se subdivide el tiempo: 1 redonda = 2 blancas = 4 negras = 8 corcheas = 16 semicorcheas. Si entiendes esta relación, entiendes el ritmo."}
    ],
    "practice": [
      {"type":"theory","title":"Paso 1: Ubica las notas en el pentagrama","illus":"staff_notes_labeled","text":"Señala cada nota en el diagrama y di su nombre en voz alta: Do → Re → Mi → Fa → Sol → La → Si → Do. Luego hazlo al revés. Repite 5 veces sin mirar los nombres. Memoriza la posición visual de cada nota.","subtitle":"Memorización visual"},
      {"type":"note_quiz","title":"Paso 2: ¿Qué nota es esta?","noteOnStaff":"Sol","question":"¿Cuál es esta nota? (2da línea del pentagrama)","answer":"Sol","options":["Mi","Fa","Sol","La","Si"],"subtitle":"Quiz de lectura"},
      {"type":"note_quiz","title":"Paso 3: ¿Y esta?","noteOnStaff":"La","question":"¿Cuál es esta nota? (2do espacio del pentagrama)","answer":"La","options":["Fa","Sol","La","Si","Do5"],"subtitle":"Quiz de lectura"},
      {"type":"note_quiz","title":"Paso 4: ¿Y esta?","noteOnStaff":"Si","question":"¿Cuál es esta nota? (3ra línea del pentagrama)","answer":"Si","options":["Sol","La","Si","Do5","Re5"],"subtitle":"Quiz de lectura"},
      {"type":"exercise","title":"Paso 5: Palmear el ritmo","illus":"note_values_tree","text":"Metrónomo a 60 BPM:\n1. Palmea en NEGRAS contando en voz alta: 1–2–3–4. El metrónomo = cada palmada. (2 minutos)\n2. Palmea en CORCHEAS: 1-y–2-y–3-y–4-y. El metrónomo marca los números, tú añades las 'y'. (2 minutos)\n3. Alterna: 2 compases en negras + 2 en corcheas. (2 minutos)","subtitle":"Metrónomo a 60 BPM — 6 minutos","bpm":60,"duration":360}
    ],
    "tips": [
      "Las notas en las LÍNEAS: Mi–Sol–Si–Re–Fa. Memoriza 'Mi Gato Se Durmió Feliz'.",
      "Las notas en los ESPACIOS: Fa–La–Do–Mi. Solo cuatro, fáciles de memorizar.",
      "El Do central (C4) está en la línea adicional DEBAJO del pentagrama. Es el punto de referencia del piano también.",
      "La segunda línea del pentagrama es Sol. La clave de Sol la abraza porque esa línea define toda la orientación.",
      "Cuando cuentes ritmo, hazlo siempre en voz alta. Los músicos profesionales lo hacen mentalmente toda la vida."
    ],
    "review_questions": [
      "¿Cuál es la función de la clave de Sol y qué línea del pentagrama identifica?",
      "Nombra las cinco notas que están en las líneas del pentagrama, de abajo a arriba.",
      "¿Cuántos tiempos tiene cada figura en un compás de 4/4: redonda, blanca, negra y corchea?",
      "¿En qué posición del pentagrama está el Do central (C4) y por qué es importante reconocerlo?"
    ]
  },
  {
    "title": "Primeras Notas",
    "slug": "primeras-notas",
    "subtitle": "Sol, La y Si: tus tres primeras notas",
    "description": "Digitaciones de Sol, La y Si, economía de movimiento y notas largas.",
    "icon": "🎵",
    "level": LessonLevel.beginner,
    "category": LessonCategory.fingering,
    "order_index": 4,
    "duration_minutes": 30,
    "ai_context": "Primeras tres notas del saxofón (Sol G4, La A4, Si B4 escritas). Digitaciones, economía de movimiento, notas largas, uso del afinador.",
    "content": [
      {"t":"h1","c":"Sol, La y Si: tus tres primeras notas"},
      {"t":"p","c":"Sol (G4), La (A4) y Si (B4) son las notas del registro medio — las más naturales y equilibradas del saxofón. Los cambios de digitación entre ellas son mínimos (máximo 1 dedo), lo que las hace ideales para comenzar a desarrollar sonido y control."},
      {"t":"h2","c":"Dónde están en el pentagrama"},
      {"t":"image","src":"staff_sol_la_si","caption":"Sol, La y Si en el pentagrama: segunda línea, segundo espacio y tercera línea"},
      {"t":"h2","c":"Las digitaciones"},
      {"t":"image","src":"fingering_chart_full","caption":"Tabla de digitaciones oficial del saxofón alto — G, A y B en la primera fila"},
      {"t":"parts","items":[
        {"n":"Sol (G4)","d":"Segunda línea. Mano izquierda: pulgar trasero + dedos 1, 2 y 3. Mano derecha: dedos 1 y 2. Total: 6 llaves presionadas."},
        {"n":"La (A4)","d":"Segundo espacio. Igual que Sol pero se levanta el dedo 2 de la mano derecha. Solo 1 dedo de diferencia."},
        {"n":"Si (B4)","d":"Tercera línea. Igual que La pero se levanta también el dedo 1 de la mano derecha. La mano derecha descansa completamente."}
      ]},
      {"t":"image","src":"fingering_sol_la_si","caption":"Comparación visual de las digitaciones Sol, La y Si — nota cómo solo cambia 1 dedo a la vez"},
      {"t":"tip","c":"ECONOMÍA DE MOVIMIENTO: Los dedos deben mantenerse siempre a 1–2 mm de sus llaves — incluso cuando no las presionan. El cambio Sol→La→Si solo mueve 1 dedo a la vez. Eso es lo correcto."},
      {"t":"h2","c":"Las notas largas: el ejercicio más importante"},
      {"t":"p","c":"Las notas largas son el ejercicio más fundamental del saxofón. Toca una nota sostenida durante 4–8 tiempos sin vibrato ni cambios de volumen. El objetivo es que el sonido sea completamente uniforme de inicio a fin."},
      {"t":"image","src":"long_tones_exercise","caption":"Ejercicio de notas largas: cada nota sostenida 4 tiempos, silencio 2 tiempos, continúa"}
    ],
    "practice": [
      {"type":"theory","title":"Paso 1: Estudia las digitaciones","illus":"fingering_chart_full","text":"Ubica en la tabla G (Sol), A (La) y B (Si). Observa cuáles llaves están activas (presionadas) en cada una. Memoriza el patrón visual antes de poner los dedos en el instrumento.","subtitle":"Referencia de digitaciones"},
      {"type":"both","title":"Paso 2: Digitación del Sol","fingerNote":"Sol","staffNotes":[{"name":"Sol","filled":True,"hi":True}],"text":"Sol (G4) — segunda línea.\nMano izquierda: pulgar trasero + dedos 1, 2 y 3 presionados.\nMano derecha: dedos 1 y 2 presionados.\nPractica colocar y levantar todos los dedos del Sol 10 veces sin soplar.","subtitle":"G4 escrito"},
      {"type":"both","title":"Paso 3: Digitación del La","fingerNote":"La","staffNotes":[{"name":"La","filled":True,"hi":True}],"text":"La (A4) — segundo espacio.\nDiferencia con Sol: solo se levanta el dedo 2 de la mano derecha.\nPractica Sol → La → Sol 10 veces: mueve únicamente el dedo 2 derecho.","subtitle":"A4 escrito"},
      {"type":"both","title":"Paso 4: Digitación del Si","fingerNote":"Si","staffNotes":[{"name":"Si","filled":True,"hi":True}],"text":"Si (B4) — tercera línea.\nDiferencia con La: se levanta también el dedo 1 de la mano derecha.\nPractica La → Si → La 10 veces: mueve únicamente el dedo 1 derecho.","subtitle":"B4 escrito"},
      {"type":"scale_detect","title":"Paso 5: Toca Sol → La → Si","scale":["Sol","La","Si"],"subtitle":"Detección por micrófono"},
      {"type":"exercise","title":"Paso 6: Notas largas con afinador","illus":"long_tones_exercise","text":"Metrónomo a 60 BPM. Con el afinador activo:\nSol (4 tiempos) → silencio (2t) → La (4t) → silencio (2t) → Si (4t) → silencio (2t).\nCada nota debe sonar llena y uniforme. Verifica la afinación. Repite el ciclo 5 veces.","subtitle":"Con afinador — 5 ciclos","bpm":60,"duration":240}
    ],
    "tips": [
      "Nunca levantes los dedos más de 2 mm de las llaves. Dedos cerca = cambios rápidos y limpios.",
      "Sol tiene 6 llaves presionadas, La tiene 5 y Si tiene 4. El patrón es siempre ir levantando de derecha a izquierda.",
      "Las notas largas son aburridas pero son la inversión más inteligente de tu tiempo de práctica.",
      "Si el sonido chirrilla al cambiar de nota, el problema casi siempre es que levantas un dedo antes de bajar el siguiente."
    ],
    "review_questions": [
      "¿Qué dedos están presionados en la digitación del Sol y en qué mano?",
      "¿Cuál es la única diferencia de digitación entre Sol y La? ¿Y entre La y Si?",
      "¿Qué es la economía de movimiento y por qué es crucial para la técnica del saxofón?",
      "¿Por qué las notas largas son consideradas el ejercicio más fundamental del saxofón?"
    ]
  },
  {
    "title": "Escalas Mayores",
    "slug": "escalas-mayores",
    "subtitle": "Do mayor: la escala madre",
    "description": "La escala de Do mayor completa, estructura de tonos y semitonos, y digitaciones de Mi y Fa.",
    "icon": "🎹",
    "level": LessonLevel.beginner,
    "category": LessonCategory.scales,
    "order_index": 5,
    "duration_minutes": 30,
    "ai_context": "Escala de Do Mayor en saxofón: 8 notas, digitaciones de Mi y Fa, transposición, estructura T-T-S-T-T-T-S.",
    "content": [
      {"t":"h1","c":"La escala de Do Mayor"},
      {"t":"p","c":"Do Mayor es la escala más fundamental de la música occidental. No tiene sostenidos ni bemoles, y su estructura de tonos y semitonos (T-T-S-T-T-T-S) se repite idéntica en todas las escalas mayores del mundo. Dominarla es dominar el patrón que subyace a toda la armonía tonal."},
      {"t":"image","src":"scale_c_major_staff","caption":"Escala de Do mayor completa en el pentagrama: Do-Re-Mi-Fa-Sol-La-Si-Do"},
      {"t":"h2","c":"La estructura tonal"},
      {"t":"image","src":"scale_structure_diagram","caption":"Estructura T-T-S-T-T-T-S de la escala mayor: tonos (T) y semitonos (S) marcados entre cada nota"},
      {"t":"p","c":"Entre cada par de notas consecutivas hay exactamente un tono (T = 2 semitonos) o un semitono (S = 1 semitono). El patrón T-T-S-T-T-T-S define el carácter 'mayor' de esta escala. Aprende este patrón de memoria — lo usarás toda la vida."},
      {"t":"h2","c":"Las digitaciones nuevas: Mi y Fa"},
      {"t":"image","src":"fingering_mi_fa","caption":"Digitaciones de Mi (E4) y Fa (F4) comparadas con Sol, La y Si"},
      {"t":"parts","items":[
        {"n":"Mi (E4)","d":"Primera línea del pentagrama. Mano izquierda: dedos 1, 2 y 3. Mano derecha: dedos 1 y 2. Similar al Sol pero sin el pulgar trasero."},
        {"n":"Fa (F4)","d":"Primer espacio. Igual que Mi pero se añade el dedo 3 de la mano derecha."},
        {"n":"Do (C4)","d":"Línea adicional debajo. Mano izquierda: dedos 1, 2, 3. Mano derecha: dedos 1, 2, 3. El registro más grave de la escala."},
        {"n":"Re (D4)","d":"Espacio debajo de la primera línea. Como Do pero se levanta el dedo 3 derecho."}
      ]},
      {"t":"tip","c":"TRANSPOSICIÓN: El saxofón alto está en Mi♭. Si la pieza está en Do Mayor de concierto, tú tocas en La Mayor (2 sostenidos). Si la pieza está en Mi♭ Mayor de concierto, tú tocas en Do Mayor."}
    ],
    "practice": [
      {"type":"info","title":"Vista de la escala completa","staffNotes":["Do","Re","Mi","Fa","Sol","La","Si","Do5"],"text":"Do–Re–Mi–Fa–Sol–La–Si–Do. El Do inicial tiene una línea adicional debajo. Estudia el recorrido visual antes de tocar.","subtitle":"Vista general"},
      {"type":"both","title":"Digitación del Mi","fingerNote":"Mi","staffNotes":[{"name":"Mi","filled":True,"hi":True}],"text":"Mi (E4): primera línea. Mano izquierda dedos 1+2+3, mano derecha dedos 1+2. Sin pulgar trasero.","subtitle":"E4 escrito"},
      {"type":"both","title":"Digitación del Fa","fingerNote":"Fa","staffNotes":[{"name":"Fa","filled":True,"hi":True}],"text":"Fa (F4): primer espacio. Igual que Mi pero añade el dedo 3 derecho.","subtitle":"F4 escrito"},
      {"type":"scale_detect","title":"Toca Do Mayor completa","scale":["Sol","La","Si","Do5"],"subtitle":"Parte alta — detectada por micrófono"},
      {"type":"exercise","title":"Escala en diferentes velocidades","illus":"scale_c_major_staff","text":"Toca Do Mayor subiendo y bajando:\n1) Blancas a 50 BPM — 2 minutos\n2) Negras a 60 BPM — 2 minutos\n3) Corcheas a 70 BPM — 2 minutos\nDomina cada velocidad antes de pasar a la siguiente.","subtitle":"Progresión de velocidad","bpm":60,"duration":360}
    ],
    "tips": [
      "La estructura T-T-S-T-T-T-S es la misma en TODAS las escalas mayores. Aprende el patrón, no solo la escala de Do.",
      "Los semitonos (S) están entre Mi-Fa y Si-Do. Son los únicos pasos sin tecla negra en el piano.",
      "Practica la escala subiendo Y bajando. Muchos principiantes practican solo subiendo y luego no pueden bajar.",
      "A 60 BPM en negras significa 60 notas por minuto. No es rápido — es el tempo para practicar con precisión.",
      "El Do en la línea adicional de abajo requiere todas las llaves: es la posición más llena de toda la escala."
    ],
    "review_questions": [
      "¿Cuál es la estructura de tonos y semitonos de la escala mayor y qué dos notas de Do mayor están separadas por semitono?",
      "¿En qué tonalidad toca el saxofón alto cuando la pieza está escrita en Do Mayor de concierto?",
      "¿Cuántas llaves están presionadas en la digitación del Fa (F4)?",
      "¿Por qué es importante practicar la escala bajando además de subiendo?"
    ]
  },
  {
    "title": "Entrenamiento Rítmico",
    "slug": "entrenamiento-ritmico",
    "subtitle": "El tiempo y el ritmo: base de toda la música",
    "description": "Negras, corcheas, silencios, compás 4/4 y coordinación rítmica con el instrumento.",
    "icon": "🥁",
    "level": LessonLevel.beginner,
    "category": LessonCategory.rhythm,
    "order_index": 6,
    "duration_minutes": 25,
    "ai_context": "Ritmo básico: compás 4/4, negras, corcheas, silencios, conteo verbal, coordinación con el instrumento.",
    "content": [
      {"t":"h1","c":"El ritmo: el esqueleto de la música"},
      {"t":"p","c":"Sin ritmo, la melodía pierde forma. El metrónomo es tu maestro más honesto — más imparcial que cualquier humano. Aprender a llevar el tiempo de forma estable es la habilidad más fundamental de cualquier músico."},
      {"t":"image","src":"rhythm_note_values","caption":"Tabla de valores rítmicos: redonda (4 tiempos), blanca (2), negra (1), corchea (½)"},
      {"t":"parts","items":[
        {"n":"Redonda ○","d":"4 tiempos. La figura más larga en 4/4. Se cuenta: 1-2-3-4."},
        {"n":"Blanca ♩ (vacía)","d":"2 tiempos. Mitad de la redonda. Se cuenta: 1-2."},
        {"n":"Negra ♩","d":"1 tiempo. La unidad base en 4/4. El metrónomo la marca."},
        {"n":"Corchea ♪","d":"½ tiempo. Dos por negra. Se cuenta: 1-y-2-y-3-y-4-y. Las 'y' van entre los tiempos."},
        {"n":"Silencio de negra","d":"1 tiempo de silencio. Tan importante como la nota — el ritmo vive tanto en lo que se toca como en lo que NO se toca."}
      ]},
      {"t":"image","src":"counting_method","caption":"Método de conteo verbal: los números en el tiempo, las 'y' entre ellos para las corcheas"},
      {"t":"tip","c":"Cuenta siempre en voz alta mientras tocas. No es una muleta — los músicos profesionales lo hacen mentalmente toda la vida. El conteo es disciplina, no debilidad."},
      {"t":"h2","c":"El metrónomo: cómo usarlo correctamente"},
      {"t":"image","src":"metronome_usage","caption":"Uso del metrónomo: el clic marca la negra, tú llenas los espacios con las subdivisiones"},
      {"t":"p","c":"El metrónomo no es un cronómetro pasivo — es un árbitro activo. Cuando tocas con metrónomo, cada vez que te adelantas o atrasas respecto al clic, el metrónomo te está informando que tienes un problema. La solución no es ignorar el problema sino practicar más lento hasta que cada nota caiga exactamente con el clic."}
    ],
    "practice": [
      {"type":"exercise","title":"Paso 1: Solo palmear — negras","illus":"rhythm_note_values","text":"60 BPM. Palmea contando en voz alta: 1–2–3–4 | 1–2–3–4. El metrónomo = cada palmada. 2 minutos.","subtitle":"Metrónomo a 60 BPM","bpm":60,"duration":120},
      {"type":"exercise","title":"Paso 2: Solo palmear — corcheas","illus":"counting_method","text":"60 BPM. Palmea el doble de rápido: 1-y–2-y–3-y–4-y. El metrónomo marca el 1, 2, 3, 4 — tú añades el 'y'. 2 minutos.","subtitle":"Subdivisión en corcheas","bpm":60,"duration":120},
      {"type":"exercise","title":"Paso 3: Sol en negras","staffNotes":[{"name":"Sol","filled":True},{"name":"Sol","filled":True},{"name":"Sol","filled":True},{"name":"Sol","filled":True}],"text":"60 BPM: Toca Sol en negras contando en voz alta. 4 Soles por compás. El sonido debe ser igual de limpio en cada nota. 2 minutos.","bpm":60,"duration":120},
      {"type":"exercise","title":"Paso 4: Sol en corcheas","staffNotes":[{"name":"Sol","filled":True},{"name":"Sol","filled":True},{"name":"Sol","filled":True},{"name":"Sol","filled":True},{"name":"Sol","filled":True},{"name":"Sol","filled":True},{"name":"Sol","filled":True},{"name":"Sol","filled":True}],"text":"60 BPM: Toca Sol en corcheas: 8 Soles por compás. Cuenta 1-y–2-y–3-y–4-y. 2 minutos.","bpm":60,"duration":120},
      {"type":"exercise","title":"Paso 5: Alterna negras y corcheas","illus":"counting_method","text":"60 BPM: 2 compases en negras → 2 compases en corcheas → repite. Sin parar. Mantenlo durante 3 minutos.","subtitle":"Transición limpia entre valores","bpm":60,"duration":180}
    ],
    "tips": [
      "El tempo más lento donde tocas perfecto vale más que el más rápido donde tocas mal.",
      "Si te pierdes con el metrónomo, no pares — busca dónde está el clic y reentra. Parar es peor.",
      "Las 'y' de las corcheas son tan importantes como los números. Si no las cuentas, pierdes la subdivisión.",
      "Un buen truco: grábate con el metrónomo y escucha. Eres mucho más honesto contigo mismo escuchando que tocando.",
      "El silencio es parte del ritmo. Practicar los silencios tan precisamente como las notas es señal de madurez musical."
    ],
    "review_questions": [
      "¿Cuántos tiempos vale cada figura: redonda, blanca, negra y corchea en un compás de 4/4?",
      "¿Cómo se cuenta un compás de 4/4 con corcheas usando el método de números y 'y'?",
      "¿Por qué el metrónomo es más útil a tempo lento que a tempo rápido al practicar?",
      "¿Qué significa que el silencio sea parte del ritmo?"
    ]
  },
  {
    "title": "Los Tres Registros",
    "slug": "los-tres-registros",
    "subtitle": "Grave, medio y agudo: domina el rango",
    "description": "El registro grave, medio y agudo del saxofón, la llave de octava y ejercicios de transición.",
    "icon": "📊",
    "level": LessonLevel.beginner,
    "category": LessonCategory.technique,
    "order_index": 7,
    "duration_minutes": 35,
    "ai_context": "Tres registros del saxofón: grave (Si♭3-Sol4), medio (Sol4-Do5), agudo (Do5 en adelante). Uso de la llave de octava.",
    "content": [
      {"t":"h1","c":"Los tres registros del saxofón"},
      {"t":"p","c":"El saxofón alto tiene un rango de aproximadamente dos octavas y media, que se dividen en tres registros con características sonoras y técnicas distintas: grave, medio y agudo. Conocer estas diferencias es fundamental para tocar con control y consistencia en todo el rango del instrumento."},
      {"t":"image","src":"register_overview","caption":"Los tres registros del saxofón en el pentagrama: grave (azul), medio (verde), agudo (rojo)"},
      {"t":"h2","c":"El registro grave (Si♭3 – Sol4)"},
      {"t":"image","src":"register_low_fingerings","caption":"Registro grave: notas desde Si♭3 hasta Sol4 con sus digitaciones"},
      {"t":"p","c":"El registro grave requiere un flujo de aire más lento y abundante, y una embocadura ligeramente más relajada. Las notas graves tienen un sonido rico y cálido pero son más difíciles de afinar y requieren más volumen de aire. Muchos principiantes las evitan inconscientemente porque son más exigentes."},
      {"t":"h2","c":"El registro medio (Sol4 – Do5)"},
      {"t":"p","c":"El registro medio es donde aprendiste tus primeras notas (Sol, La, Si). Es el más equilibrado del instrumento — ni demasiado grave ni demasiado agudo — y donde el sonido del saxofón es naturalmente más bello y fácil de controlar."},
      {"t":"h2","c":"El registro agudo y la llave de octava"},
      {"t":"image","src":"octave_key_usage","caption":"La llave de octava: ubicada en el pulgar izquierdo trasero, divide la columna de aire a la mitad"},
      {"t":"p","c":"Para pasar del registro medio al agudo se usa la llave de octava. Al presionar esta llave, el instrumento sube exactamente una octava: Sol4 se convierte en Sol5, La4 en La5, etc. Las digitaciones son idénticas — solo se añade la llave de octava."},
      {"t":"tip","c":"REGLA DE ORO: Las digitaciones del registro agudo son iguales al registro medio, más la llave de octava. No tienes que aprender digitaciones nuevas, solo añadir el pulgar trasero."}
    ],
    "practice": [
      {"type":"exercise","title":"Paso 1: Explora el registro grave","illus":"register_low_fingerings","text":"Toca lentamente Do3-Re3-Mi3-Fa3-Sol3-La3-Si3 sin metrónomo. No te preocupes por el ritmo — solo por producir sonido en cada nota. Usa más aire que en el registro medio.","subtitle":"Exploración libre"},
      {"type":"exercise","title":"Paso 2: La llave de octava","illus":"octave_key_usage","text":"Toca Sol4. Luego añade la llave de octava sin cambiar nada más: debes escuchar Sol5. Practica Sol4→Sol5→Sol4 10 veces. Luego La4→La5→La4. Luego Si4→Si5→Si4.","subtitle":"Mismo dedo + octava","duration":180},
      {"type":"scale_detect","title":"Paso 3: Sol-La-Si en los tres registros","scale":["Sol","La","Si"],"subtitle":"Registro medio — detección por micrófono"},
      {"type":"exercise","title":"Paso 4: Travesía completa","illus":"register_overview","text":"Metrónomo a 50 BPM. Toca la escala de Do mayor en el registro medio (Do4-Do5), luego inmediatamente sube al Do5 con llave de octava y continúa hasta Sol5. Baja igual. El objetivo es que no haya pausa ni cambio de sonido al cruzar los registros.","subtitle":"50 BPM — cruce de registros","bpm":50,"duration":300}
    ],
    "tips": [
      "El registro grave necesita MÁS aire, no menos. Es el error más común: soplar menos al bajar.",
      "Al pasar al registro agudo con la llave de octava, no cambies la embocadura ni la presión del aire. Solo añade el pulgar.",
      "Las notas agudas tienden a salir desafinadas hacia arriba. Relaja ligeramente la embocadura al subir.",
      "Practica los cruces de registro lentamente antes de aumentar el tempo. Un cruce limpio a 50 BPM vale más que uno sucio a 100."
    ],
    "review_questions": [
      "¿Cuáles son los tres registros del saxofón alto y cuál es su rango aproximado en notas?",
      "¿Cuál es la función de la llave de octava y cómo afecta a las digitaciones?",
      "¿Por qué el registro grave requiere más volumen de aire que el registro medio?",
      "¿Qué ajustes de embocadura se requieren al subir al registro agudo?"
    ]
  },
  {
    "title": "Afinación y Oído",
    "slug": "afinacion-y-oido",
    "subtitle": "Afina tu oído y tu instrumento",
    "description": "Afinación con el afinador, cents, ajustes de embocadura y desarrollo del oído interno.",
    "icon": "🎯",
    "level": LessonLevel.beginner,
    "category": LessonCategory.tuning,
    "order_index": 8,
    "duration_minutes": 25,
    "ai_context": "Afinación en cents, uso del afinador electrónico, ajustes de embocadura para afinar, oído interno, La 440Hz.",
    "content": [
      {"t":"h1","c":"Afinar el oído y el instrumento"},
      {"t":"p","c":"La afinación es la habilidad de producir cada nota exactamente en la frecuencia correcta. Es una habilidad que se desarrolla, no con la que se nace. Los músicos profesionales trabajan la afinación toda su carrera — no es algo que se 'termina de aprender'."},
      {"t":"image","src":"tuner_cents_display","caption":"El afinador muestra la nota detectada y la desviación en cents: izquierda = baja, derecha = alta"},
      {"t":"h2","c":"¿Qué son los cents?"},
      {"t":"p","c":"Un semitono tiene 100 cents. Estar a +10 cents significa que tu nota está 10 centésimos de semitono por encima de lo correcto — casi imperceptible para el oído no entrenado, pero medible. Los músicos profesionales trabajan para mantenerse dentro de ±5 cents."},
      {"t":"image","src":"cents_explanation","caption":"Escala de cents: 0 en el centro es afinación perfecta, ±50 es medio semitono de error"},
      {"t":"h2","c":"Cómo ajustar la afinación"},
      {"t":"parts","items":[
        {"n":"Nota alta (+cents)","d":"La nota suena por encima de lo correcto. Relaja levemente la embocadura (labio inferior), o empuja la boquilla un poco más hacia adentro del cuello."},
        {"n":"Nota baja (-cents)","d":"La nota suena por debajo. Tensa levemente la embocadura, o jala la boquilla un poco hacia afuera del cuello."},
        {"n":"Afinación global","d":"Si todas las notas están sistemáticamente altas o bajas, ajusta la posición de la boquilla en el cuello antes de tocar."}
      ]},
      {"t":"tip","c":"La afinación cambia con la temperatura. Un saxofón frío suena más bajo; uno caliente suena más alto. Calienta el instrumento soplando aire suave durante 2-3 minutos antes de afinar."}
    ],
    "practice": [
      {"type":"exercise","title":"Paso 1: Calibración inicial","illus":"tuner_cents_display","text":"Abre el afinador. Toca La (A4) sostenido durante 8 tiempos. Observa el afinador: ¿está centrado, alto o bajo? Ajusta la posición de la boquilla en el cuello hasta que La esté centrado. Esta es tu posición de referencia.","subtitle":"La referencia: A4 = 440 Hz","duration":120},
      {"type":"exercise","title":"Paso 2: Notas largas con afinador","illus":"cents_explanation","text":"Metrónomo a 50 BPM. Toca cada nota de la escala Sol-La-Si-Do5 durante 4 tiempos con el afinador activo. Para cada nota: ¿está alta, baja o centrada? Ajusta la embocadura para centrarla. Objetivo: todas las notas dentro de ±10 cents.","subtitle":"Escala con afinador — 10 minutos","bpm":50,"duration":600},
      {"type":"exercise","title":"Paso 3: Entrenamiento de oído","text":"Sin afinador: Toca Sol. Memoriza mentalmente el sonido. Toca otra nota y regresa al Sol. ¿Suena igual? Activa el afinador para verificar. Repite con La y Si. Esto desarrolla la memoria tonal — la capacidad de recordar y reproducir alturas sin referencia externa.","subtitle":"Memoria tonal — sin afinador","duration":180}
    ],
    "tips": [
      "El afinador es una herramienta de entrenamiento, no una muleta permanente. Úsalo para educar el oído, luego toca sin él.",
      "La afinación cambia cuando te cansas. Después de 20 minutos tocando, vuelve a verificar con el afinador.",
      "El La (A4) a 440 Hz es el estándar universal de afinación. Todas las orquestas del mundo se afinan a partir de este La.",
      "Las notas agudas tienden a subir y las graves a bajar. Anticipa estos patrones y compénsalos con la embocadura."
    ],
    "review_questions": [
      "¿Qué es un cent y cuántos cents tiene un semitono?",
      "Si el afinador muestra +25 cents, ¿qué significa y cómo se corrige con la embocadura?",
      "¿Por qué el instrumento suena diferente en frío versus caliente y cómo se compensa?",
      "¿Cuál es la frecuencia estándar del La de referencia (A4) y por qué es importante?"
    ]
  },
  {
    "title": "Sobreagudos: Registro Extendido",
    "slug": "sobreagudos-registro-extendido",
    "subtitle": "El registro altísimo: más allá del Fa#",
    "description": "Técnica de sobretonos y notas más allá del registro estándar del saxofón.",
    "icon": "🌟",
    "level": LessonLevel.intermediate,
    "category": LessonCategory.technique,
    "order_index": 1,
    "duration_minutes": 40,
    "ai_context": "Sobretonos, registro altissimo del saxofón, notas por encima del Fa# (F#6+), columna de aire, cuello como resonador.",
    "content": [
      {"t":"h1","c":"El registro extendido: sobreagudos"},
      {"t":"p","c":"El saxofón estándar tiene un registro de dos octavas y media, terminando en Fa#5 (o Sol5 con digitaciones alternativas). Más allá de ese punto existe el registro altissimo — notas que no existen en las digitaciones convencionales y que se producen exclusivamente por control de la columna de aire, la embocadura y la garganta."},
      {"t":"image","src":"altissimo_register","caption":"El registro altissimo: notas más allá del Sol5 hasta el Do7 y más"},
      {"t":"h2","c":"El principio de los sobretonos"},
      {"t":"p","c":"Cada nota musical es en realidad una serie de frecuencias: la fundamental más una serie de sobretonos (harmónicos) que suenan simultáneamente, más graves que la fundamental en amplitud. Al modificar la tensión de la garganta y los labios, es posible suprimir la fundamental y hacer sonar solo el sobretono, produciendo una nota que podría estar una octava, una quinta o más por encima de la digitación base."},
      {"t":"image","src":"harmonic_series","caption":"Serie armónica: los sobretonos de un La2, mostrando Do#3, Mi3, La3, Do#4..."},
      {"t":"tip","c":"Los sobretonos requieren un oído muy desarrollado. Antes de trabajar el altissimo, debes poder tocar el registro estándar completo con afinación consistente."}
    ],
    "practice": [
      {"type":"exercise","title":"Paso 1: Sobretonos básicos en Si♭","text":"Toca Si♭2 (la nota más grave del saxofón). Manteniendo exactamente la misma digitación, intenta subir el sonido modificando solo la garganta (como si dijeras 'ee' internamente en lugar de 'ah'). Deberías escuchar Si♭3 (una octava arriba). Practica hasta lograr el salto limpio.","subtitle":"Sin cambiar digitación","duration":300},
      {"type":"exercise","title":"Paso 2: Serie de sobretonos","text":"Con digitación de Si♭2: 1) Si♭2 → 2) Si♭3 (8va) → 3) Fa3 (12a) → 4) Si♭4 (15a). Cada paso requiere más tensión de garganta. No subas al siguiente hasta dominar el anterior.","subtitle":"Serie armónica completa","duration":600},
      {"type":"exercise","title":"Paso 3: Primeras notas altissimo","text":"Con las digitaciones de altissimo para Sol5, La5, Si♭5: practica cada una con el afinador activo. Son muy inestables al principio. El objetivo no es la perfección sino el primer contacto con esas frecuencias.","subtitle":"Con afinador obligatorio","duration":600}
    ],
    "tips": [
      "Los sobretonos son el ejercicio de mayor retorno en el saxofón. 10 minutos diarios durante 3 meses transforman el sonido en todo el registro.",
      "La garganta dice 'ee' para el registro agudo y 'oh' para el grave. Esta modificación es la clave del control del registro.",
      "No fuerces los sobretonos con la embocadura. El control viene de la garganta y la columna de aire, no de los labios."
    ],
    "review_questions": [
      "¿Qué es un sobretono y cómo se produce en el saxofón?",
      "¿Qué parte del cuerpo controla principalmente el acceso al registro altissimo?",
      "¿Por qué es importante dominar el registro estándar antes de trabajar el altissimo?"
    ]
  },
  {
    "title": "Escalas Pentatónicas y de Blues",
    "slug": "escalas-pentatonicas-blues",
    "subtitle": "Las escalas de la improvisación",
    "description": "Escala pentatónica mayor y menor, escala de blues, uso en la improvisación.",
    "icon": "🎸",
    "level": LessonLevel.intermediate,
    "category": LessonCategory.scales,
    "order_index": 2,
    "duration_minutes": 40,
    "ai_context": "Escala pentatónica mayor y menor, escala de blues (pentatónica menor + b5), aplicación en jazz y blues básico.",
    "content": [
      {"t":"h1","c":"Pentatónicas y blues: las escalas de la improvisación"},
      {"t":"p","c":"Si la escala mayor es el vocabulario de la música clásica, la escala pentatónica y la escala de blues son el vocabulario del jazz, el rock y la música popular. Son más fáciles de aprender que las escalas completas y suenan musicales casi de inmediato — no hay notas 'malas' en ellas."},
      {"t":"h2","c":"La escala pentatónica mayor"},
      {"t":"image","src":"pentatonic_major_staff","caption":"Escala pentatónica mayor de Do: Do-Re-Mi-Sol-La (5 notas, sin Fa ni Si)"},
      {"t":"p","c":"Pentatónica significa 'cinco tonos'. La pentatónica mayor es la escala mayor con los grados 4 y 7 eliminados. En Do: Do-Re-Mi-Sol-La. No tiene tensiones — todas las notas suenan consonantes sobre cualquier acorde mayor de la tonalidad."},
      {"t":"h2","c":"La escala pentatónica menor"},
      {"t":"image","src":"pentatonic_minor_staff","caption":"Escala pentatónica menor de La: La-Do-Re-Mi-Sol (relativa de la pentatónica mayor de Do)"},
      {"t":"p","c":"La pentatónica menor de La usa exactamente las mismas notas que la pentatónica mayor de Do (Do-Re-Mi-Sol-La), pero empezando desde La. Son escalas relativas, igual que en el sistema mayor-menor."},
      {"t":"h2","c":"La escala de blues"},
      {"t":"image","src":"blues_scale_staff","caption":"Escala de blues de La: La-Do-Re-Re#-Mi-Sol — la pentatónica menor con el Re# añadido"},
      {"t":"p","c":"La escala de blues es la pentatónica menor con una nota adicional: el b5 (quinta disminuida), también llamada la 'blue note'. En La minor: La-Do-Re-Re#-Mi-Sol. Esa nota extra (Re#) es lo que le da el carácter expresivo y tenso del blues."},
      {"t":"tip","c":"La blue note (Re# en La blues) debe tocarse con expresión — un poco bends, vibrato, o deslizándose hacia ella desde abajo. No la toques mecánicamente o perderá su magia."}
    ],
    "practice": [
      {"type":"exercise","title":"Paso 1: Pentatónica mayor de Sol","illus":"pentatonic_major_staff","text":"Toca Sol-La-Si-Re-Mi-Sol (pentatónica mayor de Sol). Sube y baja 5 veces a 60 BPM. Memoriza el patrón de digitaciones.","subtitle":"Sol pentatónica mayor","bpm":60,"duration":180},
      {"type":"scale_detect","title":"Paso 2: Detecta la pentatónica","scale":["Sol","La","Si","Re5","Mi5"],"subtitle":"Sol pentatónica mayor — micrófono"},
      {"type":"exercise","title":"Paso 3: Escala de blues de Sol","illus":"blues_scale_staff","text":"Sol-Si♭-Do-Do#-Re-Fa-Sol. Nota especialmente el Do# (blue note). Tócala con un pequeño deslizamiento desde abajo. 5 repeticiones a 70 BPM.","subtitle":"Blues scale — Sol","bpm":70,"duration":240},
      {"type":"exercise","title":"Paso 4: Improvisación libre","text":"Con el metrónomo a 60 BPM, improvisa libremente usando solo las notas de la pentatónica menor de Sol (Sol-Si♭-Do-Re-Fa). No hay notas incorrectas — todas suenan bien. El objetivo es hacer música, no patrones. 3 minutos.","subtitle":"Tu primera improvisación","bpm":60,"duration":180}
    ],
    "tips": [
      "La pentatónica menor de Sol tiene las mismas notas que la pentatónica mayor de Si♭. Aprende una y tienes dos.",
      "La blue note no se toca igual que las demás. Deslizarse hacia ella, hacer vibrato en ella, o salir de ella con un bend la hace cobrar vida.",
      "En el blues y el jazz, tocar 'fuera' brevemente y resolver hacia una nota estable es una técnica, no un error.",
      "Practica las pentatónicas en todas las tonalidades. Empieza con Sol, Re y La — las más comunes en jazz."
    ],
    "review_questions": [
      "¿Cuántas notas tiene la escala pentatónica y cuáles se eliminan de la escala mayor para obtenerla?",
      "¿Qué es la 'blue note' y dónde se ubica en la escala de blues de La menor?",
      "¿Cuál es la relación entre la pentatónica mayor de Do y la pentatónica menor de La?",
      "¿Por qué la escala pentatónica es ideal para comenzar a improvisar?"
    ]
  },
  {
    "title": "Jazz y Blues: Primeros Pasos",
    "slug": "jazz-blues-primeros-pasos",
    "subtitle": "Swing, blues e improvisación básica",
    "description": "Feel del swing, blues de 12 compases, fraseo jazzístico y primeros patrones de improvisación.",
    "icon": "🎺",
    "level": LessonLevel.intermediate,
    "category": LessonCategory.repertoire,
    "order_index": 3,
    "duration_minutes": 45,
    "ai_context": "Feel del swing, blues de 12 compases en Sol, escala de blues aplicada, fraseo jazzístico, articulación del jazz.",
    "content": [
      {"t":"h1","c":"Jazz y blues: entrando al idioma"},
      {"t":"p","c":"El jazz no es solo un estilo musical — es un lenguaje. Como cualquier idioma, tiene su gramática (la armonía), su vocabulario (los patrones melódicos) y su acento (el swing). Aprender jazz es aprender a comunicarse en ese idioma, y como todo idioma, se aprende escuchando antes que hablando."},
      {"t":"h2","c":"El swing: el corazón del jazz"},
      {"t":"image","src":"swing_feel_diagram","caption":"Swing vs. corcheas rectas: las corcheas de swing son largas-cortas (relación 2:1), no iguales"},
      {"t":"p","c":"El swing es la forma particular en que se tocan las corcheas en el jazz. En lugar de corcheas rectas (iguales), el swing las toca en una proporción aproximada de 2:1: la primera corchea dura el doble que la segunda. Esto crea el balanceo característico del jazz."},
      {"t":"h2","c":"El blues de 12 compases"},
      {"t":"image","src":"blues_12_bar_chart","caption":"Progresión de blues de 12 compases en Sol: I-IV-V con los acordes G7-C7-D7"},
      {"t":"p","c":"El blues de 12 compases es la progresión armónica más fundamental del jazz y el blues. En Sol: 4 compases de G7, 2 de C7, 2 de G7, 1 de D7, 1 de C7, 2 de G7. Esta progresión se repite indefinidamente durante la improvisación."},
      {"t":"tip","c":"ESCUCHA ANTES DE TOCAR: Busca 'C Jam Blues - Duke Ellington' o 'Now's the Time - Charlie Parker'. Escúchalos 10 veces antes de intentar improvisar. El jazz se aprende escuchando."}
    ],
    "practice": [
      {"type":"exercise","title":"Paso 1: Swing feel — palmear","illus":"swing_feel_diagram","text":"Con metrónomo a 80 BPM: palmea el swing. Cada tiempo está dividido en LARGO-corto, no igual-igual. Cuenta: 1-uh-2-uh-3-uh-4-uh (donde 'uh' es corto). 3 minutos.","subtitle":"Swing a 80 BPM","bpm":80,"duration":180},
      {"type":"exercise","title":"Paso 2: C Jam Blues — el tema","illus":"blues_12_bar_chart","text":"El tema del C Jam Blues de Ellington tiene solo 2 notas: Do y Sol. Toca: Do(8) - Sol(1) - Do(4) sobre el blues de 12 compases. Usa swing feel y articulación de jazz (las notas cortas son muy cortas, las largas bien sostenidas).","subtitle":"2 notas, infinitas posibilidades","bpm":80,"duration":300},
      {"type":"scale_detect","title":"Paso 3: Pentatónica de Sol en swing","scale":["Sol","La","Si","Re5","Mi5"],"subtitle":"Con feel de swing"},
      {"type":"exercise","title":"Paso 4: Improvisación sobre el blues","text":"Con backing track de blues en Sol a 80 BPM (usa el asistente para encontrar uno en YouTube). Improvisa usando solo la pentatónica menor de Sol. Deja espacios — en el jazz, los silencios hablan. 5 minutos.","subtitle":"Tu primera improvisación en jazz","bpm":80,"duration":300}
    ],
    "tips": [
      "El swing no se explica del todo, se absorbe escuchando. Escucha jazz todos los días, aunque sea de fondo.",
      "En el jazz, la articulación lo es todo. Una nota corta es MUY corta. Una nota larga, sostenida. No hay términos medios.",
      "Los mejores solos de jazz están llenos de silencios. Tocar menos pero con intención es más musical que tocar mucho.",
      "Imita fraseos de grabaciones que te gusten. El 'robo' en el jazz se llama 'aprendizaje por imitación' y es completamente normal.",
      "El blues de 12 compases en todas sus variantes es la base de más del 50% del repertorio de jazz estándar."
    ],
    "review_questions": [
      "¿Qué diferencia hay entre las corcheas rectas y las corcheas de swing?",
      "¿Cuál es la progresión de acordes del blues de 12 compases en Sol?",
      "¿Por qué se recomienda escuchar jazz antes de intentar improvisarlo?",
      "¿Qué escala usarías para improvisar sobre un blues de 12 compases en Sol?"
    ]
  }
]


async def seed():
    db = SessionLocal()
    created = skipped = 0

    # Drop and recreate lessons table to start fresh
    print("\n🎷 Sembrando 11 lecciones completas...\n")

    # Delete existing lessons
    db.query(Lesson).delete()
    db.commit()

    for data in LESSONS:
        lesson = Lesson(
            title=data["title"],
            slug=data["slug"],
            subtitle=data.get("subtitle"),
            description=data.get("description"),
            icon=data.get("icon"),
            ai_context=data.get("ai_context"),
            content=data.get("content"),
            practice=data.get("practice"),
            tips=data.get("tips"),
            review_questions=data.get("review_questions"),
            level=data["level"],
            category=data["category"],
            order_index=data["order_index"],
            duration_minutes=data["duration_minutes"],
            is_published=True,
        )
        db.add(lesson)
        db.commit()
        created += 1
        print(f"  ✅ {data['title']}")

    db.close()
    print(f"\n✅ Listo. {created} lecciones creadas.\n")


if __name__ == "__main__":
    asyncio.run(seed())


# ── Seed de partituras ────────────────────────────────────────────────────────
async def seed_sheets():
    from models.sheet import Sheet, SheetDifficulty
    db = SessionLocal()
    if db.query(Sheet).count() > 0:
        db.close()
        return

    sheets = [
        Sheet(title="Autumn Leaves", composer="Joseph Kosma", year=1945, genre="Jazz",
              key_written="Mi menor (escrito)", duration="3–4 min",
              description="El standard de jazz más interpretado del mundo. Progresión ii-V-I en Sol menor.",
              tips="Practica la melodía sin swing primero. El cambio Am7♭5–D7–Gm es el núcleo armónico.",
              chords="Am7♭5–D7–Gm–Cm7–F7–B♭maj7–E♭maj7", difficulty=SheetDifficulty.intermediate, color="#c8922a"),
        Sheet(title="All of Me", composer="Marks / Simons", year=1931, genre="Jazz",
              key_written="Do Mayor", duration="3 min",
              description="Standard accesible con melodía cantable. Ideal para primera improvisación en Do mayor.",
              tips="La melodía es muy cantable. Perfecta para aplicar la escala de blues de Do.",
              chords="Cmaj7–E7–A7–Dm–E7–Am–D7–G7–Cmaj7", difficulty=SheetDifficulty.beginner, color="#c8922a"),
        Sheet(title="C Jam Blues", composer="Duke Ellington", year=1942, genre="Jazz / Blues",
              key_written="Do Mayor", duration="3 min",
              description="Blues de 12 compases en Do. El tema original usa solo dos notas: Do y Sol.",
              tips="Tema: solo Do y Sol. Improvisa luego con la escala de blues de Do.",
              chords="C7 (4c)–F7 (2c)–C7 (2c)–G7–F7–C7–G7", difficulty=SheetDifficulty.beginner, color="#c8922a"),
        Sheet(title="Gymnopédie No. 1", composer="Erik Satie", year=1888, genre="Clásico",
              key_written="Re Mayor", duration="3–4 min",
              description="Pieza lenta e introspectiva. Ideal para desarrollar el fraseo y el control dinámico.",
              tips="Fraseo largo y continuo. Usa el vibrato con mucha sutileza.", color="#7a5a9a",
              difficulty=SheetDifficulty.intermediate),
        Sheet(title="Canon en Re", composer="Johann Pachelbel", year=1680, genre="Clásico",
              key_written="Re Mayor", duration="4–5 min",
              description="Progresión armónica fundamental de la música occidental.",
              tips="La progresión D–A–Bm–F#m–G–D–G–A se repite. Memorizarla te abre muchas puertas.",
              color="#7a5a9a", difficulty=SheetDifficulty.beginner),
        Sheet(title="St. James Infirmary", composer="Traditional", year=1920, genre="Blues",
              key_written="Mi menor (escrito)", duration="3 min",
              description="Blues lento y expresivo. Introduce el feeling del blues y el vibrato en notas largas.",
              tips="Toca lento. Cada nota debe tener peso emocional. Usa el vibrato al final de las notas largas.",
              color="#a05020", difficulty=SheetDifficulty.beginner),
        Sheet(title="Summertime", composer="George Gershwin", year=1935, genre="Jazz",
              key_written="La menor (escrito)", duration="3–4 min",
              description="Una de las melodías más conocidas del repertorio americano. Perfecta para trabajar el vibrato y el legato.",
              tips="No apures la melodía. Cada frase necesita aire y espacio. Usa el vibrato en las notas largas.",
              chords="Am–E7–Am–Am–E7–Am–C7–B7–E7–Am", color="#c8922a", difficulty=SheetDifficulty.intermediate),
        Sheet(title="Fly Me to the Moon", composer="Bart Howard", year=1954, genre="Jazz",
              key_written="Do Mayor", duration="3 min",
              description="Standard de jazz con progresión de ii-V-I muy clara. Ideal para trabajar la articulación del swing.",
              tips="Articula las corcheas con swing: larga-corta. Las notas de acorde suenan mejor que las de paso al improvisar.",
              chords="Am7–Dm7–G7–Cmaj7–Fmaj7–Bm7♭5–E7–Am7", color="#c8922a", difficulty=SheetDifficulty.beginner),
        Sheet(title="Misty", composer="Erroll Garner", year=1954, genre="Jazz",
              key_written="Mi♭ Mayor (escrito)", duration="3–4 min",
              description="Balada de jazz con una de las melodías más bellas del repertorio. Excelente para trabajar el control del sonido.",
              tips="Control total del aire en cada frase. Las notas largas son oportunidad para mostrar el vibrato.",
              chords="E♭maj7–B♭m7–E♭7–A♭maj7–A♭m7–D♭7–E♭maj7–Cm7–Fm7–B♭7",
              color="#c8922a", difficulty=SheetDifficulty.intermediate),
        Sheet(title="Vals Venezolano No. 2", composer="Antonio Lauro", year=1950, genre="Clásico / Latinoamérica",
              key_written="Re Mayor", duration="3 min",
              description="Vals venezolano adaptado para saxofón. Introduce el compás de 3/4 y el carácter danzante.",
              tips="El acento del vals va en el primer tiempo. Toca con ligereza en los tiempos 2 y 3.",
              color="#3a7a5a", difficulty=SheetDifficulty.intermediate),
        Sheet(title="Blue Bossa", composer="Kenny Dorham", year=1963, genre="Jazz / Bossa Nova",
              key_written="Do menor (escrito)", duration="4 min",
              description="Introducción al jazz-bossa. Modula entre Do menor y Re♭ mayor. Primer contacto con el ritmo de bossa nova.",
              tips="El ritmo de bossa es suave y cíclico. Practica el patrón rítmico por separado antes de añadir la melodía.",
              chords="Cm7–Fm7–Dm7♭5–G7–Cm7–E♭m7–A♭7–D♭maj7–Dm7♭5–G7–Cmaj7",
              color="#c8922a", difficulty=SheetDifficulty.intermediate),
    ]
    for s in sheets:
        db.add(s)
    db.commit()
    db.close()
    print(f"  ✅ {len(sheets)} partituras sembradas.")


if __name__ == "__main__":
    async def run_all():
        await seed()
        await seed_sheets()
    asyncio.run(run_all())
