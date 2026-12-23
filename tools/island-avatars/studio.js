'use strict'
const $ = (id) => document.getElementById(id)
const { residents, states, keys } = Pack
const tips = {
  idle: ['轻轻呼吸', '通用素材也会用在没有单独设置的状态。'],
  working: ['专注点头', '工作时重复轻摆，适合搭配一段连续动作。'],
  needs: ['弹起提醒', '等待你处理时会轻跳，留意上缘是否有足够空间。'],
  paused: ['安静休息', '整体变灰，动作放慢。原图自带的循环仍会播放。'],
  done: ['完成庆祝', '完成时跳一下。实际工作结束约 1.8 秒后回到待命。'],
}
const mark = { working: '•••', needs: '!', paused: 'z', done: '✓' }
const icon = (id) => '<svg class="i" aria-hidden="true"><use href="#' + id + '"/></svg>'
let resident = residents[0],
  state = 'idle',
  slots = {},
  undo = null
let timer = 0,
  editing = null,
  busy = false,
  viewing = null,
  loading = false
const current = () => slots[resident.id] || {}
const setPressed = (node, on) => node.setAttribute('aria-pressed', String(on))
const urlOf = (asset) => asset.url || (asset.url = URL.createObjectURL(asset.blob))
const stats = (asset) =>
  asset.side +
  ' px · ' +
  (asset.frames > 1 ? asset.frames + ' 帧 · ' : '') +
  (asset.blob.size / 1024).toFixed(1) +
  ' KiB'
function notify(message = '', bad = false, allowUndo = false) {
  $('notice').classList.toggle('bad', bad)
  $('notice').textContent = message
  if (undo && allowUndo) {
    const button = document.createElement('button')
    button.textContent = '撤销'
    button.onclick = () => {
      stopCycle()
      const prev = undo
      undo = null
      disposeExcept(prev.slots)
      slots = prev.slots
      resident = prev.resident
      state = prev.state
      render()
      notify('已恢复上一步。')
    }
    $('notice').append(button)
  }
}
const assetsOf = (group) => Object.values(group).flatMap((s) => Object.values(s))
function disposeExcept(next) {
  const keep = new Set(assetsOf(next))
  for (const a of assetsOf(slots)) {
    if (a.url && !keep.has(a)) {
      URL.revokeObjectURL(a.url)
      delete a.url
    }
  }
}
// The old slot map stays intact until a complete import has succeeded.
function commit(next, message, who = resident, key = state) {
  const old = { slots, resident, state }
  for (const a of assetsOf(undo?.slots || {})) {
    if (a.url && !assetsOf(slots).includes(a)) {
      URL.revokeObjectURL(a.url)
      delete a.url
    }
  }
  undo = old
  slots = next
  resident = who
  state = key
  render()
  notify(message, false, true)
}

