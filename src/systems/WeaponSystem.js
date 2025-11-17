import * as THREE from 'three'

export class WeaponSystem {
    constructor(game) {
        this.game = game

        this.weapons = {
            pistol: {
                name: 'Pistol',
                damage: 15,
                fireRate: 0.3,
                maxAmmo: 120,
                clipSize: 12,
                reloadTime: 1.2,
                spread: 0.02,
                range: 50,
                auto: false
            },
            rifle: {
                name: 'Assault Rifle',
                damage: 25,
                fireRate: 0.1,
                maxAmmo: 180,
                clipSize: 30,
                reloadTime: 2.0,
                spread: 0.03,
                range: 60,
                auto: true
            },
            shotgun: {
                name: 'Shotgun',
                damage: 15,
                fireRate: 0.8,
                maxAmmo: 40,
                clipSize: 8,
                reloadTime: 2.5,
                spread: 0.15,
                range: 20,
                auto: false,
                pellets: 8
            },
            sniper: {
                name: 'Sniper Rifle',
                damage: 100,
                fireRate: 1.5,
                maxAmmo: 30,
                clipSize: 5,
                reloadTime: 3.0,
                spread: 0.001,
                range: 100,
                auto: false
            }
        }

        this.currentWeapon = 'rifle'
        this.ammo = {}
        this.clipAmmo = {}
        this.lastFireTime = 0
        this.isReloading = false
        this.isFiring = false

        // Initialize ammo
        for (const weaponKey in this.weapons) {
            const weapon = this.weapons[weaponKey]
            this.ammo[weaponKey] = weapon.maxAmmo
            this.clipAmmo[weaponKey] = weapon.clipSize
        }

        // Create weapon model
        this.weaponModel = this.createWeaponModel()
        this.game.camera.add(this.weaponModel)
        this.game.scene.add(this.game.camera)

        // Raycaster for shooting
        this.raycaster = new THREE.Raycaster()
    }

