import * as THREE from 'three'
import { Player } from '../entities/Player.js'
import { EnemyManager } from '../systems/EnemyManager.js'
import { WeaponSystem } from '../systems/WeaponSystem.js'
import { LevelManager } from '../levels/LevelManager.js'
import { AudioManager } from '../audio/AudioManager.js'
import { UIManager } from '../systems/UIManager.js'
import { SaveSystem } from '../systems/SaveSystem.js'
import { InputManager } from '../systems/InputManager.js'
import { ParticleSystem } from '../systems/ParticleSystem.js'

export class Game {
    constructor() {
        this.scene = new THREE.Scene()
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        )

        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance'
        })
        this.renderer.setSize(window.innerWidth, window.innerHeight)
        this.renderer.shadowMap.enabled = true
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
        document.body.appendChild(this.renderer.domElement)

        this.clock = new THREE.Clock()
        this.isRunning = false
        this.isPaused = false

        // Game state
        this.score = 0
        this.kills = 0
        this.currentLevel = 1
        this.maxLevel = 5

        // Initialize systems
        this.inputManager = new InputManager(this)
        this.audioManager = new AudioManager()
        this.uiManager = new UIManager(this)
        this.saveSystem = new SaveSystem(this)
        this.particleSystem = new ParticleSystem(this.scene)
        this.weaponSystem = new WeaponSystem(this)
        this.levelManager = new LevelManager(this)
        this.enemyManager = new EnemyManager(this)

        // Initialize player
        this.player = new Player(this)

        // Setup scene
        this.setupLighting()
        this.setupFog()

        // Event listeners
        this.setupEventListeners()

        // Start render loop (menu will be shown initially)
        this.animate()
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5)
        this.scene.add(ambientLight)

        // Directional light (sun)
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8)
        dirLight.position.set(50, 100, 50)
        dirLight.castShadow = true
        dirLight.shadow.camera.left = -100
        dirLight.shadow.camera.right = 100
        dirLight.shadow.camera.top = 100
        dirLight.shadow.camera.bottom = -100
        dirLight.shadow.mapSize.width = 2048
        dirLight.shadow.mapSize.height = 2048
        this.scene.add(dirLight)

        // Point lights for atmosphere
        const pointLight1 = new THREE.PointLight(0xff0000, 1, 50)
        pointLight1.position.set(20, 5, 20)
        this.scene.add(pointLight1)

        const pointLight2 = new THREE.PointLight(0x0000ff, 1, 50)
        pointLight2.position.set(-20, 5, -20)
        this.scene.add(pointLight2)
    }

    setupFog() {
        this.scene.fog = new THREE.Fog(0x000000, 10, 100)
    }

    setupEventListeners() {
        document.getElementById('startButton').addEventListener('click', () => {
            this.startNewGame()
        })

        document.getElementById('continueButton').addEventListener('click', () => {
            this.continueGame()
        })

        document.getElementById('restartButton').addEventListener('click', () => {
            this.startNewGame()
        })

        document.getElementById('mainMenuButton').addEventListener('click', () => {
            this.showMainMenu()
        })

        document.getElementById('instructionsButton').addEventListener('click', () => {
            alert('DOOM 6 - Instructions\n\n' +
                  'DESKTOP CONTROLS:\n' +
                  'WASD - Move\n' +
                  'Mouse - Look around\n' +
                  'Left Click - Shoot\n' +
                  'R - Reload\n' +
                  '1-4 - Switch weapons\n' +
                  'Space - Jump\n\n' +
                  'MOBILE CONTROLS:\n' +
                  'Left Joystick - Move\n' +
                  'Touch & Drag Screen - Look around\n' +
                  'Fire Button - Shoot\n' +
                  'Reload Button - Reload\n\n' +
                  'OBJECTIVE:\n' +
                  'Survive waves of enemies and progress through levels!\n' +
                  'Collect points and unlock better weapons!')
        })
    }

    startNewGame() {
        this.score = 0
        this.kills = 0
        this.currentLevel = 1

        // Reset player
        this.player.reset()

        // Clear enemies
        this.enemyManager.clear()

        // Load first level
        this.levelManager.loadLevel(1)

        // Hide menu and show game
        document.getElementById('menu').classList.add('hidden')
        document.getElementById('gameOver').classList.remove('show')

        // Request pointer lock for desktop
        if (!this.inputManager.isMobile) {
            this.renderer.domElement.requestPointerLock()
        }

        this.isRunning = true
        this.isPaused = false

        this.uiManager.update()
        this.audioManager.playMusic('game')
    }

    continueGame() {
        const savedGame = this.saveSystem.load()
        if (savedGame) {
            this.score = savedGame.score
            this.kills = savedGame.kills
            this.currentLevel = savedGame.level
            this.player.health = savedGame.health

            this.levelManager.loadLevel(this.currentLevel)

            document.getElementById('menu').classList.add('hidden')

            if (!this.inputManager.isMobile) {
                this.renderer.domElement.requestPointerLock()
            }

            this.isRunning = true
            this.isPaused = false

            this.uiManager.update()
            this.audioManager.playMusic('game')
        }
    }

    showMainMenu() {
        this.isRunning = false
        document.getElementById('menu').classList.remove('hidden')
        document.getElementById('gameOver').classList.remove('show')

        if (document.pointerLockElement) {
            document.exitPointerLock()
        }

        this.audioManager.playMusic('menu')
    }

    gameOver() {
        this.isRunning = false

        // Show game over screen
        document.getElementById('gameOver').classList.add('show')
        document.getElementById('finalStats').innerHTML = `
            Final Score: ${this.score}<br>
            Total Kills: ${this.kills}<br>
            Level Reached: ${this.currentLevel}
        `

        if (document.pointerLockElement) {
            document.exitPointerLock()
        }

        this.audioManager.stopMusic()
        this.audioManager.playSound('gameOver')
    }

    levelComplete() {
        this.currentLevel++

        if (this.currentLevel > this.maxLevel) {
            // Game completed!
            this.victory()
        } else {
            // Load next level
            this.score += 1000 * this.currentLevel
            this.levelManager.loadLevel(this.currentLevel)
            this.player.health = Math.min(this.player.health + 25, 100)
            this.uiManager.update()
            this.audioManager.playSound('levelComplete')
        }

        this.saveSystem.save()
    }

    victory() {
        this.isRunning = false

        document.getElementById('gameOver').classList.add('show')
        document.getElementById('finalStats').innerHTML = `
            <h3 style="color: #00ff00; margin-bottom: 20px;">VICTORY!</h3>
            Final Score: ${this.score}<br>
            Total Kills: ${this.kills}<br>
            All Levels Completed!
        `

        this.audioManager.playSound('victory')
    }

    addScore(points) {
        this.score += points
        this.uiManager.updateScore()
    }

    addKill() {
        this.kills++
        this.addScore(100)
        this.uiManager.updateKills()
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight
        this.camera.updateProjectionMatrix()
        this.renderer.setSize(window.innerWidth, window.innerHeight)
    }

    update(deltaTime) {
        if (!this.isRunning || this.isPaused) return

        // Update all systems
        this.player.update(deltaTime)
        this.enemyManager.update(deltaTime)
        this.weaponSystem.update(deltaTime)
        this.particleSystem.update(deltaTime)
        this.inputManager.update(deltaTime)

        // Check if all enemies are dead (level complete)
        if (this.enemyManager.getAliveCount() === 0 && this.enemyManager.hasSpawnedAllEnemies()) {
            this.levelComplete()
        }

        // Check player death
        if (this.player.health <= 0) {
            this.gameOver()
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate())

        const deltaTime = Math.min(this.clock.getDelta(), 0.1)

        this.update(deltaTime)
        this.renderer.render(this.scene, this.camera)
    }
}
