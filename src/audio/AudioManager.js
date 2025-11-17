export class AudioManager {
    constructor() {
        this.sounds = {}
        this.musicTracks = {}
        this.currentMusic = null
        this.masterVolume = 0.5
        this.musicVolume = 0.3
        this.sfxVolume = 0.7
        this.isMuted = false

        // Audio context for web audio API
        this.audioContext = null
        this.initAudioContext()

        // Create sounds using oscillators (procedural audio)
        this.createProceduralSounds()
    }

    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
        } catch (e) {
            console.warn('Web Audio API not supported')
        }
    }

    createProceduralSounds() {
        // We'll use procedural audio generation since we don't have audio files
        // These are placeholder methods that will play synthesized sounds
    }

    playSound(soundName) {
        if (!this.audioContext || this.isMuted) return

        try {
            switch (soundName) {
                case 'shoot':
                    this.playShootSound()
                    break
                case 'reload':
                    this.playReloadSound()
                    break
                case 'emptyGun':
                    this.playEmptyGunSound()
                    break
                case 'hitEnemy':
                    this.playHitSound()
                    break
                case 'playerHurt':
                    this.playPlayerHurtSound()
                    break
                case 'playerDeath':
                    this.playPlayerDeathSound()
                    break
                case 'enemyDeath':
                    this.playEnemyDeathSound()
                    break
                case 'enemyAttack':
                    this.playEnemyAttackSound()
                    break
                case 'enemySpawn':
                    this.playEnemySpawnSound()
                    break
                case 'jump':
                    this.playJumpSound()
                    break
                case 'weaponSwitch':
                    this.playWeaponSwitchSound()
                    break
                case 'levelComplete':
                    this.playLevelCompleteSound()
                    break
                case 'gameOver':
                    this.playGameOverSound()
                    break
                case 'victory':
                    this.playVictorySound()
                    break
            }
        } catch (e) {
            console.warn('Error playing sound:', e)
        }
    }

    playShootSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 100
        oscillator.type = 'sawtooth'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.1)
    }

    playReloadSound() {
        const times = [0, 0.1, 0.3, 0.5]
        times.forEach(time => {
            const oscillator = this.audioContext.createOscillator()
            const gainNode = this.audioContext.createGain()

            oscillator.connect(gainNode)
            gainNode.connect(this.audioContext.destination)

            oscillator.frequency.value = 200 + time * 100
            oscillator.type = 'square'

            gainNode.gain.setValueAtTime(this.sfxVolume * 0.2, this.audioContext.currentTime + time)
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + time + 0.1)

            oscillator.start(this.audioContext.currentTime + time)
            oscillator.stop(this.audioContext.currentTime + time + 0.1)
        })
    }

    playEmptyGunSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 150
        oscillator.type = 'square'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.1, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.05)
    }

    playHitSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 80
        oscillator.type = 'sine'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.15)
    }

    playPlayerHurtSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 300
        oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.2)
        oscillator.type = 'sawtooth'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.4, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.2)
    }

    playPlayerDeathSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 400
        oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 1)
        oscillator.type = 'sawtooth'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.5, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 1)
    }

    playEnemyDeathSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 200
        oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.4)
        oscillator.type = 'square'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.4)
    }

    playEnemyAttackSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 150
        oscillator.type = 'triangle'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.25, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.2)
    }

    playEnemySpawnSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 100
        oscillator.frequency.exponentialRampToValueAtTime(300, this.audioContext.currentTime + 0.3)
        oscillator.type = 'sine'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.2, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.3)
    }

    playJumpSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 200
        oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1)
        oscillator.type = 'sine'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.2, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.1)
    }

    playWeaponSwitchSound() {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 400
        oscillator.type = 'sine'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.15, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.1)
    }

    playLevelCompleteSound() {
        // Play ascending arpeggio
        const frequencies = [261.63, 329.63, 392.00, 523.25]
        frequencies.forEach((freq, i) => {
            const oscillator = this.audioContext.createOscillator()
            const gainNode = this.audioContext.createGain()

            oscillator.connect(gainNode)
            gainNode.connect(this.audioContext.destination)

            oscillator.frequency.value = freq
            oscillator.type = 'sine'

            const startTime = this.audioContext.currentTime + i * 0.15
            gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, startTime)
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3)

            oscillator.start(startTime)
            oscillator.stop(startTime + 0.3)
        })
    }

    playGameOverSound() {
        // Play descending tone
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = 400
        oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 1.5)
        oscillator.type = 'triangle'

        gainNode.gain.setValueAtTime(this.sfxVolume * 0.4, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.5)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 1.5)
    }

    playVictorySound() {
        // Play triumphant melody
        const melody = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]
        melody.forEach((freq, i) => {
            const oscillator = this.audioContext.createOscillator()
            const gainNode = this.audioContext.createGain()

            oscillator.connect(gainNode)
            gainNode.connect(this.audioContext.destination)

            oscillator.frequency.value = freq
            oscillator.type = 'sine'

            const startTime = this.audioContext.currentTime + i * 0.1
            gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, startTime)
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2)

            oscillator.start(startTime)
            oscillator.stop(startTime + 0.2)
        })
    }

    playMusic(trackName) {
        // Placeholder for music
        // In a full implementation, this would load and play audio files
        this.currentMusic = trackName
    }

    stopMusic() {
        this.currentMusic = null
    }

    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume))
    }

    toggleMute() {
        this.isMuted = !this.isMuted
    }
}
