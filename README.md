<p align="center">
  <img src="assets/supermariomates-icon.png" alt="Super Mario Mates" width="128" />
</p>

# 🍄 Super Mario Mates

Juego web educativo en español inspirado en **Super Mario Bros**, diseñado para practicar las matemáticas de **todos los cursos españoles desde 1º de Primaria hasta 4º de ESO**, en modo **1 Jugador** o **2 Jugadores por turnos** (cada uno en su propio curso y con los temas que elija).

## ✨ Características

- **Modo 1 Jugador o 2 Jugadores**: elige al empezar entre jugar en solitario (con **3 vidas ❤️** y vida extra al superar cada mundo) o competir por turnos entre dos jugadores de distinto curso.
- **6 personajes jugables**: Mario, Luigi, Yoshi, Peach, Toad y Wario.
- **Selector de curso y temario personalizable (1º Primaria → 4º ESO)**:
  - **Educación Primaria (1º a 6º)**: sumas y restas (verticales escolares con colores UM/C/D/U), numeración, dobles/triples/mitades, tablas, multiplicaciones, divisiones (exactas y con resto), medidas, operaciones combinadas, fracciones, decimales, porcentajes, geometría/áreas, divisibilidad, M.C.D., m.c.m., potencias, raíces, enteros y proporcionalidad.
  - **Educación Secundaria — ESO (1º a 4º)**: enteros, divisibilidad, fracciones, potencias y notación científica, radicales, polinomios e identidades notables, Ruffini/factorización, ecuaciones de 1º/2º grado y bicuadradas, sistemas 2×2, inecuaciones, exponenciales y logaritmos, progresiones, funciones (lineales, parábolas, dominios y asíntotas), Pitágoras y Tales, trigonometría, geometría analítica, estadística, combinatoria y probabilidad.
  - Todos los temas del curso elegido aparecen **marcados por defecto**, con opción de marcar/desmarcar temas individuales o usar los botones rápidos **Todos / Ninguno**.
- **Tiempo adaptable**: automático según curso (30 s en Primaria, 45–60 s en ESO) o configurable (`30 s`, `45 s`, `60 s` o `Sin límite`).
- **Hasta 50 Mundos con 8 biomas**: elige la duración del torneo entre **1, 2, 3, 5, 10, 15, 25 o 50 mundos** (Pradera, Cueva, Desierto, Bosque, Nieve, Nubes, Valle Estrellado y Fortalezas Volcánicas cada 5 mundos).
- **Dificultad matemática creciente con los mundos (⭐ Fácil → 🔥 Maestro → 👑 Leyenda)**: las operaciones suben de nivel conforme avanzas de mundo en mundo (6 niveles de dificultad), evitando preguntas repetidas consecutivas.
- **Diseño adaptable para móvil y tablet**: HUD compacto, controles táctiles multitouch grandes, cartel de turno sin recortes, físicas estables a 60 Hz en pantallas de 60–144 Hz y guardado automático de tu configuración.
  - **Muerte real en juego y en mates**: si te choca un enemigo, caes por un agujero, fallas una operación o se agota el tiempo, el personaje muere (vuelve al inicio o control intermedio) y pasa el turno.
  - **Si acierta**, ¡mantiene el mando y **sigue jugando**!
- **Momentos matemáticos en partida** (test de 4 opciones con explicación paso a paso):
  1. **Bloques `?`**: otorgan +250 puntos, monedas y Super Estrella si aciertas.
  2. **Llave del Castillo Final**: desbloquea la bandera del castillo (+500 puntos) y avanza al siguiente Mundo.

## 🚀 Probar en local

Con **Node.js**:

```bash
npm start
```

O con **Python 3**:

```bash
python3 -m http.server 8080
```

Después abre en el navegador: **http://localhost:8080**

## 🌐 Publicar gratis en GitHub Pages

El juego no requiere base de datos ni compilación externa (funciona 100% en el navegador con HTML5 Canvas + Web Audio API):

1. Sube todos los archivos de esta carpeta a un repositorio de GitHub.
2. En GitHub entra en **Settings → Pages**.
3. En **Source** elige `Deploy from a branch`, selecciona la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.
4. ¡En unos segundos tendrás una URL pública para jugar desde cualquier ordenador o tablet!