for (const r of residents) {
  const b = document.createElement('button')
  b.className = 'slot'
  b.id = 'slot-' + r.id
  b.style.setProperty('--tile', r.color)
  b.innerHTML =
    '<span class="tile" aria-hidden="true"></span><span class="meta">' +
    r.name +
    '<small></small></span>'
  b.onclick = () => {
    stopCycle()
    resident = r
    state = 'idle'
    render()
  }
  $('roster').append(b)
}
for (const key of keys) {
  const b = document.createElement('button')
  b.className = 'state'
  b.id = 'state-' + key
  b.innerHTML = icon(key) + states[key]
  b.onclick = () => {
    stopCycle()
    state = key
    renderFrame()
  }
  $('states').append(b)
}
function avatar(side, asset) {
  const root = document.createElement('span')
  root.className = side >= 32 ? 'avatar live' : 'avatar'
  root.style.setProperty('--side', side + 'px')
  root.dataset.state = state
  const face = document.createElement('span')
  face.className = 'face'
  if (asset) {
    const img = new Image()
    img.alt = ''
    img.src = urlOf(asset)
    img.draggable = false
    face.append(img)
  } else face.append($('sample').content.cloneNode(true))
  root.append(face)
  if (state !== 'idle' && side >= 28) {
    const badge = document.createElement('span')
    badge.className = 'badge'
    badge.textContent = mark[state]
    root.append(badge)
  }
  return root
}
function renderFrame() {
  const slot = current(),
    asset = slot[state] || slot.idle
  for (const key of keys) {
    const b = $('state-' + key)
    setPressed(b, key === state)
    b.classList.toggle('set', key !== 'idle' && !!slot[key])
    b.title = slot[key] ? '已设置 · ' + stats(slot[key]) : '随通用素材播放'
  }
  $('hero').replaceChildren(avatar(176, asset))
  $('scales').replaceChildren(
    ...[24, 32, 56].map((side) => {
      const wrap = document.createElement('div')
      wrap.className = 'measure'
      wrap.append(avatar(side, asset), side + ' px')
      return wrap
    }),
  )
  $('sampleLabel').textContent = (asset ? '头像预览' : '动作示意') + ' · ' + states[state]
  $('message').textContent = asset ? stats(asset) : '点此或拖入' + resident.name + '的素材'
  const single = !!slot.idle && state !== 'idle'
  $('drop').setAttribute(
    'aria-label',
    '导入' + resident.name + '的' + (single ? states[state] : '通用') + '素材',
  )
  $('effect').textContent = tips[state][0]
  $('explain').textContent =
    tips[state][1] + (single ? (slot[state] ? ' 当前用专属素材。' : ' 当前用通用素材。') : '')
  $('extra').hidden = !single
  $('specific').textContent = (slot[state] ? '更换' : '单独设置') + '「' + states[state] + '」素材'
  $('reset').hidden = !slot[state]
}
function render() {
  document.documentElement.style.setProperty('--accent', resident.color)
  document.documentElement.style.setProperty(
    '--stage',
    'color-mix(in srgb,' + resident.color + ' 60%,white)',
  )
  for (const r of residents) {
    const b = $('slot-' + r.id),
      item = slots[r.id]?.idle
    setPressed(b, r.id === resident.id)
    b.classList.toggle('ready', !!item)
    const tile = b.querySelector('.tile')
    if (item) {
      const img = new Image()
      img.src = urlOf(item)
      img.alt = ''
      tile.replaceChildren(img)
    } else tile.textContent = r.name.at(-1)
    b.querySelector('small').textContent = item ? '已导入' : '待导入'
  }
  const count = Object.values(slots).filter((s) => s.idle).length
  $('counter').textContent = '已导入 ' + count + ' / ' + residents.length
  $('export').disabled = !count || loading
  $('name').textContent = resident.name
  $('species').textContent = resident.species
  const base = current().idle
  $('uploadLabel').textContent = base ? '更换通用素材' : '导入' + resident.name + '的素材'
  $('baseInfo').textContent = base
    ? '通用素材 · ' + stats(base) + '。点下方状态可单独替换。'
    : '图片、GIF、动态 WebP 或短视频。小岛仅作示意，不会导出。'
  $('clear').hidden = !base
  renderFrame()
}
function stopCycle() {
  clearTimeout(timer)
  timer = 0
  $('cycle').innerHTML = icon('play') + '轮播动作'
  setPressed($('cycle'), false)
}
function advance() {
  state = keys[(keys.indexOf(state) + 1) % keys.length]
  renderFrame()
  timer = setTimeout(advance, state === 'done' ? 1800 : 2700)
}
$('cycle').onclick = () => {
  if (timer) return stopCycle()
  $('cycle').innerHTML = icon('stop') + '停止轮播'
  setPressed($('cycle'), true)
  advance()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopCycle()
})
$('clear').onclick = () => {
  stopCycle()
  const next = { ...slots }
  delete next[resident.id]
  commit(next, '已移除' + resident.name + '的素材。', resident, 'idle')
}
$('reset').onclick = () => {
  stopCycle()
  const slot = { ...current() }
  delete slot[state]
  commit({ ...slots, [resident.id]: slot }, '此状态已改用通用素材。')
}

