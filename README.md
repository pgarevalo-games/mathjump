<p align="center">
  <img src="assets/supermariomates-icon.png" alt="Super Mario Mates" width="128" />
</p>

# 🍄 Super Mario Mates

An educational web platformer inspired by **Super Mario Bros**, designed to practice math across **all Spanish school grades from Grade 1 to Grade 10 (1º Primaria to 4º ESO)** in **1-Player** or **turn-based 2-Player** mode (each player with their own grade and topic selection), with live **English / Spanish (`ES / EN`)** interface and math question switching.

**Play online:** [https://games.pgarevalo.com/supermariomates/](https://games.pgarevalo.com/supermariomates/)

## ✨ Features

- **1-Player or 2-Player mode**: Play solo (with **3 lives ❤️** and an extra life upon clearing each world) or compete turn-by-turn between two players at different grade levels.
- **Bilingual interface & math curriculum (`ES / EN`)**: Switch between Spanish and English at any time from the top-right toggle (including mid-question without rerolling), synced automatically with [games.pgarevalo.com](https://games.pgarevalo.com/).
- **6 playable characters**: Mario, Luigi, Yoshi, Peach, Toad, and Wario.
- **Customizable grade & topic selector (Grades 1–10 / 1º Primaria → 4º ESO)**:
  - **Primary School (Grades 1–6 / 1º–6º Primaria)**: Addition and subtraction (vertical place-value layout with colored Th/H/T/O columns), place value and sequences, doubles/triples/halves, times tables, multiplication, division (exact and with remainder), units and time, order of operations, fractions, decimals, percentages, geometry/areas, divisibility, G.C.D., L.C.M., powers, square roots, basic integers, and proportionality.
  - **Secondary School (Grades 7–10 / 1º–4º ESO)**: Integers, divisibility, fractions, powers and scientific notation, radicals, polynomials and algebraic identities, Ruffini/factoring, linear/quadratic/biquadratic equations, 2×2 linear systems, inequalities, exponentials and logarithms, sequences, functions (lines, parabolas, domains, and asymptotes), Pythagoras and Thales, trigonometry, analytic geometry, statistics, combinatorics, and probability.
  - All topics for the chosen grade are **selected by default**, with individual toggles and quick **All / None** buttons.
- **Adaptive timer**: Automatic per grade (30 s in Primary, 45–60 s in ESO) or configurable (`30 s`, `45 s`, `60 s`, or `No limit`).
- **Up to 50 Worlds across 8 biomes**: Choose tournament lengths of **1, 2, 3, 5, 10, 15, 25, or 50 worlds** (Mushroom Meadow, Crystal Cave, Golden Desert, Enchanted Forest, Frozen Peaks, Cloud Kingdom, Starlit Valley, and Volcanic Boss Fortresses every 5 worlds).
- **Progressive math difficulty (⭐ Easy → 🔥 Master → 👑 Legend)**: Questions scale across 6 difficulty tiers as you advance through worlds while avoiding consecutive repeats.
- **Responsive mobile, tablet & PWA design**: Compact HUD, large multitouch on-screen controls, installable web app (`manifest.webmanifest`), fixed 60 Hz physics across 60–144 Hz displays, and automatic preference saving.
  - **Real hazards in platforming & math**: Hitting an enemy, falling into a pit, answering incorrectly, or running out of time defeats your character (respawning at start or checkpoint) and passes the turn.
  - **Correct answers** keep your turn going!
- **In-game math challenges** (4-choice quiz with step-by-step explanations):
  1. **`?` Blocks**: Award +250 points, coins, and a Super Power-Up on a correct answer.
  2. **Castle Flag Challenge**: Unlocks the castle flag (+500 points) and advances to the next World.

## 🚀 Run Locally

With **Node.js**:

```bash
npm start
```

Or with **Python 3**:

```bash
python3 -m http.server 8080
```

Then open **http://localhost:8080** in your browser.

## 🌐 Deploy on GitHub Pages

The game requires no database or build step (100% browser-based with HTML5 Canvas + Web Audio API):

1. Push the files in this folder to a GitHub repository.
2. Open **Settings → Pages** in GitHub.
3. Under **Source**, choose `Deploy from a branch`, select `main` and `/ (root)`, and click **Save**.
4. Your game will be live online within seconds on desktop, mobile, and tablet.
