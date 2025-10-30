const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d')

// Set canvas to full screen
canvas.width = window.innerWidth
canvas.height = window.innerHeight

c.fillRect(0, 0, canvas.width, canvas.height)

const gravity = 1.4
let gameEnded = false

const background = new Sprite({
  position: { x: 0, y: 0 },
  imageSrc: './img/background.png',
  isBackground: true
})

// Calculate initial scales based on screen size
const baseShopScale = 2.75
const baseFighterScale = 2.5
const screenScale = Math.min(canvas.width / 1024, canvas.height / 576)

// Calculate ground level for positioning (same as in Fighter class)
const groundOffset = Math.max(96, canvas.height * 0.15)
const groundLevel = canvas.height - groundOffset

const shop = new Sprite({
  position: {
    x: canvas.width * 0.65,
    y: groundLevel - 320 // Position shop on the ground
  },
  imageSrc: './img/shop.png',
  scale: baseShopScale * screenScale,
  framesMax: 6
})

const player = new Fighter({
  position: {
    x: canvas.width * 0.35, // Position player towards left-center
    y: groundLevel - 150 // Start on ground
  },
  velocity: {
    x: 0,
    y: 0
  },
  offset: {
    x: 0,
    y: 0
  },
  imageSrc: './img/samuraiMack/Idle.png',
  framesMax: 8,
  scale: baseFighterScale * screenScale,
  offset: {
    x: 215,
    y: 157
  },
  sprites: {
    idle: {
      imageSrc: './img/samuraiMack/Idle.png',
      framesMax: 8
    },
    run: {
      imageSrc: './img/samuraiMack/Run.png',
      framesMax: 8
    },
    jump: {
      imageSrc: './img/samuraiMack/Jump.png',
      framesMax: 2
    },
    fall: {
      imageSrc: './img/samuraiMack/Fall.png',
      framesMax: 2
    },
    attack1: {
      imageSrc: './img/samuraiMack/Attack1.png',
      framesMax: 6
    },
    takeHit: {
      imageSrc: './img/samuraiMack/Take Hit - white silhouette.png',
      framesMax: 4
    },
    death: {
      imageSrc: './img/samuraiMack/Death.png',
      framesMax: 6
    }
  },
  attackBox: {
    offset: {
      x: 100,
      y: 50
    },
    width: 160,
    height: 50
  }
})

const enemy = new Fighter({
  position: {
    x: canvas.width * 0.60, // Position enemy towards right-center
    y: groundLevel - 150 // Start on ground
  },
  velocity: {
    x: 0,
    y: 0
  },
  color: 'blue',
  offset: {
    x: -50,
    y: 0
  },
  imageSrc: './img/kenji/Idle.png',
  framesMax: 4,
  scale: baseFighterScale * screenScale,
  offset: {
    x: 215,
    y: 172
  },
  sprites: {
    idle: {
      imageSrc: './img/kenji/Idle.png',
      framesMax: 4
    },
    run: {
      imageSrc: './img/kenji/Run.png',
      framesMax: 8
    },
    jump: {
      imageSrc: './img/kenji/Jump.png',
      framesMax: 2
    },
    fall: {
      imageSrc: './img/kenji/Fall.png',
      framesMax: 2
    },
    attack1: {
      imageSrc: './img/kenji/Attack1.png',
      framesMax: 4
    },
    takeHit: {
      imageSrc: './img/kenji/Take hit.png',
      framesMax: 3
    },
    death: {
      imageSrc: './img/kenji/Death.png',
      framesMax: 7
    }
  },
  attackBox: {
    offset: {
      x: -170,
      y: 50
    },
    width: 170,
    height: 50
  }
})

console.log(player)

const keys = {
  a: {
    pressed: false
  },
  d: {
    pressed: false
  },
  ArrowRight: {
    pressed: false
  },
  ArrowLeft: {
    pressed: false
  }
}

decreaseTimer()

function resetGame() {
  // Reset game state
  gameEnded = false

  // Reset timer
  timer = 60
  clearTimeout(timerId)
  decreaseTimer()

  // Reset player completely
  player.health = 100
  player.dead = false
  player.position.x = canvas.width * 0.35
  player.position.y = groundLevel - 150
  player.velocity.x = 0
  player.velocity.y = 0
  player.canJump = true
  player.isAttacking = false
  player.framesCurrent = 0
  player.framesElapsed = 0
  // Force reset to idle sprite
  player.image = player.sprites.idle.image
  player.framesMax = player.sprites.idle.framesMax

  // Reset enemy completely
  enemy.health = 100
  enemy.dead = false
  enemy.position.x = canvas.width * 0.60
  enemy.position.y = groundLevel - 150
  enemy.velocity.x = 0
  enemy.velocity.y = 0
  enemy.canJump = true
  enemy.isAttacking = false
  enemy.framesCurrent = 0
  enemy.framesElapsed = 0
  // Force reset to idle sprite
  enemy.image = enemy.sprites.idle.image
  enemy.framesMax = enemy.sprites.idle.framesMax

  // Reset UI
  document.querySelector('#displayText').style.display = 'none'
  document.querySelector('#playerHealth').style.width = '100%'
  document.querySelector('#enemyHealth').style.width = '100%'
  document.querySelector('#timer').innerHTML = timer
}

