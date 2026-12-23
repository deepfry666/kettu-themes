// A script instead of an ES module so the tool can open directly from disk.
'use strict'
const Pack = (() => {
  const residents = [
    ['marshal', '小润', '松鼠', '#b4dece'],
    ['ruby', '月兔', '兔子', '#bbd7f6'],
    ['flurry', '雪美', '仓鼠', '#dccaf3'],
    ['dom', '茶茶丸', '绵羊', '#ffdc96'],
    ['poppy', '软糖', '松鼠', '#ffc6ab'],
    ['chabwick', '信雄', '企鹅', '#a3dce9'],
  ].map(([id, name, species, color]) => ({ id, name, species, color }))
  const states = {
    idle: '待命',
    working: '工作',
    needs: '等你处理',
    paused: '暂停',
    done: '完成',
  }
  const keys = Object.keys(states)
  const imageMax = 128 * 1024
  const max = 5 * 1024 * 1024
  const encode = (text) => new TextEncoder().encode(text)
  const decode = (bytes) => new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  const check = (valid, why) => {
    if (!valid) throw new Error(why)
  }
  const table = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
    return n >>> 0
  })
  function crc32(bytes) {
    let crc = -1
    for (const value of bytes) crc = table[(crc ^ value) & 255] ^ (crc >>> 8)
    return (crc ^ -1) >>> 0
  }

  // Media is already compressed. ZIP method 0 makes this work offline without dependencies.
  function zip(files) {
    const records = [],
      directory = []
    let offset = 0,
      dirLength = 0
    for (const [path, data] of files) {
      const name = encode(path)
      const local = new DataView(new ArrayBuffer(30))
      local.setUint32(0, 0x04034b50, true)
      local.setUint16(4, 20, true)
      local.setUint16(6, 0x800, true)
      local.setUint16(12, 33, true) // minimum DOS date
      local.setUint32(14, crc32(data), true)
      local.setUint32(18, data.length, true)
      local.setUint32(22, data.length, true)
      local.setUint16(26, name.length, true)
      records.push(local, name, data)
      const entry = new DataView(new ArrayBuffer(46))
      entry.setUint32(0, 0x02014b50, true)
      entry.setUint16(4, 20, true)
      new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(local.buffer, 4))
      entry.setUint32(42, offset, true)
      directory.push(entry, name)
      dirLength += 46 + name.length
      offset += 30 + name.length + data.length
    }
    const end = new DataView(new ArrayBuffer(22))
    end.setUint32(0, 0x06054b50, true)
    end.setUint16(8, files.size, true)
    end.setUint16(10, files.size, true)
    end.setUint32(12, dirLength, true)
    end.setUint32(16, offset, true)
    return new Blob([...records, ...directory, end], { type: 'application/zip' })
  }

  // Read only our stored records into memory. No filesystem extraction or scripts.
  async function unzip(file) {
    const error = '请打开由本工具导出的完整 ZIP，原来的编辑内容已保留。'
    check(file.size >= 22 && file.size < max + 65536, error)
    const data = new Uint8Array(await file.arrayBuffer())
    const view = new DataView(data.buffer)
    const u16 = (i) => view.getUint16(i, true),
      u32 = (i) => view.getUint32(i, true)
    const end = data.length - 22
    check(u32(end) === 0x06054b50 && u16(end + 10) <= 31, error)
    const entries = new Map()
    let at = 0,
      index = u32(end + 16)
    check(index + u32(end + 12) === end, error)
    for (let n = 0; n < u16(end + 10); n++) {
      check(index + 46 <= end && at + 30 <= index, error)
      check(u32(index) === 0x02014b50 && u32(index + 42) === at && u32(at) === 0x04034b50, error)
      const len = u16(at + 26),
        size = u32(at + 18),
        from = at + 30 + len
      check(len < 128 && from + size <= u32(end + 16) && size <= imageMax, error)
      check(!u16(at + 8) && !u16(at + 28) && u32(at + 22) === size && u16(index + 28) === len, error)
      const path = decode(data.subarray(at + 30, from))
      const bytes = data.subarray(from, from + size)
      check(path === decode(data.subarray(index + 46, index + 46 + len)), error)
      check(
        !entries.has(path) && crc32(bytes) === u32(at + 14) && u32(at + 14) === u32(index + 16),
        error,
      )
      entries.set(path, bytes)
      at = from + size
      index += 46 + len
    }
    check(at === u32(end + 16) && index === end, error)
    return entries
  }

  // Omit unfilled slots. Missing expressions share the user's default file, and
  // Kettu applies its own state-dependent motion to that image at display time.
  async function build(slots) {
    const chosen = residents.filter((r) => slots[r.id]?.idle)
    check(chosen.length, '请先导入一份通用素材。')
    const mask = residents.map((r) => (slots[r.id]?.idle ? '1' : '0')).join('')
    const id = 'island-friends-' + mask
    const files = new Map()
    const manifest = {
      format: 1,
      id,
      version: '1.0.0',
      name: '岛民伙伴 · ' + chosen.map((r) => r.name).join('、'),
      description: '本机自用的五状态 Bot 头像。',
      avatars: [],
    }
    for (const { id: key, name } of chosen) {
      const slot = slots[key]
      const entry = { id: key, name, mode: 'fullBleed', states: {} }
      for (const state of keys) {
        const asset = slot[state]
        if (!asset) {
          entry.states[state] = entry.states.idle
          continue
        }
        check(asset.blob.size && asset.blob.size <= imageMax, name + '的素材大小不符合要求。')
        check(asset.blob.type === 'image/webp' || asset.blob.type === 'image/png', '图片格式有误。')
        const rel = 'assets/' + key + '-' + state + (asset.blob.type === 'image/png' ? '.png' : '.webp')
        files.set(id + '/' + rel, new Uint8Array(await asset.blob.arrayBuffer()))
        entry.states[state] = rel
      }
      manifest.avatars.push(entry)
    }
    files.set(id + '/avatars.json', encode(JSON.stringify(manifest, null, 2) + '\n'))
    const total = [...files.values()].reduce((sum, bytes) => sum + bytes.length, 0)
    check(total <= max && files.size <= 150, '头像包超过 Kettu 上限。')
    return { name: id + '.zip', blob: zip(files) }
  }

  async function restore(file, inspect) {
    const files = await unzip(file)
    const main = [...files.keys()].find((k) => /^island-friends-[01]{6}\/avatars\.json$/.test(k))
    const help = '这个头像包不能在这里重开。请选择本工具导出的 ZIP。'
    check(main, help)
    const m = JSON.parse(decode(files.get(main)))
    check(m.format === 1 && m.id + '/avatars.json' === main && Array.isArray(m.avatars), help)
    check(m.avatars.length && m.avatars.length <= residents.length, help)
    const slots = Object.create(null)
    let count = 1
    for (const { id, states: map } of m.avatars) {
      check(residents.some((r) => r.id === id) && !slots[id] && map?.idle, help)
      const slot = (slots[id] = {})
      for (const key of keys) {
        if (key !== 'idle' && map[key] === map.idle) continue
        const path = map[key]
        const ext = path?.endsWith('.webp') ? 'webp' : 'png'
        check(path === 'assets/' + id + '-' + key + '.' + ext, help)
        const bytes = files.get(m.id + '/' + path)
        check(bytes?.length > 0, help)
        slot[key] = await inspect(new Blob([bytes], { type: 'image/' + ext }))
        count++
      }
    }
    check(count === files.size, help)
    return slots
  }
  return { residents, states, keys, imageMax, build, restore }
})()
