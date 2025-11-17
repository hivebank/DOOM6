export class UIManager {
    constructor(game) {
        this.game = game

        this.healthBar = document.getElementById('healthFill')
        this.healthText = document.getElementById('healthText')
        this.ammoCounter = document.getElementById('ammoCounter')
        this.weaponName = document.getElementById('weaponName')
        this.scoreDisplay = document.getElementById('score')
        this.killCounter = document.getElementById('killCounter')
        this.levelInfo = document.getElementById('levelInfo')
        this.damageOverlay = document.getElementById('damageOverlay')
    }

    update() {
        this.updateHealth()
        this.updateAmmo()
        this.updateWeapon()
        this.updateScore()
        this.updateKills()
        this.updateLevel()
    }

    updateHealth() {
        const healthPercent = (this.game.player.health / this.game.player.maxHealth) * 100
        this.healthBar.style.width = healthPercent + '%'
        this.healthText.textContent = Math.ceil(this.game.player.health)

        // Change color based on health
        if (healthPercent > 60) {
            this.healthBar.style.background = 'linear-gradient(to right, #00ff00, #66ff66)'
        } else if (healthPercent > 30) {
            this.healthBar.style.background = 'linear-gradient(to right, #ffaa00, #ffdd66)'
        } else {
            this.healthBar.style.background = 'linear-gradient(to right, #ff0000, #ff6666)'
        }
    }

    updateAmmo() {
        const weapon = this.game.weaponSystem.weapons[this.game.weaponSystem.currentWeapon]
        const clipAmmo = this.game.weaponSystem.clipAmmo[this.game.weaponSystem.currentWeapon]
        const reserveAmmo = this.game.weaponSystem.ammo[this.game.weaponSystem.currentWeapon]

        this.ammoCounter.textContent = `${clipAmmo} / ${reserveAmmo}`
    }

    updateWeapon() {
        const weapon = this.game.weaponSystem.weapons[this.game.weaponSystem.currentWeapon]
        this.weaponName.textContent = weapon.name
    }

    updateScore() {
        this.scoreDisplay.textContent = `Score: ${this.game.score}`
    }

    updateKills() {
        this.killCounter.textContent = `Kills: ${this.game.kills}`
    }

    updateLevel() {
        this.levelInfo.textContent = `Level ${this.game.currentLevel}`
    }

    showDamageEffect() {
        this.damageOverlay.classList.add('show')
        setTimeout(() => {
            this.damageOverlay.classList.remove('show')
        }, 200)
    }

    showMessage(message, duration = 3000) {
        // Create temporary message element
        const msgElement = document.createElement('div')
        msgElement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: #fff;
            padding: 20px 40px;
            font-size: 24px;
            font-weight: bold;
            border: 2px solid #fff;
            border-radius: 10px;
            z-index: 9999;
            text-align: center;
        `
        msgElement.textContent = message
        document.body.appendChild(msgElement)

        setTimeout(() => {
            document.body.removeChild(msgElement)
        }, duration)
    }
}
