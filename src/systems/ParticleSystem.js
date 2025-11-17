import * as THREE from 'three'

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene
        this.particles = []
    }

    createMuzzleFlash(position) {
        const particleCount = 10
        const geometry = new THREE.BufferGeometry()
        const positions = []
        const colors = []

        for (let i = 0; i < particleCount; i++) {
            const x = (Math.random() - 0.5) * 0.2
            const y = (Math.random() - 0.5) * 0.2
            const z = (Math.random() - 0.5) * 0.2

            positions.push(x, y, z)
            colors.push(1, Math.random() * 0.5, 0)
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))

        const material = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        })

        const particles = new THREE.Points(geometry, material)
        particles.position.copy(position)
        this.scene.add(particles)

        // Animate and remove
        const duration = 0.1
        const startTime = Date.now()
        const startPosition = position.clone()

        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000
            const progress = elapsed / duration

            if (progress < 1) {
                material.opacity = 1 - progress
                requestAnimationFrame(animate)
            } else {
                this.scene.remove(particles)
                geometry.dispose()
                material.dispose()
            }
        }

        animate()
    }

    createBloodSplatter(position) {
        const particleCount = 15
        const particles = []

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.05, 4, 4)
            const material = new THREE.MeshBasicMaterial({
                color: 0x880000,
                transparent: true,
                opacity: 1
            })

            const particle = new THREE.Mesh(geometry, material)
            particle.position.copy(position)

            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 3,
                Math.random() * 3,
                (Math.random() - 0.5) * 3
            )

            this.scene.add(particle)

            particles.push({
                mesh: particle,
                velocity: velocity,
                lifetime: 0.5,
                age: 0
            })
        }

        this.particles.push(...particles)
    }

    createBulletImpact(position, normal) {
        const particleCount = 8
        const particles = []

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.02, 4, 4)
            const material = new THREE.MeshBasicMaterial({
                color: 0xcccccc,
                transparent: true,
                opacity: 1
            })

            const particle = new THREE.Mesh(geometry, material)
            particle.position.copy(position)

            const velocity = new THREE.Vector3(
                normal.x + (Math.random() - 0.5) * 2,
                normal.y + Math.random() * 2,
                normal.z + (Math.random() - 0.5) * 2
            )

            this.scene.add(particle)

            particles.push({
                mesh: particle,
                velocity: velocity,
                lifetime: 0.3,
                age: 0
            })
        }

        this.particles.push(...particles)
    }

    createExplosion(position, color, particleCount = 30) {
        const particles = []

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 4, 4)
            const material = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 1
            })

            const particle = new THREE.Mesh(geometry, material)
            particle.position.copy(position)

            const angle = (i / particleCount) * Math.PI * 2
            const speed = 2 + Math.random() * 3

            const velocity = new THREE.Vector3(
                Math.cos(angle) * speed,
                Math.random() * 4,
                Math.sin(angle) * speed
            )

            this.scene.add(particle)

            particles.push({
                mesh: particle,
                velocity: velocity,
                lifetime: 1.0,
                age: 0
            })
        }

        this.particles.push(...particles)
    }

    update(deltaTime) {
        this.particles = this.particles.filter(particle => {
            particle.age += deltaTime

            if (particle.age >= particle.lifetime) {
                this.scene.remove(particle.mesh)
                particle.mesh.geometry.dispose()
                particle.mesh.material.dispose()
                return false
            }

            // Update position
            particle.mesh.position.add(
                particle.velocity.clone().multiplyScalar(deltaTime)
            )

            // Apply gravity
            particle.velocity.y -= 9.8 * deltaTime

            // Fade out
            const lifeProgress = particle.age / particle.lifetime
            particle.mesh.material.opacity = 1 - lifeProgress

            // Shrink
            const scale = 1 - lifeProgress * 0.5
            particle.mesh.scale.set(scale, scale, scale)

            return true
        })
    }
}
