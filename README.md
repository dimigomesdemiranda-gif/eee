# Apocalypse Open World - v2.0

Jogo **multiplayer de mundo aberto** de sobrevivencia zumbi no navegador.
Mapa **8192x8192** com biomas, veiculos, crafting, base building e centenas de funcionalidades.

## Como rodar

```bash
npm install
npm start
```

Acesse `http://localhost:3000`

## Controles

| Tecla | Acao |
|-------|------|
| WASD | Mover |
| Mouse | Mirar |
| Click | Atirar |
| R | Recarregar |
| Shift | Sprint |
| Ctrl | Agachar |
| Z | Deitar |
| E | Interagir / Loot |
| F | Entrar/Sair veiculo |
| G | Lançar granada |
| 1-5 | Trocar arma |
| I | Inventario |
| B | Crafting |
| M | Mapa mundial |
| T | Chat |
| P | Toggle PvP |
| Tab | Leaderboard |

## Features (250+)

### Mundo
- Mapa 8192x8192 procedural
- 8 biomas: Floresta, Deserto, Cidade, Montanha, Pantano, Neve, Praia, Radiacao
- Ciclo dia/noite dinamico
- Clima dinamico: chuva, neblina, tempestade, neve

### Combate
- 15 armas: pistol, smg, shotgun, assault, sniper, minigun, rocket launcher, crossbow, flamethrower, railgun
- 3 armas melee: knife, bat, axe
- Granadas e molotovs
- Recoil, spread, crouch bonus, prone bonus
- PvP com toggle

### Zumbis
- 8 tipos: walker, runner, tank, spitter, exploder, crawler, screamer, boss
- IA com wander, chase, ranged attacks, scream spawn
- Horde events, boss spawn aleatorio
- Drops de loot variados

### Survival
- Sistema de fome, sede, stamina
- Veneno, sangramento, perna quebrada
- Consumiveis: comida, agua, medkit, bandagem
- Safe zones com regeneracao

### Veiculos
- Jeep, moto, barco, helicoptero, tank
- Sistema de combustivel
- Multiplos ocupantes

### Crafting & Base
- 9 receitas: paredes, portas, baú, cama, fogueira, torreta, veiculo
- Recursos: madeira, pedra, metal, tecido

### Loot & Inventario
- 13 tipos de itens
- Inventario com 25 slots
- Drops no chao com tiers

### UI
- HUD completo (HP, stamina, fome, sede, ammo, level)
- Minimapa + mapa mundial
- Chat global
- Kill feed
- Leaderboard
- Notificacoes
- Inventario e Crafting panels

## Deploy Gratuito (Render) - RECOMENDADO

Render suporta Node.js + WebSocket (Socket.io) no plano gratuito.

### Passo a passo

1. Crie uma conta em https://render.com (pode logar com GitHub)
2. Crie um **novo repositorio** no GitHub e envie este projeto:
```bash
git init
git add .
git commit -m "v1.0"
git remote add origin https://github.com/SEU_USER/apocalypse-open-world.git
git push -u origin main
```
3. No Render, clique em **"New +"** > **"Web Service"**
4. Conecte seu repositorio do GitHub
5. Configure:
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free
6. Clique em **"Create Web Service"**
7. Pronto! Em ~2 minutos voce recebe uma URL publica tipo:
   ```
   https://apocalypse-open-world.onrender.com
   ```

**IMPORTANTE**: No plano gratuito do Render, o servidor "dorme" apos 15 min de inatividade. O primeiro acesso pode demorar ~30s para "acordar".

### Alternativa: Railway
1. Acesse https://railway.app e logue com GitHub
2. New Project > Deploy from GitHub repo
3. Selecione o repositorio
4. Pronto, URL publica instantanea
