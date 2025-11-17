import * as THREE from 'three'

export class LevelManager {
    constructor(game) {
        this.game = game
        this.currentLevel = null
        this.levelGeometry = []
    }

    loadLevel(levelNumber) {
        // Clear previous level
        this.clearLevel()

        this.currentLevel = levelNumber

        // Load level based on number
        switch (levelNumber) {
            case 1:
                this.createLevel1()
                break
            case 2:
                this.createLevel2()
                break
            case 3:
                this.createLevel3()
                break
            case 4:
                this.createLevel4()
                break
            case 5:
                this.createLevel5()
                break
            default:
                this.createLevel1()
        }

        this.game.uiManager.updateLevel()
        this.game.uiManager.showMessage(`LEVEL ${levelNumber}`, 2000)
    }

    clearLevel() {
        this.levelGeometry.forEach(obj => {
            this.game.scene.remove(obj)
            if (obj.geometry) obj.geometry.dispose()
            if (obj.material) obj.material.dispose()
        })
        this.levelGeometry = []
        this.game.enemyManager.clear()
    }

    createFloor(size = 100, color = 0x333333) {
        const geometry = new THREE.PlaneGeometry(size, size)
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.8,
            metalness: 0.2
        })
        const floor = new THREE.Mesh(geometry, material)
        floor.rotation.x = -Math.PI / 2
        floor.receiveShadow = true
        floor.userData.solid = true
        this.game.scene.add(floor)
        this.levelGeometry.push(floor)
        return floor
    }

    createWall(x, y, z, width, height, depth, color = 0x666666) {
        const geometry = new THREE.BoxGeometry(width, height, depth)
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.7,
            metalness: 0.3
        })
        const wall = new THREE.Mesh(geometry, material)
        wall.position.set(x, y, z)
        wall.castShadow = true
        wall.receiveShadow = true
        wall.userData.solid = true
        this.game.scene.add(wall)
        this.levelGeometry.push(wall)
        return wall
    }

    createPillar(x, z, height = 6, color = 0x444444) {
        const geometry = new THREE.CylinderGeometry(1, 1, height, 8)
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.6,
            metalness: 0.4
        })
        const pillar = new THREE.Mesh(geometry, material)
        pillar.position.set(x, height / 2, z)
        pillar.castShadow = true
        pillar.receiveShadow = true
        pillar.userData.solid = true
        this.game.scene.add(pillar)
        this.levelGeometry.push(pillar)
        return pillar
    }

    createCrate(x, y, z, size = 2, color = 0x8B4513) {
        const geometry = new THREE.BoxGeometry(size, size, size)
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.9,
            metalness: 0.1
        })
        const crate = new THREE.Mesh(geometry, material)
        crate.position.set(x, y, z)
        crate.castShadow = true
        crate.receiveShadow = true
        crate.userData.solid = true
        this.game.scene.add(crate)
        this.levelGeometry.push(crate)
        return crate
    }

    createLevel1() {
        // Tutorial level - simple arena
        this.createFloor(100, 0x222222)

        // Boundary walls
        this.createWall(0, 5, -50, 100, 10, 2, 0x444444)
        this.createWall(0, 5, 50, 100, 10, 2, 0x444444)
        this.createWall(-50, 5, 0, 2, 10, 100, 0x444444)
        this.createWall(50, 5, 0, 2, 10, 100, 0x444444)

        // Some cover crates
        this.createCrate(10, 1, 10, 2)
        this.createCrate(-10, 1, -10, 2)
        this.createCrate(15, 1, -15, 2)
        this.createCrate(-15, 1, 15, 2)

        // Spawn enemies
        this.game.enemyManager.startWave(1, 8)

        // Set spawn points
        const spawnPoints = [
            new THREE.Vector3(20, 0, 20),
            new THREE.Vector3(-20, 0, -20),
            new THREE.Vector3(20, 0, -20),
            new THREE.Vector3(-20, 0, 20)
        ]
        this.game.enemyManager.setSpawnPoints(spawnPoints)
    }

    createLevel2() {
        // Corridor level with pillars
        this.createFloor(100, 0x1a1a1a)

        // Boundary walls
        this.createWall(0, 5, -50, 100, 10, 2, 0x555555)
        this.createWall(0, 5, 50, 100, 10, 2, 0x555555)
        this.createWall(-50, 5, 0, 2, 10, 100, 0x555555)
        this.createWall(50, 5, 0, 2, 10, 100, 0x555555)

        // Pillars for cover
        for (let x = -30; x <= 30; x += 15) {
            for (let z = -30; z <= 30; z += 15) {
                if (Math.abs(x) > 5 || Math.abs(z) > 5) {
                    this.createPillar(x, z, 8, 0x333333)
                }
            }
        }

        // Spawn enemies
        this.game.enemyManager.startWave(2, 12)

        const spawnPoints = [
            new THREE.Vector3(30, 0, 30),
            new THREE.Vector3(-30, 0, -30),
            new THREE.Vector3(30, 0, -30),
            new THREE.Vector3(-30, 0, 30)
        ]
        this.game.enemyManager.setSpawnPoints(spawnPoints)
    }

    createLevel3() {
        // Maze-like level
        this.createFloor(100, 0x111111)

        // Boundary walls
        this.createWall(0, 5, -50, 100, 10, 2, 0x666666)
        this.createWall(0, 5, 50, 100, 10, 2, 0x666666)
        this.createWall(-50, 5, 0, 2, 10, 100, 0x666666)
        this.createWall(50, 5, 0, 2, 10, 100, 0x666666)

        // Create maze walls
        this.createWall(0, 2.5, 0, 2, 5, 40, 0x444444)
        this.createWall(20, 2.5, 20, 40, 5, 2, 0x444444)
        this.createWall(-20, 2.5, -20, 40, 5, 2, 0x444444)
        this.createWall(20, 2.5, -20, 2, 5, 40, 0x444444)
        this.createWall(-20, 2.5, 20, 2, 5, 40, 0x444444)

        // Crates
        this.createCrate(10, 1, -25, 2)
        this.createCrate(-10, 1, 25, 2)
        this.createCrate(25, 1, 10, 2)
        this.createCrate(-25, 1, -10, 2)

        // Spawn enemies
        this.game.enemyManager.startWave(3, 15)

        const spawnPoints = [
            new THREE.Vector3(35, 0, 35),
            new THREE.Vector3(-35, 0, -35),
            new THREE.Vector3(35, 0, -35),
            new THREE.Vector3(-35, 0, 35),
            new THREE.Vector3(0, 0, 35),
            new THREE.Vector3(0, 0, -35)
        ]
        this.game.enemyManager.setSpawnPoints(spawnPoints)
    }

    createLevel4() {
        // Multi-level arena
        this.createFloor(100, 0x0a0a0a)

        // Boundary walls
        this.createWall(0, 5, -50, 100, 10, 2, 0x777777)
        this.createWall(0, 5, 50, 100, 10, 2, 0x777777)
        this.createWall(-50, 5, 0, 2, 10, 100, 0x777777)
        this.createWall(50, 5, 0, 2, 10, 100, 0x777777)

        // Elevated platforms
        this.createWall(-20, 2, -20, 15, 4, 15, 0x555555)
        this.createWall(20, 2, 20, 15, 4, 15, 0x555555)
        this.createWall(-20, 2, 20, 15, 4, 15, 0x555555)
        this.createWall(20, 2, -20, 15, 4, 15, 0x555555)

        // Central structure
        this.createPillar(0, 0, 12, 0x222222)

        // Spawn enemies
        this.game.enemyManager.startWave(4, 18)

        const spawnPoints = [
            new THREE.Vector3(40, 0, 40),
            new THREE.Vector3(-40, 0, -40),
            new THREE.Vector3(40, 0, -40),
            new THREE.Vector3(-40, 0, 40),
            new THREE.Vector3(30, 0, 0),
            new THREE.Vector3(-30, 0, 0),
            new THREE.Vector3(0, 0, 30),
            new THREE.Vector3(0, 0, -30)
        ]
        this.game.enemyManager.setSpawnPoints(spawnPoints)
    }

    createLevel5() {
        // Final boss arena
        this.createFloor(120, 0x050505)

        // Boundary walls (taller and darker)
        this.createWall(0, 7.5, -60, 120, 15, 2, 0x880000)
        this.createWall(0, 7.5, 60, 120, 15, 2, 0x880000)
        this.createWall(-60, 7.5, 0, 2, 15, 120, 0x880000)
        this.createWall(60, 7.5, 0, 2, 15, 120, 0x880000)

        // Ring of pillars
        const radius = 30
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2
            const x = Math.cos(angle) * radius
            const z = Math.sin(angle) * radius
            this.createPillar(x, z, 10, 0x660000)
        }

        // Central platform
        this.createWall(0, 1, 0, 12, 2, 12, 0x330000)

        // Spawn final wave
        this.game.enemyManager.startWave(5, 25)

        const spawnPoints = []
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2
            const dist = 40
            spawnPoints.push(new THREE.Vector3(
                Math.cos(angle) * dist,
                0,
                Math.sin(angle) * dist
            ))
        }
        this.game.enemyManager.setSpawnPoints(spawnPoints)
    }
}
