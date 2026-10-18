import type { Role } from '../domain/types'
import {
  ArrowLeftRight,
  BadgeCheck,
  Boxes,
  ClipboardList,
  FlaskConical,
  Gauge,
  FileClock,
  Link2,
  MessageSquareQuote,
  ReceiptText,
  ScrollText,
  ShieldAlert,
  Sprout,
  Store,
  Tags,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const home: NavItem = { to: 'home', label: 'Overview', icon: Gauge }
const inventory: NavItem = { to: 'inventory', label: 'Inventory', icon: Boxes }
const transfers: NavItem = { to: 'transfers', label: 'Transfers', icon: ArrowLeftRight }
const ledger: NavItem = { to: 'ledger', label: 'Ledger', icon: Link2 }

export const navFor: Record<Role, NavItem[]> = {
  farmer: [
    home,
    { to: 'register', label: 'Register batch', icon: Sprout },
    { to: 'batches', label: 'My batches', icon: ClipboardList },
    transfers,
    inventory,
    ledger,
  ],
  collector: [home, transfers, inventory, ledger],
  processor: [
    home,
    transfers,
    { to: 'processing', label: 'Grade & package', icon: FlaskConical },
    inventory,
    ledger,
  ],
  wholesaler: [
    home,
    transfers,
    inventory,
    { to: 'listings', label: 'Listings', icon: Tags },
    { to: 'enquiries', label: 'Enquiries', icon: MessageSquareQuote },
    { to: 'orders', label: 'Orders', icon: ReceiptText },
    ledger,
  ],
  retailer: [
    home,
    transfers,
    inventory,
    { to: 'listings', label: 'Listings', icon: Tags },
    { to: 'enquiries', label: 'Enquiries', icon: MessageSquareQuote },
    { to: 'orders', label: 'Orders', icon: ReceiptText },
    ledger,
  ],
  buyer: [
    home,
    { to: 'shop', label: 'Marketplace', icon: Store },
    { to: 'enquiries', label: 'My enquiries', icon: MessageSquareQuote },
    { to: 'orders', label: 'My orders', icon: ReceiptText },
    ledger,
  ],
  admin: [
    home,
    { to: 'review', label: 'Batch review', icon: BadgeCheck },
    { to: 'accounts', label: 'Accounts', icon: Users },
    { to: 'batches', label: 'All batches', icon: ClipboardList },
    { to: 'discrepancies', label: 'Discrepancies', icon: ShieldAlert },
    { to: 'moderation', label: 'Listings', icon: Store },
    { to: 'prices', label: 'Price records', icon: ScrollText },
    { to: 'audit', label: 'Audit log', icon: FileClock },
    ledger,
  ],
}

