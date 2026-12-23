'use strict'
const Media = (() => {
  const limit = Pack.imageMax
  const text = (value) => new TextEncoder().encode(value)
  const le = (n, size) => Uint8Array.from({ length: size }, (_, i) => (n >>> (8 * i)) & 255)
  const ascii = (data, i, n = 4) => String.fromCharCode(...data.subarray(i, i + n))
  const read = (data, i) => new DataView(data.buffer, data.byteOffset).getUint32(i, true)
  const need = (valid, why) => {
    if (!valid) throw new Error(why)
  }
  const frameError = '动图帧无法读取，请换成 GIF、动态 WebP 或短视频。'
  const ext = {
    png: 'image/png',
    apng: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    webm: 'video/webm',
  }
  const types = [...new Set(Object.values(ext))]
  const accept = [...types, ...Object.keys(ext).map((k) => '.' + k)].join(',')
  const videoError = '这段视频无法解码，试试 H.264 编码的 MP4 或 WebM。'

  function until(el, event, why) {
    return new Promise((resolve, reject) => {
      const id = setTimeout(fail, 15000)
      function clear() {
        clearTimeout(id)
        el.removeEventListener(event, done)
        el.removeEventListener('error', fail)
      }
      function done() {
        clear()
        resolve()
      }
      function fail() {
        clear()
        reject(new Error(why))
      }
      el.addEventListener(event, done)
      el.addEventListener('error', fail)
    })
  }

  // Count animation chunks, not arbitrary signatures inside compressed pixels.
  function animation(data) {
    const webp = ascii(data, 0) === 'RIFF' && ascii(data, 8) === 'WEBP'
    const png = ascii(data, 1, 3) === 'PNG'
    let frames = 0,
      duration = 0
    for (let i = webp ? 12 : 8; (webp || png) && i + 8 <= data.length; ) {
      const n = webp ? read(data, i + 4) : new DataView(data.buffer, data.byteOffset).getUint32(i)
      const type = ascii(data, webp ? i : i + 4)
      if (type === 'ANMF' && webp && i + 24 <= data.length) {
        frames++
        duration += read(data, i + 20) & 0xffffff
      }
      if (png && type === 'acTL' && i + 16 <= data.length)
        frames = new DataView(data.buffer, data.byteOffset).getUint32(i + 8)
      i += webp ? 8 + n + (n & 1) : 12 + n
    }
    return { frames: frames || 1, duration }
  }

  async function open(file) {
    const type = types.includes(file.type) ? file.type : ext[file.name?.split('.').pop().toLowerCase()]
    need(type && file.size > 0, '请选择 PNG、JPG、WebP、GIF、MP4、MOV 或 WebM。')
    const video = type.startsWith('video/')
    need(
      file.size <= (video ? 256 : 48) * 1024 * 1024,
      video ? '请先将视频截短到 256 MB 以内。' : '请选择 48 MB 以内的图片。',
    )
    const blob = file.type === type ? file : file.slice(0, file.size, type)
    const url = URL.createObjectURL(blob)
    const element = document.createElement(video ? 'video' : 'img')
    const close = () => {
      if (video) element.pause()
      element.removeAttribute('src')
      if (video) element.load()
      URL.revokeObjectURL(url)
    }
    try {
      if (video) {
        element.preload = 'auto'
        element.muted = true
        element.playsInline = true
        const ready = until(element, 'loadeddata', videoError)
        element.src = url
        await ready
        need(Number.isFinite(element.duration) && element.duration > 0, videoError)
      } else {
        element.src = url
        await element.decode().catch(() => {
          throw new Error('图片未能打开，请检查文件内容和格式。')
        })
      }
      const width = element.videoWidth || element.naturalWidth
      const height = element.videoHeight || element.naturalHeight
      need(width && height && width * height <= 50e6, '图片或视频的尺寸异常。')
      return { blob, type, video, element, width, height, close }
    } catch (e) {
      close()
      throw e
    }
  }

  async function inspect(blob) {
    need(blob.size > 0 && blob.size <= limit, '单张素材超过了 128 KiB。')
    const data = new Uint8Array(await blob.arrayBuffer())
    const valid =
      (blob.type === 'image/png' &&
        data[0] === 137 &&
        ascii(data, 1, 3) === 'PNG' &&
        ascii(data, 12) === 'IHDR') ||
      (blob.type === 'image/webp' && ascii(data, 0) === 'RIFF' && ascii(data, 8) === 'WEBP')
    need(valid, '图片与声明的格式不一致。')
    const s = await open(blob)
    try {
      need(
        s.width === s.height && s.width >= 128 && s.width <= 1024,
        '头像尺寸应为 128 到 1024 像素的正方形。',
      )
      return { blob, side: s.width, ...animation(data) }
    } finally {
      s.close()
    }
  }

  // Position is measured along the available free space (or along the crop).
  function placement(source, options) {
    const ratio = source.width / source.height
    const cover = options.fit === 'cover'
    const landscape = ratio >= 1
    const w = (landscape === cover ? ratio : 1) * options.zoom
    const h = (landscape === cover ? 1 : 1 / ratio) * options.zoom
    return { w, h, x: (1 - w) * options.x, y: (1 - h) * options.y }
  }
  function paint(frame, side, rect, color) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = side
    const ctx = canvas.getContext('2d', { alpha: false })
    ctx.fillStyle = color
    ctx.fillRect(0, 0, side, side)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(frame, rect.x * side, rect.y * side, rect.w * side, rect.h * side)
    return canvas
  }
  function webp(canvas, quality) {
    return new Promise((ok, fail) =>
      canvas.toBlob(
        (b) => {
          if (b?.type === 'image/webp') ok(b)
          else fail(new Error('这个浏览器无法编码 WebP，请用 Kettu 或 Chrome 打开。'))
        },
        'image/webp',
        quality,
      ),
    )
  }

  // An animated WebP is a RIFF container of independently encoded WebP bitstreams.
  // Every frame fills the canvas, so blending with an earlier frame is unnecessary.
  function chunk(id, parts) {
    const body = new Blob(parts)
    return new Blob([text(id), le(body.size, 4), body, le(0, body.size % 2)])
  }
  async function frameChunk(image, side, ms) {
    const data = new Uint8Array(await image.arrayBuffer())
    for (let i = 12; i + 8 <= data.length; ) {
      const n = read(data, i + 4),
        id = ascii(data, i)
      if (id === 'VP8 ' || id === 'VP8L') {
        return chunk('ANMF', [
          le(0, 6),
          le(side - 1, 3),
          le(side - 1, 3),
          le(ms, 3),
          le(2, 1),
          data.subarray(i, i + 8 + n + (n & 1)),
        ])
      }
      i += 8 + n + (n & 1)
    }
    throw new Error(frameError)
  }
  function timeline(frames, count) {
    if (count >= frames.length) return frames
    const selected = []
    for (let i = 0; i < count; i++) {
      const a = Math.floor((i * frames.length) / count),
        b = Math.floor(((i + 1) * frames.length) / count)
      const group = frames.slice(a, b)
      const ms = group.reduce((n, f) => n + f.ms, 0)
      const sample = group.reduce((best, f) => (f.ms > best.ms ? f : best))
      selected.push({ canvas: sample.canvas, ms })
    }
    return selected
  }
  async function encodeFrames(frames, progress) {
    if (frames.length === 1) {
      for (const q of [0.94, 0.83, 0.7, 0.55, 0.4]) {
        const blob = await webp(frames[0].canvas, q)
        if (blob.size <= limit) return blob
      }
    }
    const n = frames.length
    // Retain the original duration when reducing the sampling rate to fit Kettu.
    const tries = [
      [256, 0.84, 32],
      [224, 0.72, 28],
      [192, 0.67, 24],
      [160, 0.63, 20],
      [144, 0.56, 16],
      [128, 0.52, 14],
      [128, 0.44, 10],
      [128, 0.39, 7],
      [128, 0.32, 4],
      [128, 0.26, 2],
    ]
    for (const [size, q, count] of tries) {
      const side = Math.min(size, frames[0].canvas.width)
      const samples = timeline(frames, Math.min(n, count))
      progress('正在压缩 · ' + side + ' px / ' + samples.length + ' 帧')
      const pieces = [
        text('WEBP'),
        chunk('VP8X', [le(2, 4), le(side - 1, 3), le(side - 1, 3)]),
        chunk('ANIM', [le(0, 6)]),
      ]
      let sizeNow = 44
      for (const { canvas, ms } of samples) {
        const resized =
          canvas.width === side ? canvas : paint(canvas, side, { x: 0, y: 0, w: 1, h: 1 }, '#fff')
        const bitstream = await webp(resized, q)
        if (n === 1 && bitstream.size <= limit) return bitstream
        const piece = await frameChunk(bitstream, side, ms)
        sizeNow += piece.size
        if (sizeNow > limit) break
        pieces.push(piece)
      }
      if (sizeNow <= limit && pieces.length === samples.length + 3) {
        const body = new Blob(pieces)
        return new Blob([text('RIFF'), le(body.size, 4), body], { type: 'image/webp' })
      }
    }
    throw new Error('这段素材无法压到 128 KiB，请截短后重试。')
  }

  async function imageFrames(source, rect, color, progress) {
    const { blob, type, element } = source
    if (type !== 'image/jpeg') {
      const buffer = await blob.arrayBuffer()
      if (type === 'image/gif' || animation(new Uint8Array(buffer)).frames > 1) {
        need(
          typeof ImageDecoder === 'function',
          '此处不支持动图解码。请在 Chrome 中打开本地工具，或导入方形动态 WebP。',
        )
        const decoder = new ImageDecoder({ type, data: buffer, preferAnimation: true })
        try {
          await decoder.tracks.ready
          const count = decoder.tracks.selectedTrack?.frameCount
          need(
            count > 0 && count <= 600 && count * source.width * source.height < 550e6,
            '动图过大，请换短一些的片段。',
          )
          const result = []
          for (let i = 0; i < count; i++) {
            if (i % 12 === 0) progress('读取动图 · ' + (i + 1) + ' / ' + count)
            const { image } = await decoder.decode({ frameIndex: i })
            try {
              const ms = Math.max(10, Math.min(60000, Math.round((image.duration || 100000) / 1000)))
              if (Math.floor((i * 36) / count) === Math.floor(((i - 1) * 36) / count))
                result[result.length - 1].ms += ms
              else result.push({ canvas: paint(image, count === 1 ? 384 : 256, rect, color), ms })
            } finally {
              image.close()
            }
          }
          return result
        } finally {
          decoder.close()
        }
      }
    }
    return [{ canvas: paint(element, 384, rect, color), ms: 100 }]
  }
  async function videoFrames(s, opt, rect, progress) {
    const v = s.element,
      span = Math.min(v.duration - opt.start, opt.duration)
    need(span >= 0.1, '请至少保留 0.1 秒视频。')
    const count = Math.max(2, Math.round(span * 12))
    v.pause()
    const result = []
    for (let i = 0; i < count; i++) {
      const t = opt.start + (i * span) / count
      progress('截取视频 · ' + (i + 1) + ' / ' + count)
      if (v.seeking || Math.abs(v.currentTime - t) > 0.0001) {
        const ready = until(v, 'seeked', videoError)
        v.currentTime = t
        await ready
      }
      const ms = Math.round(((i + 1) * span * 1000) / count) - Math.round((i * span * 1000) / count)
      result.push({ canvas: paint(v, 256, rect, opt.color), ms })
    }
    return result
  }
  async function convert(source, opt, progress) {
    const s = source
    if (
      !s.video &&
      s.height === s.width &&
      s.width >= 128 &&
      s.width <= 1024 &&
      opt.zoom === 1 &&
      s.blob.size <= limit &&
      ['image/png', 'image/webp'].includes(s.type)
    ) {
      return inspect(s.blob)
    }
    const rect = placement(s, opt)
    const frames = s.video
      ? await videoFrames(s, opt, rect, progress)
      : await imageFrames(s, rect, opt.color, progress)
    const output = await inspect(await encodeFrames(frames, progress))
    need(frames.length === 1 || output.frames > 1, frameError)
    return output
  }
  return { accept, open, inspect, convert, placement }
})()
