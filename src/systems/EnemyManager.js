import { Enemy } from '../entities/Enemy.js'
import * as THREE from 'three'

export class EnemyManager {
    constructor(game) {
        this.game = game
        this.enemies = []
        this.spawnPoints = []
        this.currentWave = 0
        this.enemiesPerWave = 5
        this.maxEnemies = 15
        this.spawnTimer = 0
        this.spawnInterval = 3
        this.totalEnemiesToSpawn = 0
        this.totalSpawned = 0
    }

    clear() {
        this.enemies.forEach(enemy => {
            if (enemy.isAlive) {
                enemy.destroy()
            }
        })
        this.enemies = []
        this.currentWave = 0
        this.totalSpawned = 0
    }

    startWave(waveNumber, enemyCount) {
        this.currentWave = waveNumber
        this.totalEnemiesToSpawn = enemyCount
        this.totalSpawned = 0
        this.spawnTimer = 0
    }

    setSpawnPoints(points) {
        this.spawnPoints = points
    }

    getRandomSpawnPoint() {
        if (this.spawnPoints.length === 0) {
            // Default spawn points in a circle around the player
            const angle = Math.random() * Math.PI * 2
            const distance = 20 + Math.random() * 15
            return new THREE.Vector3(
                Math.cos(angle) * distance,
                0,
                Math.sin(angle) * distance
            )
        }

        return this.spawnPoints[Math.floor(Math.random() * this.spawnPoints.length)].clone()
    }

    getEnemyTypeForWave(wave) {
        const rand = Math.random()

        if (wave === 1) {
            return 'basic'
        } else if (wave === 2) {
            return rand < 0.7 ? 'basic' : 'fast'
        } else if (wave === 3) {
            if (rand < 0.5) return 'basic'
            else if (rand < 0.8) return 'fast'
            else return 'tank'
        } else if (wave === 4) {
            if (rand < 0.3) return 'basic'
            else if (rand < 0.6) return 'fast'
            else if (rand < 0.85) return 'tank'
            else return 'elite'
        } else {
            // Wave 5 and beyond - all types
            if (rand < 0.2) return 'basic'
            else if (rand < 0.4) return 'fast'
            else if (rand < 0.7) return 'tank'
            else return 'elite'
        }
    }

    spawnEnemy(type = null) {
        if (this.enemies.length >= this.maxEnemies) return

        const spawnPoint = this.getRandomSpawnPoint()
        const enemyType = type || this.getEnemyTypeForWave(this.currentWave)

        const enemy = new Enemy(this.game, spawnPoint, enemyType)
        this.enemies.push(enemy)
        this.totalSpawned++

        this.game.audioManager.playSound('enemySpawn')

        // Spawn effect
        this.game.particleSystem.createExplosion(spawnPoint, 0x00ff00, 15)
    }

    update(deltaTime) {
        // Auto-spawn enemies during wave
        if (this.totalSpawned < this.totalEnemiesToSpawn) {
            this.spawnTimer += deltaTime

            if (this.spawnTimer >= this.spawnInterval) {
                this.spawnTimer = 0
                this.spawnEnemy()
            }
        }

        // Update all enemies
        this.enemies = this.enemies.filter(enemy => {
            if (enemy.isAlive) {
                enemy.update(deltaTime)
                return true
            }
            return false
        })
    }

    getAliveCount() {
        return this.enemies.filter(e => e.isAlive).length
    }

    hasSpawnedAllEnemies() {
        return this.totalSpawned >= this.totalEnemiesToSpawn
    }

    getClosestEnemy(position) {
        let closest = null
        let closestDistance = Infinity

        for (const enemy of this.enemies) {
            if (!enemy.isAlive) continue

            const distance = enemy.mesh.position.distanceTo(position)
            if (distance < closestDistance) {
                closestDistance = distance
                closest = enemy
            }
        }

        return closest
    }
}
