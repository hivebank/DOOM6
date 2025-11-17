import * as THREE from 'three'

export class Enemy {
    constructor(game, position, type = 'basic') {
        this.game = game
        this.type = type
        this.isAlive = true

        // Enemy stats based on type
        this.stats = this.getStatsForType(type)
        this.health = this.stats.health
        this.maxHealth = this.stats.health
        this.damage = this.stats.damage
        this.speed = this.stats.speed
        this.attackRange = this.stats.attackRange
        this.detectionRange = this.stats.detectionRange
        this.scoreValue = this.stats.scoreValue

        // Create enemy mesh
        this.mesh = this.createMesh()
        this.mesh.position.copy(position)
        this.mesh.userData.enemy = this
        this.mesh.userData.solid = true
        game.scene.add(this.mesh)

        // AI state
        this.state = 'idle' // idle, chase, attack
        this.velocity = new THREE.Vector3()
        this.target = null
        this.lastAttackTime = 0
        this.attackCooldown = 1.5

        // Path finding
        this.pathUpdateTimer = 0
        this.pathUpdateInterval = 0.5
    }

    getStatsForType(type) {
        const stats = {
            basic: {
                health: 50,
                damage: 10,
                speed: 3,
                attackRange: 2,
                detectionRange: 30,
                scoreValue: 100,
                color: 0xff0000,
                size: 1
            },
            fast: {
                health: 30,
                damage: 15,
                speed: 6,
                attackRange: 1.5,
                detectionRange: 35,
                scoreValue: 150,
                color: 0xff6600,
                size: 0.8
            },
            tank: {
                health: 150,
                damage: 25,
                speed: 2,
                attackRange: 2.5,
                detectionRange: 25,
                scoreValue: 300,
                color: 0x990000,
                size: 1.5
            },
            elite: {
                health: 100,
                damage: 20,
                speed: 4,
                attackRange: 2,
                detectionRange: 40,
                scoreValue: 250,
                color: 0xff00ff,
                size: 1.2
            }
        }

        return stats[type] || stats.basic
    }

    createMesh() {
        const group = new THREE.Group()

        // Body
        const bodyGeometry = new THREE.BoxGeometry(
            this.stats.size,
            this.stats.size * 1.5,
            this.stats.size
        )
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: this.stats.color,
            emissive: this.stats.color,
            emissiveIntensity: 0.3
        })
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
        body.position.y = this.stats.size * 0.75
        body.castShadow = true
        body.receiveShadow = true
        group.add(body)

        // Head
        const headGeometry = new THREE.SphereGeometry(this.stats.size * 0.4, 8, 8)
        const headMaterial = new THREE.MeshStandardMaterial({
            color: this.stats.color,
            emissive: this.stats.color,
            emissiveIntensity: 0.5
        })
        const head = new THREE.Mesh(headGeometry, headMaterial)
        head.position.y = this.stats.size * 1.7
        head.castShadow = true
        group.add(head)

        // Eyes (glowing)
        const eyeGeometry = new THREE.SphereGeometry(0.1, 8, 8)
        const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 })

        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial)
        leftEye.position.set(-0.2 * this.stats.size, this.stats.size * 1.7, 0.3 * this.stats.size)
        group.add(leftEye)

        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial)
        rightEye.position.set(0.2 * this.stats.size, this.stats.size * 1.7, 0.3 * this.stats.size)
        group.add(rightEye)

        return group
    }

    takeDamage(amount) {
        if (!this.isAlive) return

        this.health -= amount

        // Flash red when hit
        this.mesh.children.forEach(child => {
            if (child.material) {
                const originalEmissive = child.material.emissiveIntensity
                child.material.emissiveIntensity = 1
                setTimeout(() => {
                    child.material.emissiveIntensity = originalEmissive
                }, 100)
            }
        })

        if (this.health <= 0) {
            this.die()
        }
    }

    die() {
        this.isAlive = false
        this.game.addKill()
        this.game.audioManager.playSound('enemyDeath')

        // Death animation (dissolve effect)
        const duration = 0.5
        const startTime = Date.now()

        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000
            const progress = Math.min(elapsed / duration, 1)

            this.mesh.position.y -= 2 * (1 / 60)
            this.mesh.rotation.x += 0.2
            this.mesh.rotation.z += 0.1

            this.mesh.children.forEach(child => {
                if (child.material) {
                    child.material.opacity = 1 - progress
                    child.material.transparent = true
                }
            })

            if (progress < 1) {
                requestAnimationFrame(animate)
            } else {
                this.destroy()
            }
        }

        animate()

        // Create particle effect
        this.game.particleSystem.createExplosion(this.mesh.position, this.stats.color, 20)
    }

    destroy() {
        this.game.scene.remove(this.mesh)
        this.mesh.traverse(child => {
            if (child.geometry) child.geometry.dispose()
            if (child.material) child.material.dispose()
        })
    }

    update(deltaTime) {
        if (!this.isAlive) return

        this.pathUpdateTimer += deltaTime

        // Update AI state
        const player = this.game.player
        const distanceToPlayer = this.mesh.position.distanceTo(player.position)

        // State machine
        if (distanceToPlayer < this.attackRange) {
            this.state = 'attack'
        } else if (distanceToPlayer < this.detectionRange) {
            this.state = 'chase'
        } else {
            this.state = 'idle'
        }

        // Behavior based on state
        switch (this.state) {
            case 'idle':
                // Random movement or idle animation
                break

            case 'chase':
                this.chasePlayer(deltaTime)
                break

            case 'attack':
                this.attackPlayer(deltaTime)
                break
        }

        // Apply movement
        this.mesh.position.add(this.velocity.clone().multiplyScalar(deltaTime))

        // Keep enemy on ground
        this.mesh.position.y = 0

        // Keep enemy in bounds
        const bounds = 50
        this.mesh.position.x = Math.max(-bounds, Math.min(bounds, this.mesh.position.x))
        this.mesh.position.z = Math.max(-bounds, Math.min(bounds, this.mesh.position.z))

        // Face player
        if (this.state !== 'idle') {
            this.mesh.lookAt(player.position.x, this.mesh.position.y, player.position.z)
        }

        // Decay velocity
        this.velocity.multiplyScalar(0.9)
    }

    chasePlayer(deltaTime) {
        const player = this.game.player
        const direction = new THREE.Vector3()
            .subVectors(player.position, this.mesh.position)
            .normalize()

        this.velocity.x = direction.x * this.speed
        this.velocity.z = direction.z * this.speed
    }

    attackPlayer(deltaTime) {
        const currentTime = Date.now() / 1000

        if (currentTime - this.lastAttackTime >= this.attackCooldown) {
            this.lastAttackTime = currentTime

            // Deal damage to player
            this.game.player.takeDamage(this.damage)
            this.game.audioManager.playSound('enemyAttack')

            // Lunge at player
            const direction = new THREE.Vector3()
                .subVectors(this.game.player.position, this.mesh.position)
                .normalize()

            this.velocity.add(direction.multiplyScalar(this.speed * 2))
        }
    }
}