    createWeaponModel() {
        const group = new THREE.Group()

        // Gun body
        const bodyGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.5)
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            metalness: 0.8,
            roughness: 0.2
        })
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
        body.position.set(0.3, -0.3, -0.5)
        group.add(body)

        // Barrel
        const barrelGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8)
        const barrelMaterial = new THREE.MeshStandardMaterial({
            color: 0x111111,
            metalness: 0.9,
            roughness: 0.1
        })
        const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial)
        barrel.rotation.x = Math.PI / 2
        barrel.position.set(0.3, -0.27, -0.85)
        group.add(barrel)

        return group
    }

    switchWeapon(weaponKey) {
        if (this.weapons[weaponKey] && !this.isReloading) {
            this.currentWeapon = weaponKey
            this.game.uiManager.updateWeapon()
            this.game.uiManager.updateAmmo()
            this.game.audioManager.playSound('weaponSwitch')
        }
    }

    reload() {
        if (this.isReloading) return

        const weapon = this.weapons[this.currentWeapon]
        const currentClip = this.clipAmmo[this.currentWeapon]
        const reserveAmmo = this.ammo[this.currentWeapon]

        if (currentClip >= weapon.clipSize || reserveAmmo <= 0) return

        this.isReloading = true
        this.game.audioManager.playSound('reload')

        setTimeout(() => {
            const ammoNeeded = weapon.clipSize - currentClip
            const ammoToReload = Math.min(ammoNeeded, reserveAmmo)

            this.clipAmmo[this.currentWeapon] += ammoToReload
            this.ammo[this.currentWeapon] -= ammoToReload

            this.isReloading = false
            this.game.uiManager.updateAmmo()
        }, weapon.reloadTime * 1000)
    }

    fire() {
        if (this.isReloading) return

        const weapon = this.weapons[this.currentWeapon]
        const currentTime = Date.now() / 1000

        if (currentTime - this.lastFireTime < weapon.fireRate) return

        if (this.clipAmmo[this.currentWeapon] <= 0) {
            this.game.audioManager.playSound('emptyGun')
            this.reload()
            return
        }

        this.lastFireTime = currentTime
        this.clipAmmo[this.currentWeapon]--

        // Play shoot sound
        this.game.audioManager.playSound('shoot')

        // Weapon recoil animation
        this.weaponRecoil()

        // Muzzle flash
        this.createMuzzleFlash()

        // Shoot projectile(s)
        const pellets = weapon.pellets || 1
        for (let i = 0; i < pellets; i++) {
            this.shootRay(weapon)
        }

        this.game.uiManager.updateAmmo()

        // Auto reload when empty
        if (this.clipAmmo[this.currentWeapon] === 0) {
            setTimeout(() => this.reload(), 300)
        }
    }

    shootRay(weapon) {
        // Calculate spread
        const spread = weapon.spread
        const spreadX = (Math.random() - 0.5) * spread
        const spreadY = (Math.random() - 0.5) * spread

        // Set ray direction with spread
        const direction = new THREE.Vector3(spreadX, spreadY, -1)
        direction.applyQuaternion(this.game.camera.quaternion)
        direction.normalize()

        this.raycaster.set(this.game.camera.position, direction)
        this.raycaster.far = weapon.range

        // Check for hits
        const intersects = this.raycaster.intersectObjects(this.game.scene.children, true)

        for (const intersect of intersects) {
            // Check if we hit an enemy
            if (intersect.object.userData.enemy) {
                const enemy = intersect.object.userData.enemy
                enemy.takeDamage(weapon.damage)

                // Create blood effect
                this.game.particleSystem.createBloodSplatter(intersect.point)

                this.game.audioManager.playSound('hitEnemy')
                break
            }

            // Check if we hit a wall
            if (intersect.object.userData.solid) {
                // Create bullet impact
                this.game.particleSystem.createBulletImpact(intersect.point, intersect.face.normal)
                break
            }
        }

        // Create bullet tracer
        this.createBulletTracer(this.game.camera.position, direction, weapon.range)
    }

    weaponRecoil() {
        const originalPosition = this.weaponModel.position.clone()
        const recoilAmount = 0.1

        this.weaponModel.position.z += recoilAmount
        this.weaponModel.position.y -= recoilAmount * 0.5
        this.weaponModel.rotation.x += 0.1

        // Return to original position
        const duration = 100
        const startTime = Date.now()

        const animate = () => {
            const elapsed = Date.now() - startTime
            const progress = Math.min(elapsed / duration, 1)

            this.weaponModel.position.lerp(originalPosition, progress)
            this.weaponModel.rotation.x *= (1 - progress)

            if (progress < 1) {
                requestAnimationFrame(animate)
            }
        }

        animate()
    }

    createMuzzleFlash() {
        const flash = new THREE.PointLight(0xffaa00, 2, 5)
        flash.position.copy(this.weaponModel.position)
        flash.position.z -= 0.8
        this.game.camera.add(flash)

        setTimeout(() => {
            this.game.camera.remove(flash)
        }, 50)

        // Particle effect
        const flashPosition = new THREE.Vector3()
        flashPosition.copy(this.weaponModel.position)
        flashPosition.z -= 0.8
        flashPosition.applyMatrix4(this.game.camera.matrixWorld)

        this.game.particleSystem.createMuzzleFlash(flashPosition)
    }

    createBulletTracer(start, direction, range) {
        const end = start.clone().add(direction.multiplyScalar(range))

        const geometry = new THREE.BufferGeometry().setFromPoints([start, end])
        const material = new THREE.LineBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.5
        })

        const line = new THREE.Line(geometry, material)
        this.game.scene.add(line)

        // Fade out and remove
        setTimeout(() => {
            this.game.scene.remove(line)
            geometry.dispose()
            material.dispose()
        }, 50)
    }

    update(deltaTime) {
        // Auto fire for automatic weapons
        if (this.isFiring && this.weapons[this.currentWeapon].auto) {
            this.fire()
        }
    }

    startFiring() {
        this.isFiring = true
        this.fire()
    }

    stopFiring() {
        this.isFiring = false
    }
}
