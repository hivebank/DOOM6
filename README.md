# DOOM 6 - Next Generation First Person Shooter

A complete, blockbuster-quality first-person shooter game built with Three.js and deployable to Android via Capacitor.

## Features

### Core Gameplay
- **First-person shooter mechanics** with smooth movement and looking
- **Multiple weapons**: Pistol, Assault Rifle, Shotgun, and Sniper Rifle
- **Intelligent enemy AI** with different enemy types (Basic, Fast, Tank, Elite)
- **5 unique levels** with increasing difficulty
- **Progressive difficulty** with enemy waves
- **Health and damage system**
- **Scoring and kill tracking**

### Weapons
1. **Pistol** - Starting weapon, balanced accuracy and damage
2. **Assault Rifle** - Automatic fire, good for multiple enemies
3. **Shotgun** - High damage at close range, fires multiple pellets
4. **Sniper Rifle** - Extreme damage and accuracy, slow fire rate

### Enemy Types
- **Basic** - Standard enemy, moderate health and damage
- **Fast** - Quick movement, lower health, higher damage
- **Tank** - High health, high damage, slow movement
- **Elite** - Balanced stats with longer detection range

### Visual Effects
- Dynamic lighting and shadows
- Particle effects (muzzle flash, blood splatter, explosions, bullet impacts)
- Weapon recoil animations
- Death animations
- Procedural sound effects

### Game Systems
- **Save/Load system** using localStorage
- **Auto-save** every 30 seconds
- **Progression system** through 5 levels
- **Mobile touch controls** for Android
- **Desktop controls** with mouse and keyboard
- **Responsive UI** with health bar, ammo counter, crosshair, and more

## Controls

### Desktop
- **WASD** - Move
- **Mouse** - Look around
- **Left Click** - Shoot
- **R** - Reload
- **1-4** - Switch weapons
- **Space** - Jump
- **Shift** - Sprint
- **ESC** - Pause/Menu

### Mobile
- **Left Joystick** - Move
- **Touch & Drag** - Look around
- **Fire Button** - Shoot
- **Reload Button** - Reload

## Installation & Development

### Prerequisites
- Node.js 16+ and npm

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

Open your browser to `http://localhost:3000`

### Build for Production
```bash
npm run build
```

## Android Deployment

### Prerequisites
- Android Studio
- Java Development Kit (JDK) 11+

### Build and Deploy
```bash
# Build the web app
npm run build

# Initialize Capacitor (first time only)
npx cap add android

# Sync web assets to Android
npx cap sync android

# Open in Android Studio
npx cap open android
```

In Android Studio:
1. Wait for Gradle sync to complete
2. Connect an Android device or start an emulator
3. Click "Run" to install and launch the app

### Creating Release APK
1. In Android Studio, go to **Build > Generate Signed Bundle / APK**
2. Select **APK** and click Next
3. Create a new keystore or use an existing one
4. Complete the signing configuration
5. Build the release APK
6. Find the APK in `android/app/release/`

## Performance Optimization

The game includes several optimizations:
- Object pooling for particles
- Efficient raycasting for collision detection
- Shadow map optimization
- Level of detail (LOD) management
- Minimal DOM manipulation
- GPU-accelerated rendering via Three.js

## Architecture

```
src/
├── engine/
│   └── Game.js          # Main game engine and loop
├── entities/
│   ├── Player.js        # Player controller and physics
│   └── Enemy.js         # Enemy entities and AI
├── systems/
│   ├── EnemyManager.js  # Enemy spawning and management
│   ├── WeaponSystem.js  # Weapon mechanics and shooting
│   ├── ParticleSystem.js # Visual effects
│   ├── UIManager.js     # HUD and UI updates
│   ├── InputManager.js  # Input handling (keyboard, mouse, touch)
│   └── SaveSystem.js    # Game save/load
├── levels/
│   └── LevelManager.js  # Level generation and progression
├── audio/
│   └── AudioManager.js  # Procedural sound generation
└── main.js              # Entry point
```

## Future Enhancements

Potential additions for future versions:
- More weapon types (rocket launcher, plasma gun, etc.)
- Power-ups and health packs
- Multiplayer support
- More enemy types and boss battles
- Procedurally generated levels
- Achievement system
- Leaderboards
- Better graphics with custom 3D models
- Music tracks
- Voice acting

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Full support with touch controls

## License

MIT License - Feel free to use this project for learning or commercial purposes.

## Credits

Built with:
- [Three.js](https://threejs.org/) - 3D graphics library
- [Vite](https://vitejs.dev/) - Build tool
- [Capacitor](https://capacitorjs.com/) - Native mobile deployment

---

**Enjoy DOOM 6!** 🎮🔫
