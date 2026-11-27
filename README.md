# Explora — Plataforma Web Turística Colombiana (Frontend)

**Explora** es una plataforma web turística colombiana diseñada para conectar viajeros con guías locales verificados, experiencias culturales, rutas de naturaleza y reservas transparentes.

Este repositorio contiene el desarrollo **Frontend estático (HTML5 + CSS3 puro)** construido fielmente a partir de los 5 mockups oficiales del proyecto (`Mockup.pdf`), sin utilizar frameworks ni librerías externas (sin React, Bootstrap ni Tailwind) y adaptado exclusivamente al contexto colombiano y a pesos colombianos (**COP**).

---

## 1. Estructura del Proyecto

```text
Explora/
├── frontend/
│   ├── index.html                  # Pantalla 1: Home / Inicio (Hero, buscador, destinos, experiencias y guías)
│   ├── explorar.html               # Pantalla 2: Explorar experiencias (Filtros laterales, grid 3x2, paginación)
│   ├── experiencia.html            # Pantalla 3: Detalle de experiencia (Galería Bento 5 fotos, itinerario, mapa, reserva)
│   ├── guia.html                   # Pantalla 4: Perfil del guía local (Lucía Martín, biografía, credenciales, reseñas)
│   ├── reserva.html                # Pantalla 5: Completa tu reserva (Stepper 3 pasos, calendario, horarios, checkout COP)
│   ├── css/
│   │   ├── variables.css           # Tokens del Mini UI Kit (Paleta oficial, tipografías Inter/Poppins, radios, sombras)
│   │   ├── components.css          # Botones, inputs 44-48px, badges, cards, alertas, estados y modales CSS (:target)
│   │   ├── layout.css              # Header sticky, navegación responsive sin JS, buscador, grids, footer
│   │   └── pages.css               # Estilos específicos de cada una de las 5 pantallas y media queries responsive
│   └── assets/
│       ├── icons/
│       │   └── logo-explora.svg    # Logotipo vectorial de Explora
│       └── images/                 # 31 fotografías originales extraídas en alta resolución desde el PDF
├── backend/
│   └── .gitkeep                    # Carpeta reservada para el desarrollo posterior de APIs y base de datos
└── README.md                       # Instrucciones para abrir y visualizar el proyecto
```

---

## 2. Cómo Abrir y Visualizar el Proyecto

Dado que el proyecto está construido al 100 % con **HTML5 y CSS3 estándar** y utiliza rutas relativas limpias, puedes abrirlo de dos maneras:

### Opción A: Apertura directa en cualquier navegador (Sin servidor)
1. Abre el explorador de archivos y entra en la carpeta `frontend/`.
2. Haz doble clic sobre **`index.html`** para abrirlo en Google Chrome, Microsoft Edge, Mozilla Firefox o Safari.
3. Navega libremente entre las 5 pantallas usando el menú superior, las tarjetas de experiencias, los perfiles de guías y el flujo de reserva.

### Opción B: Con un servidor local (Live Server en VS Code)
1. Abre la carpeta raíz `Explora` en **Visual Studio Code**.
2. Si tienes la extensión **Live Server**, haz clic derecho sobre `frontend/index.html` y selecciona **"Open with Live Server"**.

---

## 3. Recorrido por las 5 Pantallas Implementadas

1. **Inicio (`frontend/index.html`)**
   - Navegación principal (`Inicio`, `Explorar`, `Guías locales`, `Hazte guía`, `Iniciar sesión`, `Registrarse`).
   - Hero principal con buscador horizontal de 4 campos (`Destino`, `Fecha`, `Personas`, `Categoría`) y botón `Buscar`.
   - Sección **Destinos populares** (Barichara, Cartagena, Santa Marta, Mompox).
   - Sección **Experiencias recomendadas** con etiquetas de categoría, duración, guía, calificación y precios en **COP**.
   - Sección **Personas que te acercan al lugar** con tarjetas de guías locales verificados.