function settings() {
  const opts = {
    fit: $('cover').getAttribute('aria-pressed') === 'true' ? 'cover' : 'contain',
    color: editing.resident.color,
  }
  for (const name of ['zoom', 'x', 'y', 'start', 'duration']) opts[name] = $(name).valueAsNumber
  return opts
}
function position() {
  const src = editing.source
  const rect = Media.placement(src, settings())
  Object.assign(src.element.style, {
    left: 100 * rect.x + '%',
    top: 100 * rect.y + '%',
    width: 100 * rect.w + '%',
    height: 100 * rect.h + '%',
  })
  $('x').disabled = Math.abs(1 - rect.w) < 0.00001
  $('y').disabled = Math.abs(1 - rect.h) < 0.00001
}
function fit(mode) {
  for (const key of ['contain', 'cover']) setPressed($(key), mode === key)
  $('x').value = $('y').value = '.5'
  $('zoom').value = '1'
  position()
}
for (const id of ['contain', 'cover']) $(id).onclick = () => fit(id)
for (const id of ['zoom', 'x', 'y']) $(id).oninput = position
let drag = null
$('viewport').onpointerdown = (e) => {
  if (busy || !editing) return
  const opts = settings()
  drag = { opts, rect: Media.placement(editing.source, opts), x: e.clientX, y: e.clientY }
  e.currentTarget.setPointerCapture(e.pointerId)
}
$('viewport').onpointermove = (e) => {
  if (!drag || busy || !editing) return
  const size = e.currentTarget.clientWidth
  const { w, h } = drag.rect
  if (w !== 1) $('x').value = drag.opts.x + (e.clientX - drag.x) / (size * (1 - w))
  if (h !== 1) $('y').value = drag.opts.y + (e.clientY - drag.y) / (size * (1 - h))
  position()
}
$('viewport').onlostpointercapture = () => {
  drag = null
}
function stopClip() {
  if (editing?.source.video) editing.source.element.pause()
  cancelAnimationFrame(viewing)
  viewing = null
  $('playClip').textContent = '预览片段'
}
function trim() {
  stopClip()
  const v = editing.source.element
  $('duration').max = Math.min(3, v.duration - $('start').valueAsNumber)
  const opt = settings()
  v.currentTime = opt.start
  $('from').textContent = opt.start.toFixed(2) + ' 秒'
  $('span').textContent = opt.duration.toFixed(2) + ' 秒'
}
$('start').oninput = trim
$('duration').oninput = trim
$('playClip').onclick = async () => {
  if (viewing) return stopClip()
  const v = editing.source.element,
    opt = settings()
  v.currentTime = opt.start
  try {
    await v.play()
  } catch {
    return
  }
  if (editing?.source.element !== v || busy) {
    v.pause()
    return
  }
  $('playClip').textContent = '结束预览'
  function step() {
    if (v.ended || v.currentTime >= opt.start + opt.duration) return stopClip()
    viewing = requestAnimationFrame(step)
  }
  step()
}
function setBusy(on) {
  busy = on
  for (const node of $('crop').querySelectorAll('input,button')) node.disabled = on
  if (!on && editing) position()
}
function startLoading(on) {
  loading = on
  document.querySelector('main').inert = on
}
function errorText(e) {
  return e instanceof Error ? e.message : String(e)
}
async function editFile(file, target) {
  if (!file || loading || editing) return
  stopCycle()
  startLoading(true)
  let source
  try {
    source = await Media.open(file)
    editing = { source, resident, key: target }
    $('editTitle').textContent =
      resident.name + ' · ' + (target === 'idle' ? '通用素材' : states[target])
    $('viewport').replaceChildren(source.element)
    $('videoControls').hidden = !source.video
    $('progress').textContent = source.video
      ? '可截取最长 3 秒的视频，导出不含声音。'
      : '可拖动调整取景，导出时自动适配大小。'
    if (source.video) {
      const duration = source.element.duration
      if (duration < 0.1) throw new Error('这段视频过短，请选择至少 0.1 秒的片段。')
      $('start').max = Math.max(0, duration - 0.1)
      $('start').value = 0
      $('duration').max = Math.min(duration, 3)
      $('duration').value = Math.min(duration, 2)
      trim()
    }
    fit('contain')
    $('edit').showModal()
  } catch (e) {
    if (source) source.close()
    editing = null
    notify(errorText(e), true)
  } finally {
    startLoading(false)
  }
}
$('edit').oncancel = (e) => {
  if (busy) e.preventDefault()
}
$('cancel').onclick = () => $('edit').close()
$('edit').onclose = () => {
  stopClip()
  drag = null
  editing?.source.close()
  editing = null
  $('viewport').replaceChildren()
}
$('crop').onsubmit = async (e) => {
  e.preventDefault()
  if (busy || !editing) return
  const { resident: who, key, source } = editing
  const opts = settings()
  stopClip()
  setBusy(true)
  try {
    const asset = await Media.convert(source, opts, (s) => ($('progress').textContent = s))
    const slot = { ...slots[who.id], [key]: asset }
    commit(
      { ...slots, [who.id]: slot },
      who.name + ' · ' + (key === 'idle' ? '通用素材' : states[key]) + '已就绪。',
      who,
      key,
    )
    $('edit').close()
  } catch (err) {
    $('progress').textContent = errorText(err)
  } finally {
    setBusy(false)
  }
}
let pendingTarget = 'idle'
$('file').onchange = () => editFile($('file').files[0], pendingTarget)
function pick(key) {
  stopCycle()
  pendingTarget = key
  $('file').value = ''
  $('file').click()
}
const targetState = () => (current().idle ? state : 'idle')
$('file').accept = Media.accept
$('upload').onclick = () => pick('idle')
$('override').onclick = $('drop').onclick = () => pick(targetState())
window.addEventListener('dragover', (e) => e.preventDefault())
window.addEventListener('drop', (e) => e.preventDefault())
$('drop').ondragover = (e) => {
  e.preventDefault()
  $('drop').classList.add('over')
}
$('drop').ondragleave = () => $('drop').classList.remove('over')
$('drop').ondrop = (e) => {
  e.preventDefault()
  $('drop').classList.remove('over')
  if (e.dataTransfer.files.length !== 1) return notify('每次请只放一份素材。', true)
  editFile(e.dataTransfer.files[0], targetState())
}
$('reopen').onclick = () => {
  stopCycle()
  $('archive').value = ''
  $('archive').click()
}
$('archive').onchange = async () => {
  const file = $('archive').files[0]
  if (!file || loading) return
  startLoading(true)
  try {
    const fresh = await Pack.restore(file, Media.inspect)
    commit(
      fresh,
      '已恢复 ZIP 中的岛民和状态。',
      residents.find((r) => fresh[r.id]),
      'idle',
    )
  } catch (err) {
    notify(errorText(err), true)
  } finally {
    startLoading(false)
    render()
  }
}
$('export').onclick = async () => {
  if (loading) return
  stopCycle()
  startLoading(true)
  try {
    const result = await Pack.build(slots)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(result.blob)
    a.download = result.name
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    notify('已生成 ' + Object.keys(slots).length + ' 只岛民的 ZIP。解压后安装含 avatars.json 的文件夹。')
    $('guide').open = true
  } catch (err) {
    notify(errorText(err), true)
  } finally {
    startLoading(false)
  }
}
stopCycle()
render()
