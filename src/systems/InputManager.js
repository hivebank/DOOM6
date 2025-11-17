export class InputManager {
    constructor(game) {
        this.game = game
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

        this.keys = {}
        this.mouseMovement = { x: 0, y: 0 }
        this.mouseSensitivity = 0.002

        // Mobile touch controls
        this.joystickActive = false
        this.joystickCenter = { x: 0, y: 0 }
        this.joystickPosition = { x: 0, y: 0 }
        this.touchLookStart = null

        this.setupEventListeners()
    }

    setupEventListeners() {
        // Keyboard events
        window.addEventListener('keydown', (e) => this.onKeyDown(e))
        window.addEventListener('keyup', (e) => this.onKeyUp(e))

        // Mouse events
        if (!this.isMobile) {
            document.addEventListener('mousemove', (e) => this.onMouseMove(e))
            document.addEventListener('mousedown', (e) => this.onMouseDown(e))
            document.addEventListener('mouseup', (e) => this.onMouseUp(e))

            // Pointer lock
            document.addEventListener('pointerlockchange', () => {
                if (document.pointerLockElement) {
                    // Pointer is locked
                } else {
                    // Pointer unlocked - pause game
                    if (this.game.isRunning) {
                        this.game.isPaused = true
                    }
                }
            })
        }

        // Mobile touch controls
        if (this.isMobile) {
            this.setupMobileControls()
        }

        // Prevent context menu
        window.addEventListener('contextmenu', (e) => e.preventDefault())
    }

    setupMobileControls() {
        const joystick = document.getElementById('joystick')
        const joystickKnob = document.getElementById('joystickKnob')
        const shootButton = document.getElementById('shootButton')
        const reloadButton = document.getElementById('reloadButton')

        // Joystick for movement
        joystick.addEventListener('touchstart', (e) => {
            e.preventDefault()
            this.joystickActive = true

            const rect = joystick.getBoundingClientRect()
            this.joystickCenter = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            }
        })

        joystick.addEventListener('touchmove', (e) => {
            if (!this.joystickActive) return
            e.preventDefault()

            const touch = e.touches[0]
            const dx = touch.clientX - this.joystickCenter.x
            const dy = touch.clientY - this.joystickCenter.y

            const distance = Math.sqrt(dx * dx + dy * dy)
            const maxDistance = 45

            if (distance > maxDistance) {
                const angle = Math.atan2(dy, dx)
                this.joystickPosition.x = Math.cos(angle) * maxDistance
                this.joystickPosition.y = Math.sin(angle) * maxDistance
            } else {
                this.joystickPosition.x = dx
                this.joystickPosition.y = dy
            }

            // Update knob position
            joystickKnob.style.transform = `translate(-50%, -50%) translate(${this.joystickPosition.x}px, ${this.joystickPosition.y}px)`

            // Set player movement
            const normalized = {
                x: this.joystickPosition.x / maxDistance,
                y: this.joystickPosition.y / maxDistance
            }

            this.game.player.moveRight = normalized.x > 0.2
            this.game.player.moveLeft = normalized.x < -0.2
            this.game.player.moveForward = normalized.y < -0.2
            this.game.player.moveBackward = normalized.y > 0.2
        })

        joystick.addEventListener('touchend', (e) => {
            e.preventDefault()
            this.joystickActive = false
            this.joystickPosition = { x: 0, y: 0 }
            joystickKnob.style.transform = 'translate(-50%, -50%)'

            this.game.player.moveForward = false
            this.game.player.moveBackward = false
            this.game.player.moveLeft = false
            this.game.player.moveRight = false
        })

        // Shoot button
        shootButton.addEventListener('touchstart', (e) => {
            e.preventDefault()
            this.game.weaponSystem.startFiring()
        })

        shootButton.addEventListener('touchend', (e) => {
            e.preventDefault()
            this.game.weaponSystem.stopFiring()
        })

        // Reload button
        reloadButton.addEventListener('touchstart', (e) => {
            e.preventDefault()
            this.game.weaponSystem.reload()
        })

        // Touch look (drag on screen to look around)
        const lookArea = document.body

        lookArea.addEventListener('touchstart', (e) => {
            // Ignore if touching UI elements
            if (e.target.closest('#mobileControls')) return

            if (e.touches.length === 1) {
                this.touchLookStart = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY
                }
            }
        })

        lookArea.addEventListener('touchmove', (e) => {
            if (!this.touchLookStart) return
            if (e.target.closest('#mobileControls')) return

            e.preventDefault()

            const touch = e.touches[0]
            const dx = touch.clientX - this.touchLookStart.x
            const dy = touch.clientY - this.touchLookStart.y

            this.game.player.lookAt(
                dx * this.mouseSensitivity * 2,
                dy * this.mouseSensitivity * 2
            )

            this.touchLookStart = {
                x: touch.clientX,
                y: touch.clientY
            }
        })

        lookArea.addEventListener('touchend', (e) => {
            this.touchLookStart = null
        })
    }

    onKeyDown(e) {
        this.keys[e.code] = true

        // Movement
        if (e.code === 'KeyW') this.game.player.moveForward = true
        if (e.code === 'KeyS') this.game.player.moveBackward = true
        if (e.code === 'KeyA') this.game.player.moveLeft = true
        if (e.code === 'KeyD') this.game.player.moveRight = true

        // Sprint
        if (e.code === 'ShiftLeft') this.game.player.isSprinting = true

        // Jump
        if (e.code === 'Space') this.game.player.jump()

        // Reload
        if (e.code === 'KeyR') this.game.weaponSystem.reload()

        // Weapon switching
        if (e.code === 'Digit1') this.game.weaponSystem.switchWeapon('pistol')
        if (e.code === 'Digit2') this.game.weaponSystem.switchWeapon('rifle')
        if (e.code === 'Digit3') this.game.weaponSystem.switchWeapon('shotgun')
        if (e.code === 'Digit4') this.game.weaponSystem.switchWeapon('sniper')

        // Pause
        if (e.code === 'Escape') {
            if (this.game.isRunning) {
                this.game.showMainMenu()
            }
        }
    }

    onKeyUp(e) {
        this.keys[e.code] = false

        if (e.code === 'KeyW') this.game.player.moveForward = false
        if (e.code === 'KeyS') this.game.player.moveBackward = false
        if (e.code === 'KeyA') this.game.player.moveLeft = false
        if (e.code === 'KeyD') this.game.player.moveRight = false
        if (e.code === 'ShiftLeft') this.game.player.isSprinting = false
    }

    onMouseMove(e) {
        if (document.pointerLockElement) {
            this.mouseMovement.x = e.movementX
            this.mouseMovement.y = e.movementY

            this.game.player.lookAt(
                this.mouseMovement.x * this.mouseSensitivity,
                -this.mouseMovement.y * this.mouseSensitivity
            )
        }
    }

    onMouseDown(e) {
        if (e.button === 0) { // Left click
            if (this.game.isRunning && document.pointerLockElement) {
                this.game.weaponSystem.startFiring()
            }
        }
    }

    onMouseUp(e) {
        if (e.button === 0) {
            this.game.weaponSystem.stopFiring()
        }
    }

    update(deltaTime) {
        // Any per-frame input updates
    }
}
