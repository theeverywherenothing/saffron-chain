import { useMemo } from 'react'
import type { DemoData } from '../../domain/ops'
import { bizName } from '../../domain/ops'
import { lineageTree, grams, type TreeNode } from '../../domain/selectors'

const NW = 176
const NH = 70
const GAP_X = 22
const GAP_Y = 64

interface Placed {
  node: TreeNode
  x: number
  y: number
  depth: number
}

function layout(root: TreeNode) {
  const placed: Placed[] = []
  const links: { from: Placed; to: Placed }[] = []
  let leaf = 0
  const walk = (n: TreeNode, depth: number): Placed => {
    let x: number
    const kids = n.children.map((c) => walk(c, depth + 1))
    if (kids.length) x = (kids[0].x + kids[kids.length - 1].x) / 2
    else x = leaf++ * (NW + GAP_X)
    const p = { node: n, x, y: depth * (NH + GAP_Y), depth }
    placed.push(p)
    kids.forEach((k) => links.push({ from: p, to: k }))
    return p
  }
  walk(root, 0)
  const width = Math.max(1, leaf) * (NW + GAP_X) - GAP_X
  const height = Math.max(...placed.map((p) => p.y)) + NH
  return { placed, links, width, height }
}

/** Batch → package → package tree, laid out leaf-first so siblings never overlap. */
export function LineageTree({
  data,
  rootId,
  selected,
  onSelect,
}: {
  data: DemoData
  rootId: string
  selected?: string
  onSelect?: (id: string) => void
}) {
  const tree = useMemo(() => lineageTree(data, rootId), [data, rootId])
  const l = useMemo(() => (tree ? layout(tree) : undefined), [tree])
  if (!l) return null
  const pad = 4
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${l.width + pad * 2} ${l.height + pad * 2}`}
      className="w-full"
      style={{ maxWidth: l.width + 40 }}
      role="img"
      aria-label={`Lineage tree for ${rootId}`}
    >
      {l.links.map(({ from, to }) => {
        const x1 = from.x + NW / 2
        const y1 = from.y + NH
        const x2 = to.x + NW / 2
        const y2 = to.y
        const my = (y1 + y2) / 2
        return (
          <path
            key={to.node.unit.id}
            className="lineage-link"
            d={`M${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`}
            fill="none"
            stroke="#b5161e"
            strokeWidth="1.8"
          />
        )
      })}
      {l.placed.map((p) => {
        const u = p.node.unit
        const isSel = selected === u.id
        const clickable = u.kind === 'package' && !!onSelect
        const spent = u.grams === 0
        return (
          <g
            key={u.id}
            className="lineage-node"
            transform={`translate(${p.x} ${p.y})`}
            onClick={clickable ? () => onSelect!(u.id) : undefined}
            onKeyDown={clickable ? (e) => (e.key === 'Enter' || e.key === ' ') && onSelect!(u.id) : undefined}
            tabIndex={clickable ? 0 : undefined}
            role={clickable ? 'button' : undefined}
            aria-pressed={clickable ? isSel : undefined}
            style={{ cursor: clickable ? 'pointer' : 'default' }}
          >
            <rect
              width={NW}
              height={NH}
              rx="6"
              fill={u.kind === 'batch' ? '#5a1220' : isSel ? '#fcefd6' : '#fbf7ef'}
              stroke={isSel ? '#e9a23b' : u.kind === 'batch' ? '#5a1220' : '#ddcdb0'}
              strokeWidth={isSel ? 2.5 : 1}
            />
            <text x="12" y="21" className={`font-mono text-[11.5px] ${u.kind === 'batch' ? 'fill-saffron-200' : 'fill-burgundy-900'}`}>
              {u.id}
            </text>
            <text x="12" y="41" className={`text-[13px] font-semibold ${u.kind === 'batch' ? 'fill-ivory-50' : 'fill-graphite-900'}`}>
              {spent
                ? `${grams(u.kind === 'batch' ? u.initialGrams : u.netGrams)} → split`
                : u.kind === 'package' && u.grams !== u.netGrams
                  ? `${grams(u.grams)} of ${grams(u.netGrams)}`
                  : grams(u.grams)}
            </text>
            <text x="12" y="59" className={`text-[11px] ${u.kind === 'batch' ? 'fill-burgundy-200' : 'fill-graphite-600'}`}>
              {bizName(data, u.custodianId).slice(0, 26)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
