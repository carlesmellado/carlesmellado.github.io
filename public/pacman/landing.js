/**
 * Showcase Landing Page Logic & Multilingual Internationalization (CA / ES / EN)
 */

const i18n = {
  ca: {
    nav_methodology: "Metodologia SDD",
    nav_specs: "Hardware & Model",
    nav_comparison: "1-Shot vs SDD",
    nav_artifacts: "Artefactes OpenSpec",
    nav_play: "Jugar Arcade",
    
    badge_dgx: "IA Local · DGX Spark",
    badge_qwen: "Model · Qwen 3.8 Flash Next",
    badge_apache: "Llicència · Apache 2.0",
    badge_sdd: "Metodologia · SDD OpenSpec",
    badge_hitl: "Supervisió · Human-in-the-Loop",

    hero_title_1: "Com s'ha recreat el Pac-Man de 1980 amb ",
    hero_title_glow: "IA Local & SDD",
    hero_lead: "Oblida't de generar codi d'un sol cop («one-shot»). Aquest projecte replica el 100% de la màquina arcade original de 1980 executant Qwen 3.8 Flash Next en infraestructura DGX Spark mitjançant desenvolupament guiat per especificacions (Spec-Driven Development), un estricte flux Human-in-the-Loop i múltiples iteracions d'enginyeria.",
    btn_play_cabinet: "Provar a la Cabina",
    btn_view_sdd: "Explorar Flux SDD",
    btn_fullscreen: "Pantalla Completa",

    cabinet_status: "EMULACIÓ VIVA",
    cabinet_crt: "Filtre CRT",
    cabinet_autopilot: "Mode Autopilot (B)",
    cabinet_sound: "Activar So (Espai)",
    cabinet_hint: "Controls: Fletxes / WASD moviment · ESPAI pausar/desmutar · ENTER iniciar · B pilot automàtic",

    metric_fidelity: "100%",
    metric_fidelity_label: "Fidelitat Arcade Namco 1980",
    metric_iterations: "Multi-pas",
    metric_iterations_label: "Iteracions vs 1-Shot cec",
    metric_deps: "0 Deps",
    metric_deps_label: "TypeScript pur & Web Audio",
    metric_license: "Apache 2.0",
    metric_license_label: "Codi obert i reproduïble",

    sdd_section_tag: "ENGINYERIA DE PRECISIÓ",
    sdd_section_title: "El Cicle Spec-Driven Development (SDD)",
    sdd_section_desc: "L'enginyeria de software amb IA no consisteix a demanar 'fes-me un pacman' i resar. Es basa en contractes formals, especificacions d'arquitectura, desglossament atòmic de tasques, supervisió Human-in-the-Loop i validació sistemàtica pas a pas.",

    step1_title: "1. Recerca Profunda a la Xarxa & Enginyeria Inversa",
    step1_desc: "Extracció i formalització de la lògica de la ROM original de 1980 de Namco: resolució nativa (224x288), matriu de rajoles 28x36 @ 8x8px, vectors de persecució dels 4 fantasmes (Blinky, Pinky, Inky, Clyde), corba d'acceleració Cruise Elroy i el cèlebre bug d'overflow de Pinky/Inky en gir cap a DALT.",
    
    step2_title: "2. Creació del Harness de SDD amb OpenSpec",
    step2_desc: "Configuració de l'entorn de governança i límits del projecte a openspec/config.yaml. Definició de regles per a propostes de canvi (<500 paraules), tasques atòmiques de màxim 2 hores d'execució i protocols d'arxivament d'especificacions.",

    step3_title: "3. Disseny d'Artefactes & Pla de Tasques",
    step3_desc: "Redacció formal dels documents rectores: spec.md (especificació mestra de maquinària, taules de velocitat i àudio sintetitzat), proposal.md (justificació del canvi), design.md (decisions d'arquitectura decoupled) i tasks.md (tasques ordenades per dependències).",

    step4_title: "4. Execució Iterativa Multi-Fase",
    step4_desc: "El model local Qwen 3.8 Flash Next no genera el projecte d'una sola tirada. Executa iterativament fase per fase: Constants & Tipus → Matriu de Xarxa & Col·lisions → Màquines d'estat de fantasmes & Acumulador sub-pixel → Sintetitzadors Web Audio API procedimentals → Doble buffer Canvas 60 FPS.",

    step5_title: "5. Verificació Rigorosa & Bateria de Proves",
    step5_desc: "Comprovació visual i lògica in-browser: verificació de l'acumulador de gir abans de la cantonada (pre-turn buffer), canvis de fase Scatter/Chase cada 7s/20s amb gir obligatori de 180°, persistència de puntuació a localStorage i prova de doble línia continua del laberint.",

    specs_section_tag: "INFRAESTRUCTURA & LLICÈNCIA",
    specs_section_title: "Components Tecnològics Clau",
    specs_section_desc: "Desenvolupament 100% autònom, privat i d'alt rendiment en maquinari local d'última generació sota governança humana.",

    card_dgx_title: "NVIDIA DGX Spark",
    card_dgx_desc: "Computació IA local d'alt rendiment. Zero dependències d'APIs externes al núvol, privadesa total de dades i mínima latència d'inferència per token.",
    card_dgx_sub: "Maquinari Local Dedicat",

    card_qwen_title: "Qwen 3.8 Flash Next",
    card_qwen_desc: "Model d'avantguarda per a tasques d'enginyeria, generació de codi rígidament estructurat, comprensió d'algorismes matemàtics i respecte estricte de tipats TypeScript.",
    card_qwen_sub: "Raonament & Codi Estructurat",

    card_apache_title: "Llicència Apache 2.0",
    card_apache_desc: "Llicència de programari lliure permissiva que atorga plens drets per a ús, modificació, distribució i integració comercial del motor desenvolupat.",
    card_apache_sub: "Codi Obert & Transparent",

    card_sdd_title: "Harness OpenSpec",
    card_sdd_desc: "Metodologia que impedeix al model al·lucinar codi sense context previ. Exigeix proposta, especificació, revisió de disseny i tasques atòmiques verificables.",
    card_sdd_sub: "Governança Spec-Driven",

    card_hitl_title: "Human-in-the-Loop",
    card_hitl_desc: "L'arquitecte humà dirigeix, valida les propostes d'OpenSpec, audita el codi i verifica el comportament en cada cicle. La IA és l'eina d'execució; l'enginyer humà manté el control absolut.",
    card_hitl_sub: "Governança & Criteri Humà",

    comp_section_tag: "ANÀLISI COMPARATIU",
    comp_section_title: "Per què 1-Shot Fracassa i SDD Triomfa",
    comp_section_desc: "Un 'prompt' ingenu genera un joc d'aspecte superficial però trencat. SDD construeix un motor d'arcade amb precisió de rellotgeria.",

    comp_col_feature: "Característica Tècnica",
    comp_col_oneshot: "Prompting 1-Shot Tradicional",
    comp_col_sdd: "SDD Iteratiu (Aquest Projecte)",

    comp_f1: "Comportament Fantasmes",
    comp_f1_bad: "Aleatori o persecució simple Manhattan.",
    comp_f1_good: "Vectors autèntics 1980 (Elroy, Pinky offset bug, Clyde scatter 8-tiles).",

    comp_f2: "Moviment & Cantons",
    comp_f2_bad: "Bloqueig en xarxa tosca; s'encalla als girs.",
    comp_f2_good: "Acumulador sub-pixel amb buffer de pre-gir de 3-4px.",

    comp_f3: "Àudio & Efectes",
    comp_f3_bad: "Arxius MP3 trencats o silenci absolut.",
    comp_f3_good: "Sintetitzadors procedimentals purs Web Audio (sense fitxers externs).",

    comp_f4: "Renderitzat del Laberint",
    comp_f4_bad: "Línies discontínues o matriu inventada.",
    comp_f4_good: "Matriu ROM 28x36, dobles línies blaves i offscreen canvas cache.",

    comp_f5: "Control de Bugs & Deute",
    comp_f5_bad: "Monòlit inabastable; qualsevol canvi trenca tot.",
    comp_f5_good: "Tasques atòmiques de 2h, commits nets i specs modulars.",

    comp_f6: "Supervisió & Control",
    comp_f6_bad: "Autonomia cega sense supervisió; errors silenciosos acumulats.",
    comp_f6_good: "Human-in-the-Loop permanent; revisió i aprovació de cada pas.",

    art_section_tag: "EVIDÈNCIA TÈCNICA",
    art_section_title: "Explorador d'Artefactes Reals",
    art_section_desc: "Aquests són fragments reals generats durant el cicle de desenvolupament a la carpeta openspec/.",

    footer_credits: "Pac-Man 1980 Arcade Replica · Enginyeria guiada per especificacions (SDD) amb IA local DGX Spark & Qwen 3.8 Flash Next sota llicència Apache 2.0.",
    footer_live_url: "Instància Local: http://192.168.1.152:8080/",

    art_proposal: `# Proposta de Canvi: Laberint i Renderitzat Arcade 1980 100% Fidel

## Motivació
La implementació inicial dibuixava una xarxa de parets simplificada amb desviacions topològiques
respecte a la màquina arcade original de Namco de 1980. Per aconseguir una fidelitat del 100%,
la matriu del laberint, les coordenades de generació d'entitats i la geometria del canvas han
de coincidir amb l'especificació exacta de la ROM original de Namco.

## Què Canvia
- Matriu Exacta de la ROM: Actualització de MAZE_LAYOUT per reproduir fidelment la matriu de
  rajoles 28x36 de la ROM de 1980 (incloent la barrera en T superior, el recompte autèntic
  de 240 boles normals + 4 energitzadors i totes les interseccions de passadissos).
- Aparició Autèntica de Pac-Man: Reubicació de les coordenades inicials de Pac-Man a la fila 26.
- Renderitzat de Parets de Doble Línia Arrodonida: Actualització del renderitzador per traçar
  vores blaves de doble línia amb arcs suaus de 4px en lloc de cantonades angulars a 90 graus.`,

    art_design: `# Disseny Tècnic: Laberint i Renderitzat Arcade 1980 100% Fidel

## 1. Context i Abast
Aquest document de disseny detalla les especificacions d'enginyeria necessàries per portar
la disposició del laberint i el renderitzat visual del motor de Pac-Man a una fidelitat
bit a bit del 100% amb el maquinari original de la cabina arcade de Namco de 1980.

## 2. Decisions d'Arquitectura i Geometria
- Topologia de Xarxa de Rajoles 28x36: Cada rajola és estrictament de 8x8 px, produint una
  resolució nativa de 224x288 px.
- Desplaçament de Parets i Curvatura d'Arc Autèntica: Les parets no es dibuixen com a rectangles
  plens genèrics, sinó com a vectors continus de doble línia amb ràdios de cantonada de 4px.
- Memòria Cau de Parets Fora de Pantalla (Offscreen Cache): Pre-renderitzat de les parets
  estàtiques en un HTMLCanvasElement fora de pantalla un sol cop en iniciar, eliminant el
  recalculat de rajoles per fotograma a 60 FPS.`,

    art_tasks: `# TASQUES: Motor Arcade Pac-Man 1980 100% Fidel

## Fase 1: Especificacions, Matemàtiques i Contractes
- [x] Tasca 1.1: Document d'Especificació Mestra
- [x] Tasca 1.2: Arquitectura de Constants i Tipus

## Fase 2: Geometria del Món i Xarxa
- [x] Tasca 2.1: Tilemap i Matriu de Col·lisions
- [x] Tasca 2.2: Interseccions i Regles de Gir Prohibit (sense gir DALT sobre la casa de fantasmes)

## Fase 3: Entitats Principals i Motor de Moviment
- [x] Tasca 3.1: Moviment Sub-píxel i Acumulador de Cantonades
- [x] Tasca 3.2: IA Determinista de Fantasmes (Blinky, Pinky, Inky, Clyde)
- [x] Tasca 3.3: Màquina d'Estats d'Onades Globals (Dispersió 7s / Persecució 20s)

## Fase 4: Síntesi d'Àudio i Motor de Renderitzat
- [x] Tasca 4.1: Sintetitzadors Procedimentals Web Audio API
- [x] Tasca 4.2: Renderitzador de Píxels Canvas 224x288 i Memòria Cau Offscreen
- [x] Tasca 4.3: Mode Demostració Autopilot

## Fase 5: Verificació i Assegurament de la Qualitat
- [x] Tasca 5.1: Verificació en Navegador del Joc en Execució
- [x] Tasca 5.2: Verificació de Precisió d'Objectius de la IA dels Fantasmes
- [x] Tasca 5.3: Puntuació, Cascada i Persistència de Rècords a localStorage
- [x] Tasca 5.4: Animació de Superació de Nivell i Cicle de Progressió`,

    art_constants: `// src/constants/index.ts (Fragment d'especificació tècnica)
export const CANVAS_WIDTH = 224;
export const CANVAS_HEIGHT = 288;
export const TILE_SIZE = 8;
export const GRID_COLS = 28;
export const GRID_ROWS = 36;

// Velocitats autèntiques (Nivell 1 base en px/fotograma a 60 FPS)
export const PACMAN_BASE_SPEED = 1.0;
export const GHOST_BASE_SPEED = 0.95;
export const GHOST_FRIGHTENED_SPEED = 0.50;
export const GHOST_TUNNEL_SPEED = 0.40;
export const BLINKY_ELROY1_SPEED = 1.00;
export const BLINKY_ELROY2_SPEED = 1.05;`
  },
  es: {
    nav_methodology: "Metodología SDD",
    nav_specs: "Hardware y Modelo",
    nav_comparison: "1-Shot vs SDD",
    nav_artifacts: "Artefactos OpenSpec",
    nav_play: "Jugar Arcade",

    badge_dgx: "IA Local · DGX Spark",
    badge_qwen: "Modelo · Qwen 3.8 Flash Next",
    badge_apache: "Licencia · Apache 2.0",
    badge_sdd: "Metodología · SDD OpenSpec",
    badge_hitl: "Supervisión · Human-in-the-Loop",

    hero_title_1: "Cómo se ha recreado el Pac-Man de 1980 con ",
    hero_title_glow: "IA Local y SDD",
    hero_lead: "Olvídate de generar código de un solo intento («one-shot»). Este proyecto replica el 100% de la máquina arcade original de 1980 ejecutando Qwen 3.8 Flash Next en infraestructura DGX Spark mediante desarrollo guiado por especificaciones (Spec-Driven Development), estricta supervisión Human-in-the-Loop y múltiples iteraciones de ingeniería.",
    btn_play_cabinet: "Probar en Cabina",
    btn_view_sdd: "Explorar Flujo SDD",
    btn_fullscreen: "Pantalla Completa",

    cabinet_status: "EMULACIÓN VIVA",
    cabinet_crt: "Filtro CRT",
    cabinet_autopilot: "Modo Piloto Automático (B)",
    cabinet_sound: "Activar Sonido (Espacio)",
    cabinet_hint: "Controles: Flechas / WASD mover · ESPACIO pausar/activar sonido · ENTER iniciar · B piloto automático",

    metric_fidelity: "100%",
    metric_fidelity_label: "Fidelidad Arcade Namco 1980",
    metric_iterations: "Multi-paso",
    metric_iterations_label: "Iteraciones vs 1-Shot ciego",
    metric_deps: "0 Deps",
    metric_deps_label: "TypeScript puro y Web Audio",
    metric_license: "Apache 2.0",
    metric_license_label: "Código abierto y reproducible",

    sdd_section_tag: "INGENIERÍA DE PRECISIÓN",
    sdd_section_title: "El Ciclo Spec-Driven Development (SDD)",
    sdd_section_desc: "La ingeniería de software con IA no consiste en pedir 'hazme un pacman' y rezar. Se fundamenta en contratos formales, especificaciones de arquitectura, desglose atómico de tareas, supervisión Human-in-the-Loop y validación sistemática paso a paso.",

    step1_title: "1. Investigación Profunda en la Red e Ingeniería Inversa",
    step1_desc: "Extracción y formalización de la lógica de la ROM original de 1980 de Namco: resolución nativa (224x288), matriz de casillas 28x36 @ 8x8px, vectores de persecución de los 4 fantasmas (Blinky, Pinky, Inky, Clyde), curva de aceleración Cruise Elroy y el célebre fallo de desbordamiento de Pinky/Inky en giro hacia ARRIBA.",

    step2_title: "2. Creación del Entorno SDD con OpenSpec",
    step2_desc: "Configuración del entorno de gobernanza y límites del proyecto en openspec/config.yaml. Definición de reglas para propuestas de cambio (<500 palabras), tareas atómicas de máximo 2 horas de ejecución y protocolos de archivado de especificaciones.",

    step3_title: "3. Diseño de Artefactos y Plan de Tareas",
    step3_desc: "Redacción formal de los documentos directores: spec.md (especificación maestra de hardware, tablas de velocidad y audio sintetizado), proposal.md (justificación del cambio), design.md (decisiones de arquitectura desacoplada) y tasks.md (tareas ordenadas por dependencias).",

    step4_title: "4. Ejecución Iterativa Multi-Fase",
    step4_desc: "El modelo local Qwen 3.8 Flash Next no genera el proyecto de golpe. Ejecuta iterativamente fase por fase: Constantes y Tipos → Matriz de Cuadrícula y Colisiones → Máquinas de estado de fantasmas y Acumulador sub-píxel → Sintetizadores procedimentales Web Audio API → Doble búfer Canvas a 60 FPS.",

    step5_title: "5. Verificación Rigurosa y Batería de Pruebas",
    step5_desc: "Comprobación visual y lógica en navegador: verificación del acumulador de giro previo a esquinas (búfer de 3-4px), transiciones Dispersión/Persecución cada 7s/20s con inversión obligatoria de 180°, persistencia de récords en localStorage y prueba de doble línea continua del laberinto.",

    specs_section_tag: "INFRAESTRUCTURA Y LICENCIA",
    specs_section_title: "Componentes Tecnológicos Clave",
    specs_section_desc: "Desarrollo 100% autónomo, privado y de alto rendimiento en hardware local de última generación bajo gobernanza humana.",

    card_dgx_title: "NVIDIA DGX Spark",
    card_dgx_desc: "Computación de IA local de alto rendimiento. Cero dependencias de APIs externas en la nube, privacidad total de la propiedad intelectual y mínima latencia de inferencia.",
    card_dgx_sub: "Hardware Local Dedicado",

    card_qwen_title: "Qwen 3.8 Flash Next",
    card_qwen_desc: "Modelo de vanguardia para tareas de ingeniería, generación de código rígidamente estructurado, comprensión de algoritmos matemáticos y respeto estricto de tipado TypeScript.",
    card_qwen_sub: "Razonamiento y Código Estructurado",

    card_apache_title: "Licencia Apache 2.0",
    card_apache_desc: "Licencia de software libre permisiva que otorga plenos derechos para uso, modificación, distribución e integración comercial del motor desarrollado.",
    card_apache_sub: "Código Abierto y Transparente",

    card_sdd_title: "Entorno OpenSpec",
    card_sdd_desc: "Metodología que impide al modelo alucinar código sin contexto previo. Exige propuesta, especificación, revisión de diseño y tareas atómicas verificables.",
    card_sdd_sub: "Gobernanza Spec-Driven",

    card_hitl_title: "Human-in-the-Loop",
    card_hitl_desc: "El arquitecto humano dirige la estrategia, valida las propuestas de OpenSpec, audita el código y verifica el comportamiento en cada ciclo. La IA es la herramienta de ejecución; el criterio humano mantiene el control absoluto.",
    card_hitl_sub: "Gobernanza y Criterio Humano",

    comp_section_tag: "ANÁLISIS COMPARATIVO",
    comp_section_title: "Por Qué 1-Shot Fracasa y SDD Triunfa",
    comp_section_desc: "Un 'prompt' ingenuo genera un juego superficial pero defectuoso. SDD construye un motor arcade con precisión milimétrica.",

    comp_col_feature: "Característica Técnica",
    comp_col_oneshot: "Prompting 1-Shot Tradicional",
    comp_col_sdd: "SDD Iterativo (Este Proyecto)",

    comp_f1: "Comportamiento Fantasmas",
    comp_f1_bad: "Aleatorio o persecución simple Manhattan.",
    comp_f1_good: "Vectores auténticos 1980 (curvas Elroy, bug offset Pinky, dispersión Clyde).",

    comp_f2: "Movimiento y Giros",
    comp_f2_bad: "Bloqueo rígido en cuadrícula; se atasca al girar.",
    comp_f2_good: "Acumulador sub-píxel con búfer de pre-giro de 3-4px.",

    comp_f3: "Audio y Efectos",
    comp_f3_bad: "Archivos MP3 rotos o silencio absoluto.",
    comp_f3_good: "Sintetizadores procedimentales puros Web Audio API (cero recursos externos).",

    comp_f4: "Renderizado del Laberinto",
    comp_f4_bad: "Líneas discontinuas o disposición inventada.",
    comp_f4_good: "Matriz ROM 28x36, líneas dobles continuas y caché offscreen.",

    comp_f5: "Control de Errores y Deuda",
    comp_f5_bad: "Monolito inabarcable; cualquier cambio lo rompe todo.",
    comp_f5_good: "Tareas atómicas de 2h, commits limpios y especificaciones modulares.",

    comp_f6: "Supervisión y Control",
    comp_f6_bad: "Autonomía ciega sin supervisión; acumulación de fallos silenciosos.",
    comp_f6_good: "Human-in-the-Loop permanente; revisión y aprobación de cada paso.",

    art_section_tag: "EVIDENCIA TÉCNICA",
    art_section_title: "Explorador de Artefactos Reales",
    art_section_desc: "Estos son fragmentos reales generados durante el ciclo de desarrollo en la carpeta openspec/.",

    footer_credits: "Pac-Man 1980 Arcade Replica · Ingeniería guiada por especificaciones (SDD) con IA local DGX Spark y Qwen 3.8 Flash Next bajo licencia Apache 2.0.",
    footer_live_url: "Instancia Local: http://192.168.1.152:8080/",

    art_proposal: `# Propuesta de Cambio: Laberinto y Renderizado Arcade 1980 100% Fiel

## Motivación
La implementación inicial renderizaba una cuadrícula de paredes simplificada con desviaciones
topológicas respecto a la recreativa original de Namco de 1980. Para alcanzar el 100% de
fidelidad arcade, la matriz del laberinto, las coordenadas de aparición y la geometría
deben coincidir con la especificación de la ROM original de Namco.

## Qué Cambia
- Matriz Exacta de la ROM: Actualización de MAZE_LAYOUT para reproducir fielmente la matriz
  28x36 de la ROM de 1980 (incluyendo la barrera en T superior, el conteo auténtico de 240
  puntos + 4 energizadores y todas las intersecciones).
- Aparición Auténtica de Pac-Man: Reubicación de las coordenadas iniciales de Pac-Man en fila 26.
- Renderizado de Paredes en Doble Línea Redondeada: Actualización del renderizador para trazar
  bordes azules continuos con arcos de 4px en lugar de esquinas angulares rectas.`,

    art_design: `# Diseño Técnico: Laberinto y Renderizado Arcade 1980 100% Fiel

## 1. Contexto y Alcance
Este documento de diseño detalla las especificaciones de ingeniería necesarias para llevar
la disposición del laberinto y el renderizado visual del motor a una fidelidad del 100%
bit a bit con el hardware original de la máquina recreativa Namco de 1980.

## 2. Decisiones de Arquitectura y Geometría
- Topología de Cuadrícula 28x36: Cada casilla es estrictamente de 8x8 px, resultando en una
  resolución nativa de 224x288 px.
- Desplazamiento y Curvatura de Paredes: Las paredes no son rectángulos opacos genéricos,
  sino vectores continuos de doble línea con redondeos de esquina de 4px.
- Caché de Paredes Fuera de Pantalla (Offscreen): Pre-renderizado de paredes estáticas en un
  HTMLCanvasElement en la inicialización, eliminando recálculos por fotograma a 60 FPS.`,

    art_tasks: `# TAREAS: Motor Arcade Pac-Man 1980 100% Fiel

## Fase 1: Especificaciones, Matemáticas y Contratos
- [x] Tarea 1.1: Documento de Especificación Maestra
- [x] Tarea 1.2: Arquitectura de Constantes y Tipos

## Fase 2: Geometría del Mundo y Cuadrícula
- [x] Tarea 2.1: Tilemap y Matriz de Colisiones
- [x] Tarea 2.2: Intersecciones y Reglas de Giro Prohibido (sin giro ARRIBA sobre la casa)

## Fase 3: Entidades Principales y Motor de Movimiento
- [x] Tarea 3.1: Movimiento Sub-píxel y Acumulador de Esquinas
- [x] Tarea 3.2: IA Determinista de Fantasmas (Blinky, Pinky, Inky, Clyde)
- [x] Tarea 3.3: Máquina de Estados de Ondas Globales (Dispersión 7s / Persecución 20s)

## Fase 4: Síntesis de Audio y Motor de Renderizado
- [x] Tarea 4.1: Sintetizadores Procedimentales Web Audio API
- [x] Tarea 4.2: Renderizador Canvas 224x288 y Caché Offscreen
- [x] Tarea 4.3: Modo Demostración Piloto Automático

## Fase 5: Verificación y Aseguramiento de Calidad
- [x] Tarea 5.1: Verificación en Navegador del Juego en Ejecución
- [x] Tarea 5.2: Verificación de Precisión de Objetivos de la IA de Fantasmas
- [x] Tarea 5.3: Puntuación, Cascada y Persistencia de Récords en localStorage
- [x] Tarea 5.4: Animación de Superación de Nivel y Ciclo de Progresión`,

    art_constants: `// src/constants/index.ts (Extracto de especificación técnica)
export const CANVAS_WIDTH = 224;
export const CANVAS_HEIGHT = 288;
export const TILE_SIZE = 8;
export const GRID_COLS = 28;
export const GRID_ROWS = 36;

// Velocidades auténticas (Nivel 1 base en px/frame a 60 FPS)
export const PACMAN_BASE_SPEED = 1.0;
export const GHOST_BASE_SPEED = 0.95;
export const GHOST_FRIGHTENED_SPEED = 0.50;
export const GHOST_TUNNEL_SPEED = 0.40;
export const BLINKY_ELROY1_SPEED = 1.00;
export const BLINKY_ELROY2_SPEED = 1.05;`
  },
  en: {
    nav_methodology: "SDD Workflow",
    nav_specs: "Hardware & Model",
    nav_comparison: "1-Shot vs SDD",
    nav_artifacts: "OpenSpec Artifacts",
    nav_play: "Play Arcade",

    badge_dgx: "Local AI · DGX Spark",
    badge_qwen: "Model · Qwen 3.8 Flash Next",
    badge_apache: "License · Apache 2.0",
    badge_sdd: "Methodology · SDD OpenSpec",
    badge_hitl: "Supervision · Human-in-the-Loop",

    hero_title_1: "How 1980 Pac-Man Was Recreated with ",
    hero_title_glow: "Local AI & SDD",
    hero_lead: "Forget naive one-shot prompts. This project replicates 100% of the authentic 1980 arcade machine running Qwen 3.8 Flash Next on local NVIDIA DGX Spark infrastructure via Spec-Driven Development (SDD), strict Human-in-the-Loop governance, and disciplined multi-iteration engineering.",
    btn_play_cabinet: "Play on Cabinet",
    btn_view_sdd: "Explore SDD Flow",
    btn_fullscreen: "Fullscreen Arcade",

    cabinet_status: "LIVE EMULATION",
    cabinet_crt: "CRT Filter",
    cabinet_autopilot: "Autopilot Mode (B)",
    cabinet_sound: "Enable Audio (Space)",
    cabinet_hint: "Controls: Arrows / WASD move · SPACE pause/unmute · ENTER start · B autopilot",

    metric_fidelity: "100%",
    metric_fidelity_label: "1980 Namco Arcade Fidelity",
    metric_iterations: "Multi-step",
    metric_iterations_label: "Iterative vs Blind 1-Shot",
    metric_deps: "0 Deps",
    metric_deps_label: "Pure TypeScript & Web Audio",
    metric_license: "Apache 2.0",
    metric_license_label: "Open Source & Reproducible",

    sdd_section_tag: "PRECISION ENGINEERING",
    sdd_section_title: "The Spec-Driven Development (SDD) Cycle",
    sdd_section_desc: "AI software engineering is never about asking 'code me pacman' and hoping for the best. It is anchored in formal contracts, architecture specs, atomic task breakdowns, Human-in-the-Loop oversight, and systematic step-by-step verification.",

    step1_title: "1. Network Research & Deep Reverse Engineering",
    step1_desc: "Extraction and formalization of authentic 1980 Namco arcade ROM specs: 224x288 native resolution, 28x36 @ 8x8px tile matrix, distinct ghost targeting vector math for Blinky/Pinky/Inky/Clyde, Cruise Elroy speed curves, and the authentic UP-turn overflow bug.",

    step2_title: "2. Setting Up the SDD OpenSpec Harness",
    step2_desc: "Configuring the project governance and boundaries in openspec/config.yaml. Establishing strict constraints for change proposals (<500 words), atomic task chunks (max 2 hours execution), and spec archiving protocols.",

    step3_title: "3. Crafting Artifacts & Atomic Plan",
    step3_desc: "Formal authoring of the core specification documents: spec.md (hardware timings, speed charts, synthesized audio curves), proposal.md (rationale for change), design.md (decoupled architecture), and tasks.md (dependency-ordered execution units).",

    step4_title: "4. Multi-Iteration Execution",
    step4_desc: "Local model Qwen 3.8 Flash Next executes sequentially rather than dumping monolithic code: Constants & Types → Grid Matrix & Collisions → Ghost State Machines & Sub-pixel Accumulator → Procedural Web Audio API Synthesizers → Offscreen Canvas 60 FPS Double Buffering.",

    step5_title: "5. Rigorous Verification & Quality Assurance",
    step5_desc: "In-browser runtime verification: testing the 3-4px pre-turn cornering buffer, verifying Scatter/Chase 7s/20s transitions with mandatory 180° ghost reversals, high score persistence in localStorage, and continuous double-line maze rendering.",

    specs_section_tag: "INFRASTRUCTURE & LICENSE",
    specs_section_title: "Core Technology Stack",
    specs_section_desc: "100% private, autonomous, and high-performance development powered by state-of-the-art local hardware under human oversight.",

    card_dgx_title: "NVIDIA DGX Spark",
    card_dgx_desc: "High-performance enterprise local AI compute. Zero third-party cloud API dependencies, complete IP privacy, and minimal token latency.",
    card_dgx_sub: "Dedicated Local Hardware",

    card_qwen_title: "Qwen 3.8 Flash Next",
    card_qwen_desc: "Leading model for precision coding, rigid schema adherence, deep mathematical pathfinding comprehension, and strict TypeScript types.",
    card_qwen_sub: "Reasoning & Structured Code",

    card_apache_title: "Apache 2.0 License",
    card_apache_desc: "Permissive open source software license granting comprehensive rights to use, modify, distribute, and integrate the arcade engine commercially.",
    card_apache_sub: "Open Source & Transparent",

    card_sdd_title: "OpenSpec Harness",
    card_sdd_desc: "A disciplined methodology that prevents AI from hallucinating ungrounded code. Demands proposal, design review, and verifiable atomic units.",
    card_sdd_sub: "Spec-Driven Governance",

    card_hitl_title: "Human-in-the-Loop",
    card_hitl_desc: "The human architect directs the roadmap, validates OpenSpec proposals, audits code diffs, and verifies behavior each cycle. AI executes; human judgment maintains absolute control.",
    card_hitl_sub: "Human Architectural Governance",

    comp_section_tag: "COMPARATIVE ANALYSIS",
    comp_section_title: "Why 1-Shot Fails and SDD Succeeds",
    comp_section_desc: "A naive prompt outputs a broken, generic facsimile. SDD constructs a genuine arcade-accurate engine with clockwork precision.",

    comp_col_feature: "Technical Dimension",
    comp_col_oneshot: "Traditional 1-Shot Prompting",
    comp_col_sdd: "Iterative SDD (This Project)",

    comp_f1: "Ghost AI Pathfinding",
    comp_f1_bad: "Random or basic Manhattan chase.",
    comp_f1_good: "Authentic 1980 targeting (Elroy curves, Pinky offset bug, Clyde scatter).",

    comp_f2: "Movement & Cornering",
    comp_f2_bad: "Rigid tile grid lock; gets stuck turning.",
    comp_f2_good: "Sub-pixel movement accumulator with 3-4px cornering pre-turn buffer.",

    comp_f3: "Audio & Synthesizers",
    comp_f3_bad: "Missing/broken MP3 links or total silence.",
    comp_f3_good: "Pure procedural Web Audio API oscillators (zero external asset requests).",

    comp_f4: "Maze Topology & Walls",
    comp_f4_bad: "Fragmented dashes or hallucinated layout.",
    comp_f4_good: "Authentic ROM 28x36 matrix, continuous rounded double walls & cache.",

    comp_f5: "Debugging & Tech Debt",
    comp_f5_bad: "Unmaintainable spaghetti; one edit breaks all.",
    comp_f5_good: "Atomic 2h tasks, modular architecture, and full testability.",

    comp_f6: "Oversight & Governance",
    comp_f6_bad: "Blind autonomous hallucination; accumulating silent errors.",
    comp_f6_good: "Strict Human-in-the-Loop; human review and sign-off on every task.",

    art_section_tag: "TECHNICAL EVIDENCE",
    art_section_title: "Real OpenSpec Artifacts Explorer",
    art_section_desc: "These are actual production artifacts produced during development under openspec/.",

    footer_credits: "Pac-Man 1980 Arcade Replica · Engineered via Spec-Driven Development (SDD) with local AI DGX Spark & Qwen 3.8 Flash Next under Apache 2.0 license.",
    footer_live_url: "Local Instance: http://192.168.1.152:8080/",

    art_proposal: `# Change Proposal: 100% Faithful 1980 Arcade Maze & Rendering

## Why
The current implementation renders a simplified, single-stroke wall grid with topological
deviations from the original 1980 Namco Pac-Man arcade machine. To achieve true 100% arcade
fidelity, the maze matrix, entity spawn coordinates, and canvas wall geometry must match
the original Namco ROM specification.

## What Changes
- Exact ROM Maze Matrix: Update MAZE_LAYOUT to faithfully reproduce the 28x36 tile matrix
  from the 1980 arcade ROM (including the top T-barrier, authentic pellet counts of 240
  regular dots + 4 energizers, and corridor junctions).
- Authentic Pac-Man Spawn: Relocate Pac-Man's initial spawn coordinates to row 26.
- Rounded Double-Line Wall Rendering: Update renderer to render double-line blue borders
  with smooth 4px rounded corner arcs rather than 90-degree angular strokes.`,

    art_design: `# Technical Design: 100% Faithful 1980 Arcade Maze & Rendering

## 1. Context & Scope
This design document details the engineering specifications required to bring the maze
layout and visual rendering of the Pac-Man engine into 100% bit-for-bit fidelity with
the original 1980 Namco arcade cabinet hardware.

## 2. Architecture & Geometry Decisions
- 28x36 Tile Grid Topology: Each tile is strictly 8x8 px, yielding native 224x288 px.
- Authentic Wall Offset & Arc Curvature: Walls are represented not as generic filled rectangles,
  but as continuous double-line vectors with 4px corner fillets.
- Offscreen Wall Cache: Pre-render static maze walls onto an offscreen HTMLCanvasElement once
  on initialization, eliminating per-frame tile recalculations at 60 FPS.`,

    art_tasks: `# TASKS: 100% Faithful Pac-Man Arcade Engine (1980)

## Phase 1: Specifications, Math & Contracts
- [x] Task 1.1: Master Specification Document
- [x] Task 1.2: Constants & Types Architecture

## Phase 2: Grid & World Geometry
- [x] Task 2.1: Tilemap & Collision Matrix
- [x] Task 2.2: Intersection & Forbidden Turn Rules (No UP above ghost house)

## Phase 3: Core Entities & Movement Engine
- [x] Task 3.1: Sub-pixel Movement & Cornering Accumulator
- [x] Task 3.2: Ghost AI Deterministic Pathfinding (Blinky, Pinky, Inky, Clyde)
- [x] Task 3.3: Global Wave & Mode Machine (Scatter 7s / Chase 20s)

## Phase 4: Audio Synthesis & Rendering Engine
- [x] Task 4.1: Web Audio API Procedural Synthesizers
- [x] Task 4.2: Canvas 224x288 Pixel Renderer & Offscreen Cache
- [x] Task 4.3: Autopilot Demo Mode

## Phase 5: Verification & Quality Assurance
- [x] Task 5.1: Browser In-Game Verification
- [x] Task 5.2: Ghost AI Target Accuracy Verification
- [x] Task 5.3: Scoring, Cascade & High Score Persistence
- [x] Task 5.4: Level Clear & Progression Cycle`,

    art_constants: `// src/constants/index.ts (Extract)
export const CANVAS_WIDTH = 224;
export const CANVAS_HEIGHT = 288;
export const TILE_SIZE = 8;
export const GRID_COLS = 28;
export const GRID_ROWS = 36;

// Authentic Speeds (Level 1 base px/frame at 60 FPS)
export const PACMAN_BASE_SPEED = 1.0;
export const GHOST_BASE_SPEED = 0.95;
export const GHOST_FRIGHTENED_SPEED = 0.50;
export const GHOST_TUNNEL_SPEED = 0.40;
export const BLINKY_ELROY1_SPEED = 1.00;
export const BLINKY_ELROY2_SPEED = 1.05;`
  }
};

