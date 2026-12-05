const photo = document.querySelector('#porsche-photo')
const changeAngle = document.querySelector('#change-angle')
const angleStatus = document.querySelector('#angle-status')
const angleButtons = document.querySelectorAll('[data-angle]')
const galleryButtons = document.querySelectorAll('[data-gallery-option]')
const angles = {
  front: { file: './assets/porsche-front.webp', name: 'спереди', opposite: 'rear' },
  rear: { file: './assets/porsche-rear.webp', name: 'сзади', opposite: 'front' },
}
let currentAngle = 'front'
const rearPhoto = new Image()
rearPhoto.src = angles.rear.file

function showAngle(angle) {
  if (currentAngle === angle) return

  const view = angles[angle]
  photo.src = view.file
  photo.alt = `Графитовый Porsche 911 ${view.name}`
  changeAngle.setAttribute('aria-label', `Показать Porsche 911 ${angles[view.opposite].name}`)
  angleStatus.textContent = `Вид ${view.name}`
  angleButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.angle === angle))
  })
  currentAngle = angle
}

changeAngle.addEventListener('click', () => showAngle(angles[currentAngle].opposite))
angleButtons.forEach(button => {
  button.addEventListener('click', () => showAngle(button.dataset.angle))
})

galleryButtons.forEach(button => {
  button.addEventListener('click', () => {
    document.documentElement.dataset.gallery = button.dataset.galleryOption
    galleryButtons.forEach(option => {
      option.setAttribute('aria-pressed', String(button === option))
    })
  })
})

document.querySelectorAll('[data-open-work]').forEach(button => {
  button.addEventListener('click', () => {
    document.getElementById(button.dataset.openWork).showModal()
  })
})
