import * as THREE from 'three'

export class Player {
    constructor(game) {
        this.game = game
        this.camera = game.camera

        // Player stats
        this.health = 100
        this.maxHealth = 100
        this.speed = 10
        this.sprintMultiplier = 1.5
        this.jumpForce = 8
        this.gravity = 25

        // Position and movement
        this.position = new THREE.Vector3(0, 2, 0)
        this.velocity = new THREE.Vector3(0, 0, 0)
        this.rotation = new THREE.Euler(0, 0, 0, 'YXZ')

        // Player dimensions (for collision)
        this.radius = 0.5
        this.height = 2
        this.isGrounded = false

        // Movement state
        this.moveForward = false
        this.moveBackward = false
        this.moveLeft = false
        this.moveRight = false
        this.isSprinting = false
        this.canJump = true

        // Camera setup
        this.camera.position.copy(this.position)
        this.camera.rotation.order = 'YXZ'

        // Raycaster for collision
        this.raycaster = new THREE.Raycaster()
    }

    reset() {
        this.health = this.maxHealth
        this.position.set(0, 2, 0)
        this.velocity.set(0, 0, 0)
        this.rotation.set(0, 0, 0)
        this.camera.position.copy(this.position)
    }

    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount)
        this.game.uiManager.updateHealth()
        this.game.uiManager.showDamageEffect()
        this.game.audioManager.playSound('playerHurt')

        if (this.health <= 0) {
            this.die()
        }
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount)
        this.game.uiManager.updateHealth()
    }

    die() {
        this.game.audioManager.playSound('playerDeath')
    }

    move(direction, deltaTime) {
        const moveSpeed = this.speed * (this.isSprinting ? this.sprintMultiplier : 1)
        const moveVector = direction.clone().normalize().multiplyScalar(moveSpeed * deltaTime)

        // Apply rotation
        moveVector.applyEuler(new THREE.Euler(0, this.rotation.y, 0, 'YXZ'))

        this.velocity.x = moveVector.x
        this.velocity.z = moveVector.z
    }

    jump() {
        if (this.isGrounded && this.canJump) {
            this.velocity.y = this.jumpForce
            this.isGrounded = false
            this.canJump = false
            this.game.audioManager.playSound('jump')

            setTimeout(() => {
                this.canJump = true
            }, 500)
        }
    }

    update(deltaTime) {
        // Apply gravity
        if (!this.isGrounded) {
            this.velocity.y -= this.gravity * deltaTime
        }

        // Calculate movement direction
        const direction = new THREE.Vector3()
        if (this.moveForward) direction.z -= 1
        if (this.moveBackward) direction.z += 1
        if (this.moveLeft) direction.x -= 1
        if (this.moveRight) direction.x += 1

        if (direction.length() > 0) {
            this.move(direction, deltaTime)
        } else {
            this.velocity.x *= 0.9
            this.velocity.z *= 0.9
        }

        // Update position
        const newPosition = this.position.clone()
        newPosition.add(this.velocity.clone().multiplyScalar(deltaTime))

        // Check collision with level geometry
        const collision = this.checkCollision(newPosition)
        if (!collision.x) {
            this.position.x = newPosition.x
        }
        if (!collision.z) {
            this.position.z = newPosition.z
        }

        // Ground check and vertical movement
        if (newPosition.y < 2) {
            this.position.y = 2
            this.velocity.y = 0
            this.isGrounded = true
        } else if (!collision.y) {
            this.position.y = newPosition.y
        } else {
            this.velocity.y = 0
            if (this.velocity.y <= 0) {
                this.isGrounded = true
            }
        }

        // Keep player in bounds
        const bounds = 50
        this.position.x = Math.max(-bounds, Math.min(bounds, this.position.x))
        this.position.z = Math.max(-bounds, Math.min(bounds, this.position.z))

        // Update camera
        this.camera.position.copy(this.position)
        this.camera.rotation.copy(this.rotation)

        // Regenerate health slowly
        if (this.health < this.maxHealth) {
            this.health = Math.min(this.maxHealth, this.health + 1 * deltaTime)
            this.game.uiManager.updateHealth()
        }
    }

    checkCollision(newPosition) {
        const collision = { x: false, y: false, z: false }

        // Check collision with walls and obstacles
        const directions = [
            new THREE.Vector3(1, 0, 0),
            new THREE.Vector3(-1, 0, 0),
            new THREE.Vector3(0, 0, 1),
            new THREE.Vector3(0, 0, -1),
            new THREE.Vector3(0, -1, 0)
        ]

        for (const dir of directions) {
            this.raycaster.set(newPosition, dir)
            const intersects = this.raycaster.intersectObjects(this.game.scene.children, true)

            for (const intersect of intersects) {
                if (intersect.object.userData.solid && intersect.distance < this.radius) {
                    if (dir.x !== 0) collision.x = true
                    if (dir.y !== 0) collision.y = true
                    if (dir.z !== 0) collision.z = true
                }
            }
        }

        return collision
    }

    lookAt(x, y) {
        this.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotation.x + y))
        this.rotation.y += x
    }

    getForwardVector() {
        const direction = new THREE.Vector3(0, 0, -1)
        direction.applyEuler(this.camera.rotation)
        direction.y = 0
        direction.normalize()
        return direction
    }

    getRightVector() {
        const direction = new THREE.Vector3(1, 0, 0)
        direction.applyEuler(new THREE.Euler(0, this.rotation.y, 0, 'YXZ'))
        return direction
    }
}
