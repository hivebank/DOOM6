import * as THREE from 'three'
import { Game } from './engine/Game.js'

// Initialize the game when DOM is ready
const game = new Game()

// Expose game globally for debugging
window.DOOM6 = game

// Handle window resize
window.addEventListener('resize', () => {
    game.onResize()
})

// Detect mobile and show controls
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
if (isMobile) {
    document.getElementById('mobileControls').classList.add('show')
}
