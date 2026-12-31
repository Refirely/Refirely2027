import React from 'react'
import records from '../data/planningLinks.json'

const byPath: Record<string, Record<string,string>> = records

export function RelatedPlanning({path}: {path:string}) {
  const key = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  if (!Object.prototype.hasOwnProperty.call(byPath,key)) return null
  return (
    <nav aria-label="Related planning tools" className="mx-auto max-w-7xl px-5 py-5 text-sm text-slate-700">
      <h2 className="font-bold mb-2 text-slate-900">Related planning tools</h2>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {Object.entries(byPath[key]).map(([href,label]) =>
          <a key={href} className="py-1 text-indigo-700 hover:underline" href={href}>{label}</a>)}
      </div>
    </nav>
  )
}

// Replacement for observable public planning behavior. The canonical article
// stays in the Hosting document so that search and the browser share one copy.
const source = typeof document === 'undefined' ? null :
  document.querySelector<HTMLElement>('#root > main.rf-study[data-guide-route]')
const route = source?.dataset.guideRoute
export const articlePath = route && route === window.location.pathname.replace(/\/+$/, '') ? route : ''

export function GuideArticle() {
  const container = React.useRef<HTMLElement>(null)
  React.useLayoutEffect(() => {
    const node = container.current
    if (!node || !source || !articlePath) return
    // Preserve the original nodes, styles, accessible labels and input state.
    const children = Array.from(source.childNodes)
    node.replaceChildren(...children)
    return () => { source.replaceChildren(...children) }
  }, [])
  return <main ref={container} className="rf-study" data-guide-route={articlePath}
    onInput={({target,currentTarget}) => {
      if (!(target instanceof HTMLInputElement) || target.type !== 'number') return
      const scope = target.closest('details') ?? currentTarget
      const output = scope.querySelector('output')
      if (!output) return
      const amounts = Array.from(scope.querySelectorAll<HTMLInputElement>('input[type="number"]'),
        field => field.valueAsNumber)
      const [income, rent, health, other] = amounts
      output.textContent = amounts.length === 4 && amounts.every(n => Number.isFinite(n) && n >= 0)
        ? 'Monthly balance ' + (income - rent - health - other).toFixed(2)
        : 'Enter four non-negative amounts.'
    }} />
}
