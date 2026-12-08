/** One ordering for Host lists and client reconciliation. */
export function compareProcesses(left, right) {
    if (left.pinned !== right.pinned)
        return left.pinned ? -1 : 1;
    if (left.pinned && right.pinned) {
        const byPin = (right.pinnedAt ?? '').localeCompare(left.pinnedAt ?? '');
        if (byPin !== 0)
            return byPin;
    }
    const byTime = right.updatedAt.localeCompare(left.updatedAt);
    return byTime === 0 ? right.id.localeCompare(left.id) : byTime;
}
