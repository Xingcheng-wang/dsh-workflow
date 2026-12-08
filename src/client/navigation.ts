export interface PluginNavigationLike {
  openList(): void
  openBundle?(packageName: string): void
}

let navigation: PluginNavigationLike | undefined

/** Bind the optional cross-plugin navigation service exposed by the Plugins page. */
export function bindPluginNavigation(next: PluginNavigationLike | undefined): void {
  navigation = next
}

/** Open the Plugins list, or one package when the host supports it. */
export function openPluginsPage(packageName?: string): boolean {
  if (navigation === undefined) return false
  if (packageName !== undefined && navigation.openBundle !== undefined) {
    navigation.openBundle(packageName)
  } else {
    navigation.openList()
  }
  return true
}