let currentLang = 'ca';

function applyLanguage(lang) {
  if (!i18n[lang]) return;
  currentLang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (i18n[lang] && i18n[lang][key]) {
      el.textContent = i18n[lang][key];
    }
  });

  // Update dynamic artifact contents if present
  if (i18n[lang].art_proposal) {
    const p = document.getElementById('tab-proposal');
    if (p) { const c = p.querySelector('code'); if (c) c.textContent = i18n[lang].art_proposal; }
  }
  if (i18n[lang].art_design) {
    const d = document.getElementById('tab-design');
    if (d) { const c = d.querySelector('code'); if (c) c.textContent = i18n[lang].art_design; }
  }
  if (i18n[lang].art_tasks) {
    const t = document.getElementById('tab-tasks');
    if (t) { const c = t.querySelector('code'); if (c) c.textContent = i18n[lang].art_tasks; }
  }
  if (i18n[lang].art_constants) {
    const cs = document.getElementById('tab-constants');
    if (cs) { const c = cs.querySelector('code'); if (c) c.textContent = i18n[lang].art_constants; }
  }

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Language Switcher
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.getAttribute('data-lang'));
    });
  });

  // CRT Scanline Bezel Toggle
  const crtBtn = document.getElementById('btn-toggle-crt');
  const screenBezel = document.getElementById('arcade-bezel');
  if (crtBtn && screenBezel) {
    crtBtn.addEventListener('click', () => {
      screenBezel.classList.toggle('crt-active');
      crtBtn.classList.toggle('active');
    });
  }

  // Autopilot Button Hook
  const autoBtn = document.getElementById('btn-toggle-auto');
  if (autoBtn) {
    autoBtn.addEventListener('click', () => {
      // Dispatch key event 'b' to trigger the existing autopilot listener in main.ts
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyB', key: 'b', bubbles: true }));
      autoBtn.classList.toggle('active');
    });
  }

  // Audio Unmute Button Hook
  const audioBtn = document.getElementById('btn-unmute');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true }));
      audioBtn.classList.toggle('active');
    });
  }

  // Artifacts Tab Switcher
  const artifactTabs = document.querySelectorAll('.artifact-tab');
  const artifactContents = document.querySelectorAll('.artifact-content');
  artifactTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-tab');
      artifactTabs.forEach(t => t.classList.remove('active'));
      artifactContents.forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      const targetContent = document.getElementById(targetId);
      if (targetContent) targetContent.classList.add('active');
    });
  });

  // Default Language
  applyLanguage('ca');
});
