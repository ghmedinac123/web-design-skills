// Importar solo en pruebas locales. No envía ni persiste resultados.
export function iniciarMedicion({dir, profile, hz}) {
  if (!['before','after'].includes(dir) || typeof profile !== 'string' || !profile.trim()
      || !Number.isFinite(hz) || hz <= 0) throw Error('Indica dir, profile y hz válidos')
  const threshold = 1500 / hz
  let lcp, frame, last, start, end, invalid = document.hidden, closed = false
  const intervals = []
  const observer = globalThis.PerformanceObserver?.supportedEntryTypes?.includes('largest-contentful-paint')
    ? new PerformanceObserver(list => record(list.getEntries())) : null
  function record(entries) {
    if (entries.length) lcp = entries[entries.length-1].startTime
  }
  observer?.observe({type:'largest-contentful-paint', buffered:true})
  function interrupt() {
    invalid = true
    cancelAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange', interrupt)
  function sample(now) {
    if (invalid || closed) return
    if (last !== undefined) intervals.push(now - last)
    last = now
    frame = requestAnimationFrame(sample)
  }
  function cancel() {
    closed = true
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange', interrupt)
    observer?.disconnect()
  }
  return {
    empezar() {
      if (closed || invalid || start !== undefined) throw Error('Corrida no disponible')
      start = performance.now()
      frame = requestAnimationFrame(sample)
    },
    cancelar: cancel,
    terminar() {
      if (closed) throw Error('Corrida cerrada')
      end = performance.now()
      if (observer) record(observer.takeRecords())
      cancel()
      if (invalid || document.hidden) throw Error('Pestaña oculta durante la corrida')
      const nav = performance.getEntriesByType('navigation')[0]
      const result = {dir, profile, hz, ttfb:nav?.responseStart || undefined,
        load:nav?.loadEventEnd || undefined, fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime, lcp}
      if (start === undefined) return result
      const n = intervals.length
      if (n < 2) throw Error('Recorrido sin suficientes intervalos')
      intervals.sort((a,b) => a-b)
      const p = q => intervals[Math.ceil(n*q)-1]
      return {...result, duration:end-start, intervals:n, threshold,
        slow:intervals.filter(dt => dt > threshold).length, p50:p(.5), p95:p(.95), maxFrame:p(1)}
    },
  }
}