function animate() {
  window.requestAnimationFrame(animate)
  c.fillStyle = 'black'
  c.fillRect(0, 0, canvas.width, canvas.height)
  background.update()
  shop.update()
  c.fillStyle = 'rgba(255, 255, 255, 0.15)'
  c.fillRect(0, 0, canvas.width, canvas.height)
  player.update()
  enemy.update()

  player.velocity.x = 0
  enemy.velocity.x = 0

  // player movement

  if (keys.a.pressed && player.lastKey === 'a') {
    player.velocity.x = -8
    player.switchSprite('run')
  } else if (keys.d.pressed && player.lastKey === 'd') {
    player.velocity.x = 8
    player.switchSprite('run')
  } else {
    player.switchSprite('idle')
  }

  // jumping
  if (player.velocity.y < 0) {
    player.switchSprite('jump')
  } else if (player.velocity.y > 0) {
    player.switchSprite('fall')
  }

  // Enemy movement
  if (keys.ArrowLeft.pressed && enemy.lastKey === 'ArrowLeft') {
    enemy.velocity.x = -8
    enemy.switchSprite('run')
  } else if (keys.ArrowRight.pressed && enemy.lastKey === 'ArrowRight') {
    enemy.velocity.x = 8
    enemy.switchSprite('run')
  } else {
    enemy.switchSprite('idle')
  }

  // jumping
  if (enemy.velocity.y < 0) {
    enemy.switchSprite('jump')
  } else if (enemy.velocity.y > 0) {
    enemy.switchSprite('fall')
  }

  // detect for collision & enemy gets hit
  if (
    rectangularCollision({
      rectangle1: player,
      rectangle2: enemy
    }) &&
    player.isAttacking &&
    player.framesCurrent === 4
  ) {
    enemy.takeHit()
    player.isAttacking = false

    gsap.to('#enemyHealth', {
      width: enemy.health + '%'
    })
  }

  // if player misses
  if (player.isAttacking && player.framesCurrent === 4) {
    player.isAttacking = false
  }

  // this is where our player gets hit
  if (
    rectangularCollision({
      rectangle1: enemy,
      rectangle2: player
    }) &&
    enemy.isAttacking &&
    enemy.framesCurrent === 3
  ) {
    player.takeHit()
    enemy.isAttacking = false

    gsap.to('#playerHealth', {
      width: player.health + '%'
    })
  }

  // if player misses
  if (enemy.isAttacking && enemy.framesCurrent === 3) {
    enemy.isAttacking = false
  }

  // end game based on health
  if (enemy.health <= 0 || player.health <= 0) {
    if (!gameEnded) {
      gameEnded = true
      determineWinner({ player, enemy, timerId })
    }
  }
}

animate()

window.addEventListener('keydown', (event) => {
  if (!player.dead) {
    switch (event.key) {
      case 'd':
        keys.d.pressed = true
        player.lastKey = 'd'
        break
      case 'a':
        keys.a.pressed = true
        player.lastKey = 'a'
        break
      case 'w':
        if (player.canJump) {
          player.velocity.y = -20
        }
        break
      case 's':
        player.attack()
        break
    }
  }

  if (!enemy.dead) {
    switch (event.key) {
      case 'ArrowRight':
        keys.ArrowRight.pressed = true
        enemy.lastKey = 'ArrowRight'
        break
      case 'ArrowLeft':
        keys.ArrowLeft.pressed = true
        enemy.lastKey = 'ArrowLeft'
        break
      case 'ArrowUp':
        if (enemy.canJump) {
          enemy.velocity.y = -20
        }
        break
      case 'ArrowDown':
        enemy.attack()

        break
    }
  }

  // Reset game with R key
  if (event.key === 'r' || event.key === 'R') {
    if (gameEnded) {
      resetGame()
    }
  }
})

window.addEventListener('keyup', (event) => {
  switch (event.key) {
    case 'd':
      keys.d.pressed = false
      break
    case 'a':
      keys.a.pressed = false
      break
  }

  // enemy keys
  switch (event.key) {
    case 'ArrowRight':
      keys.ArrowRight.pressed = false
      break
    case 'ArrowLeft':
      keys.ArrowLeft.pressed = false
      break
  }
})
