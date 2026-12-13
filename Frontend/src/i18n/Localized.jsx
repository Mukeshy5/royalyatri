import React, { createContext, useContext } from 'react'
import { cleanLink, getTranslation } from './publication.js'
import { isHiddenTourismRoute } from '../seo/travelPages.js'

const LocalizationContext = createContext({ language: 'en', path: '/', t: (message) => message })
const contentAttributes = ['alt', 'aria-label', 'label', 'placeholder', 'title']

function messageKey(text) {
  return typeof text === 'string' && /\p{L}/u.test(text) && !/^(?:https?:|mailto:|[^\s]+@[^\s]+$)/i.test(text)
    ? text.trim().replace(/\s+/g, ' ') : ''
}

export function LocalizationProvider({ path, language = 'en', captureLanguage, onMessage, children }) {
  const messages = getTranslation(language, path)?.messages
  function t(message) {
    const key = messageKey(message)
    if (!key) return message
    onMessage?.(key)
    if (!messages || !Object.hasOwn(messages, key)) return message
    return message.replace(/\S[\s\S]*\S|\S/, () => messages[key])
  }
  return <LocalizationContext.Provider value={{ language, path, captureLanguage, t }}>{children}</LocalizationContext.Provider>
}

export function useLocalization() {
  return useContext(LocalizationContext)
}

function translateChildren(children, t) {
  if (Array.isArray(children)) return children.map((child) => translateChildren(child, t))
  return typeof children === 'string' ? t(children) : children
}

function localizedElement(tag) {
  function LocalizedElement({ children, ...props }) {
    const { t } = useLocalization()
    if (props.translate !== 'no') {
      for (const name of contentAttributes) {
        if (typeof props[name] === 'string') props[name] = t(props[name])
      }
      children = translateChildren(children, t)
    }
    if (props.href) {
      props.href = cleanLink(props.href)
      if (tag === 'a' && isHiddenTourismRoute(props.href.split(/[?#]/, 1)[0])) {
        return React.createElement('span', { className: props.className }, children)
      }
    }
    return React.createElement(tag, props, children)
  }
  LocalizedElement.displayName = 'Localized(' + tag + ')'
  return LocalizedElement
}

const tags = 'a article aside b blockquote button caption dd details div dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 header img input label legend li main nav ol optgroup option p section select small span strong summary textarea time ul'.split(' ')
export const Local = Object.fromEntries(tags.map((tag) => [tag, localizedElement(tag)]))
