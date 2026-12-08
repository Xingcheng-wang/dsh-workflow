import { StudioPage } from './StudioPage'
import { bindPluginNavigation, type PluginNavigationLike } from './navigation'

type Disposable = () => void

type SlotContext = {
  slots: {
    inject(name: string, callback: () => Disposable): void
    register(options: Record<string, unknown>, component: unknown): Disposable
  }
  get?: (name: string) => unknown
  inject?: (
    deps: string[],
    callback: (scope: { get(name: string): unknown }) => void,
  ) => void
}

export const name = 'dsh-trade-flow-client'
export const inject = ['slots']

function WorkbenchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M4 5h16M4 12h10M4 19h7" />
    </svg>
  )
}

export function apply(ctx: SlotContext): void {
  if (ctx.inject !== undefined) {
    ctx.inject(['pluginNavigation'], scope => {
      bindPluginNavigation(scope.get('pluginNavigation') as PluginNavigationLike | undefined)
    })
  } else {
    bindPluginNavigation(ctx.get?.('pluginNavigation') as PluginNavigationLike | undefined)
  }

  ctx.slots.inject('main', () =>
    ctx.slots.register(
      { name: 'main', key: 'trade-flow' },
      StudioPage,
    ))

  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: 'trade-flow',
        order: 80,
        label: () => '流程工作台',
      },
      WorkbenchIcon,
    ))
}
