import { useEffect } from 'react'

const revealTargets = [
  '.section-heading', '.section > h2', '.section > .faq-heading', '.story-copy',
  '.home-destination-copy', '.coastal-search-wrap', '.coastal-trust-item', '.coastal-testimonials',
  '.newsletter-copy', '.callout', '.planning-enquiry-note', '.international-coming-soon',
  '.coastal-destination-card', '.coastal-experience-card', '.coastal-offer-card', '.service-highlight-card',
  '.featured-tour-card', '.tour-card', '.destination-card', '.destination-directory-card', '.destination-region-card',
  '.directory-package-card', '.seo-highlight-card', '.world-destinations > a', '.coastal-gallery-grid > figure',
  '.tour-package-days > li', '.seo-travel-info-grid > article', '.planning-detail-grid > article',
  '.tour-package-links a', '.travel-links > a', '.leadership-card',
].join(', ')

export default function useScrollReveal(mainRef, pathname) {
  useEffect(() => {
    const main = mainRef.current
    if (!main || !window.IntersectionObserver || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const seen = new WeakSet()
    const observer = new IntersectionObserver((entries) => {
      let position = 0
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !main.contains(target) || seen.has(target)) continue
        seen.add(target)
        observer.unobserve(target)
        if (target.matches(':focus-within')) continue
        target.style.setProperty('--reveal-delay', Math.min(position * 35, 105) + 'ms')
        target.classList.add('reveal-on-scroll')
        position += 1
      }
    }, { rootMargin: '12px 0px' })

    function track(element) {
      if (seen.has(element)) return
      const { top, bottom } = element.getBoundingClientRect()
      // Content already in view stays visible on load, including after a deep link.
      if (bottom <= 0 || top >= window.innerHeight) observer.observe(element)
      else seen.add(element)
    }

    function resetReveal(element) {
      element.classList.remove('reveal-on-scroll')
      element.style.removeProperty('--reveal-delay')
    }

    function finishReveal(event) {
      if (event.animationName === 'scroll-reveal') resetReveal(event.target)
    }

    function revealFocusedCard(event) {
      const element = event.target.closest('.reveal-on-scroll')
      if (element) resetReveal(element)
    }

    main.querySelectorAll(revealTargets).forEach(track)
    const updates = new MutationObserver((records) => {
      for (const { addedNodes, removedNodes } of records) {
        for (const node of removedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE || main.contains(node)) continue
          if (node.matches(revealTargets)) observer.unobserve(node)
          node.querySelectorAll(revealTargets).forEach((element) => observer.unobserve(element))
        }
        for (const node of addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE || !main.contains(node)) continue
          if (node.matches(revealTargets)) track(node)
          node.querySelectorAll(revealTargets).forEach(track)
        }
      }
    })
    updates.observe(main, { childList: true, subtree: true })
    main.addEventListener('animationend', finishReveal)
    main.addEventListener('animationcancel', finishReveal)
    main.addEventListener('focusin', revealFocusedCard)

    return () => {
      updates.disconnect()
      observer.disconnect()
      main.removeEventListener('animationend', finishReveal)
      main.removeEventListener('animationcancel', finishReveal)
      main.removeEventListener('focusin', revealFocusedCard)
      main.querySelectorAll('.reveal-on-scroll').forEach(resetReveal)
    }
  }, [mainRef, pathname])
}