2. **Explorar Experiencias (`frontend/explorar.html`)**
   - Migas de pan (`Inicio / Explorar`), barra de búsqueda activa y panel lateral de filtros (`Ubicación`, `Precio por persona en COP`, `Categoría`, `Duración`, `Valoración`).
   - Listado de 6 tarjetas de experiencias en cuadrícula de 3 columnas, selector `Ordenar por` y barra de paginación (`Anterior 1 2 3 4 Siguiente`).
   - Desplegable inferior demostrativo con los estados visuales del sistema (Carga/Skeleton, Vacío, Error y Botón `Danger`).

3. **Detalle de Experiencia (`frontend/experiencia.html`)**
   - Galería fotográfica Bento de 5 imágenes con acceso al visor modal de las 8 fotografías (`Ver las 8 imágenes`).
   - Barra de 4 atributos rápidos (`Duración: 3 horas`, `Recorrido: A pie · 3 km`, `Grupo: Máx. 8 personas`, `Idioma: Español`).
   - Descripción detallada, línea de tiempo paso a paso (`17:00`, `17:30`, `18:15`, `19:15`), mapa vectorial del punto de encuentro, tarjeta de presentación de la guía y reseñas verificadas.
   - Widget lateral sticky de reserva con desglose en **COP** (`$95.000 COP × 2 personas = $190.000 COP` + `$19.000 COP` gastos de servicio = **`$209.000 COP`**).

4. **Perfil de Guía Local (`frontend/guia.html`)**
   - Cabecera de presentación de **Lucía Martín** con insignia de `Guía verificada`, etiquetas de idiomas y botones de acción (`Ver experiencias`, `Contactar con Lucía`).
   - Bloque de biografía con métricas destacadas (`6 años`, `3 rutas`, `283 valoraciones`) y tarjeta lateral `Conoce a tu guía` (Identidad verificada, Graduada en Historia UIS, Registro Nacional de Turismo MinCIT, Experta en Barichara).
   - Listado de sus 3 experiencias publicadas y sección de distribución de valoraciones (`4,9 / 5`) con barras de progreso y reseñas recientes.

5. **Completa tu Reserva (`frontend/reserva.html`)**
   - Barra de progreso (Stepper) de 3 etapas: `✓ Experiencia seleccionada` → `2 Datos de la reserva` → `3 Confirmación`.
   - Paso 1: Calendario de noviembre 2026 con día `18` activo y selector interactivo de franjas horarias (`16:00 – 19:00`, `17:00 – 20:00`, `18:00 – 21:00`).
   - Paso 2: Selector de número de adultos (`$95.000 COP por persona`).
   - Paso 3: Formulario de datos de contacto con validaciones nativas HTML5 (`required`, `type="email"`, `minlength`, `pattern`, prefijo telefónico `+57`) y tarjeta lateral de resumen con confirmación visual simulada.

---

## 4. Identidad Visual — Mini UI Kit y Heurísticas de Nielsen

- **Paleta oficial respetada al 100 %:**
  - Verde primario: `#176B55`
  - Naranja secundario: `#E8A44A`
  - Fondo: `#F5F3ED`
  - Superficie / Cards: `#FFFFFF`
  - Texto principal: `#26332E`
  - Texto secundario: `#758078`
  - Bordes: `#E4E8E2`
  - Estados: Éxito `#DDF2E6`, Advertencia `#FFF0D9`, Error `#FCE4E2`
- **Tipografías:** `Inter` para cuerpo, controles y lectura; `Poppins` para títulos y encabezados (`Display 48px`, `H1 40px`, `H2 32px`, `H3 24px`, `H4 20px`, `Texto 16px`, `Secundario 14px`, `Caption 12px`, con escalado fluido en tablet y móvil).
- **Iconografía:** Iconos vectoriales SVG estilo **Lucide / Feather** con trazo uniforme (`stroke-width: 1.85`).
- **Moneda y contexto:** 100 % localizado en Colombia y pesos colombianos (`COP`) con formato de miles con punto (`$95.000 COP`, `$209.000 COP`).
