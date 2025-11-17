export class SaveSystem {
    constructor(game) {
        this.game = game
        this.saveKey = 'doom6_save'

        // Check if there's a saved game
        if (this.hasSavedGame()) {
            document.getElementById('continueButton').style.display = 'block'
        }
    }

    save() {
        const saveData = {
            score: this.game.score,
            kills: this.game.kills,
            level: this.game.currentLevel,
            health: this.game.player.health,
            weapons: {
                current: this.game.weaponSystem.currentWeapon,
                ammo: this.game.weaponSystem.ammo,
                clipAmmo: this.game.weaponSystem.clipAmmo
            },
            timestamp: Date.now()
        }

        try {
            localStorage.setItem(this.saveKey, JSON.stringify(saveData))
            return true
        } catch (e) {
            console.error('Failed to save game:', e)
            return false
        }
    }

    load() {
        try {
            const saveData = localStorage.getItem(this.saveKey)
            if (saveData) {
                return JSON.parse(saveData)
            }
        } catch (e) {
            console.error('Failed to load game:', e)
        }
        return null
    }

    hasSavedGame() {
        return localStorage.getItem(this.saveKey) !== null
    }

    deleteSave() {
        try {
            localStorage.removeItem(this.saveKey)
            document.getElementById('continueButton').style.display = 'none'
            return true
        } catch (e) {
            console.error('Failed to delete save:', e)
            return false
        }
    }

    // Auto-save functionality
    startAutoSave(intervalSeconds = 30) {
        setInterval(() => {
            if (this.game.isRunning && !this.game.isPaused) {
                this.save()
            }
        }, intervalSeconds * 1000)
    }
}
