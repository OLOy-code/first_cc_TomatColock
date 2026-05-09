const MODES = {
  pomodoro:   { label: '专注',   duration: 25 * 60, color: '#e74c3c' },
  shortBreak: { label: '短休息', duration:  5 * 60, color: '#2ecc71' },
  longBreak:  { label: '长休息', duration: 15 * 60, color: '#3498db' }
}

const CIRCUMFERENCE = 2 * Math.PI * 90 // 565.48

let currentMode = 'pomodoro'
let totalSeconds = MODES.pomodoro.duration
let remainingSeconds = totalSeconds
let timerInterval = null
let isRunning = false
let completedPomodoros = 0

// DOM
const timeDisplay   = document.getElementById('timeDisplay')
const startBtn      = document.getElementById('startBtn')
const resetBtn      = document.getElementById('resetBtn')
const countDisplay  = document.getElementById('countDisplay')
const ringProgress  = document.querySelector('.ring-progress')
const modeTabs      = document.querySelectorAll('.mode-tab')

// 格式化时间
function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// 更新进度环
function updateRing() {
  const progress = remainingSeconds / totalSeconds
  const offset = CIRCUMFERENCE * (1 - progress)
  ringProgress.style.strokeDashoffset = offset
}

// 更新显示
function updateDisplay() {
  timeDisplay.textContent = formatTime(remainingSeconds)
  updateRing()
  document.title = `${formatTime(remainingSeconds)} - ${MODES[currentMode].label}`
}

// 切换模式
function switchMode(mode) {
  if (isRunning) stopTimer()
  currentMode = mode
  totalSeconds = MODES[mode].duration
  remainingSeconds = totalSeconds

  document.body.setAttribute('data-mode', mode)
  modeTabs.forEach(tab => tab.classList.toggle('active', tab.dataset.mode === mode))
  ringProgress.style.stroke = MODES[mode].color

  startBtn.textContent = '开始'
  startBtn.classList.remove('running')
  updateDisplay()
}

// 开始计时
function startTimer() {
  isRunning = true
  startBtn.textContent = '暂停'
  startBtn.classList.add('running')

  timerInterval = setInterval(() => {
    remainingSeconds--
    if (remainingSeconds <= 0) {
      remainingSeconds = 0
      updateDisplay()
      onTimerComplete()
      return
    }
    updateDisplay()
  }, 1000)
}

// 暂停计时
function stopTimer() {
  isRunning = false
  clearInterval(timerInterval)
  timerInterval = null
  startBtn.textContent = '继续'
  startBtn.classList.remove('running')
}

// 重置
function resetTimer() {
  stopTimer()
  remainingSeconds = totalSeconds
  startBtn.textContent = '开始'
  updateDisplay()
}

// 计时完成
function onTimerComplete() {
  stopTimer()

  if (currentMode === 'pomodoro') {
    completedPomodoros++
    countDisplay.textContent = completedPomodoros
    // 每4个番茄后长休息，否则短休息
    const nextMode = completedPomodoros % 4 === 0 ? 'longBreak' : 'shortBreak'
    switchMode(nextMode)
  } else {
    switchMode('pomodoro')
  }

  // 系统通知
  if (Notification.permission === 'granted') {
    new Notification('番茄钟', { body: `${MODES[currentMode].label}时间到！` })
  }

  // 声音提示
  playBeep()
}

// 蜂鸣提示音
function playBeep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 800
    gain.gain.value = 0.3
    osc.start()
    osc.stop(ctx.currentTime + 0.5)
  } catch (_) {}
}

// 事件绑定
startBtn.addEventListener('click', () => {
  isRunning ? stopTimer() : startTimer()
})

resetBtn.addEventListener('click', resetTimer)

modeTabs.forEach(tab => {
  tab.addEventListener('click', () => switchMode(tab.dataset.mode))
})

// 请求通知权限
if (Notification.permission === 'default') {
  Notification.requestPermission()
}

// 初始化
updateDisplay()
