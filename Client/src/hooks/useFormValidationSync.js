import { useEffect, useRef } from 'react'

function getSpokenText(node) {
  const copy = node.cloneNode(true)
  copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove())
  copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
    n.replaceWith(`${n.getAttribute('aria-label')}: `)
  })
  return copy.textContent.replace(/\s+/g, ' ').trim()
}

function linkError(el, shown) {
  const errorId = el.dataset?.error
  if (!errorId) return
  const ids = (el.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((id) => id && id !== errorId)
  if (shown) ids.push(errorId)
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '))
  else el.removeAttribute('aria-describedby')
}

export function useFormValidationSync(formRef) {
  const announcerRef = useRef(null)

  useEffect(() => {
    const form = formRef.current
    if (!form) return

    const announcer = document.createElement('div')
    announcer.setAttribute('aria-live', 'polite')
    announcer.classList.add('visually-hidden')
    document.body.append(announcer)
    announcerRef.current = announcer

    let announceTimer
    let announcedField
    const flagged = new WeakSet()
    const announced = new WeakSet()

    const announceError = (el) => {
      const errorEl = document.getElementById(el.dataset?.error)
      if (!errorEl) return
      const label = el.labels?.[0] ? `${getSpokenText(el.labels[0])}: ` : ''
      clearTimeout(announceTimer)
      announcer.textContent = ''
      announcedField = el
      announceTimer = setTimeout(() => {
        announcer.textContent = label + getSpokenText(errorEl)
      }, 500)
    }

    const syncAria = (el, announce = false) => {
      if (!el?.matches?.('input, select, textarea')) return
      const supportsUserInvalid = CSS.supports('selector(:user-invalid)')
      const invalid = supportsUserInvalid
        ? el.matches(':user-invalid')
        : el.classList.contains('user-invalid-fallback')

      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el)
          announced.add(el)
        }
        el.setAttribute('aria-invalid', 'true')
        linkError(el, true)
        flagged.add(el)
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false')
        linkError(el, false)
        flagged.delete(el)
        announced.delete(el)
        if (announcedField === el) {
          clearTimeout(announceTimer)
          announcer.textContent = ''
        }
      }
    }

    form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el))

    const onBlur = (e) => syncAria(e.target, true)
    const onInput = (e) => {
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target)
    }
    const onChange = (e) => syncAria(e.target, true)
    const onInvalid = (e) => {
      announced.add(e.target)
      syncAria(e.target)
    }
    const onReset = () => {
      setTimeout(() => {
        Array.from(form.elements).forEach((el) => syncAria(el))
      })
    }

    form.addEventListener('blur', onBlur, true)
    form.addEventListener('input', onInput)
    form.addEventListener('change', onChange, true)
    form.addEventListener('invalid', onInvalid, true)
    form.addEventListener('reset', onReset, true)

    return () => {
      clearTimeout(announceTimer)
      form.removeEventListener('blur', onBlur, true)
      form.removeEventListener('input', onInput)
      form.removeEventListener('change', onChange, true)
      form.removeEventListener('invalid', onInvalid, true)
      form.removeEventListener('reset', onReset, true)
      announcer.remove()
    }
  }, [formRef])
}
