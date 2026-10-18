import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../store/store'
import * as op from '../../domain/ops'
import { fmtDateTime, grams, inr } from '../../domain/selectors'
import { Button, StatusPill } from '../../ui/primitives'
import { BizName, PageHeader, Panel, RecordLink, Table } from '../components'
import { useMe, useRun } from '../lib/hooks'

export default function Orders() {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const isBuyer = biz.role === 'buyer'
  const orders = useMemo(
    () =>
      Object.values(data.orders)
        .filter((o) => (isBuyer ? o.buyerId === biz.id : o.sellerId === biz.id))
        .sort((a, b) => (a.at < b.at ? 1 : -1)),
    [data.orders, biz.id, isBuyer],
  )
  const total = orders.reduce((a, o) => a + o.grams * o.agreedPerGram, 0)

  return (
    <>
      <PageHeader
        title={isBuyer ? 'My orders' : 'Orders'}
        lede={`Agreed prices are confidential to buyer, seller and admins. ${orders.length} orders worth ${inr(total)} in total.`}
        actions={
          isBuyer && (
            <Link to="/market" className="inline-flex h-10 items-center rounded-md bg-burgundy-800 px-4 text-sm font-medium text-ivory-50 hover:bg-burgundy-700">
              Browse the marketplace
            </Link>
          )
        }
      />
      <Panel pad={false}>
        <Table
          head={['Order', isBuyer ? 'Seller' : 'Buyer', 'Package', 'Quantity', 'Agreed', 'Total', 'Placed', 'Status', '']}
          numeric={[3, 4, 5]}
          empty="No orders yet."
          rows={orders.map((o) => {
            const canAdvance = (o.status === 'confirmed' && !isBuyer) || (o.status === 'dispatched' && isBuyer)
            return {
              key: o.id,
              cells: [
                <span className="font-mono text-[12px]">{o.id}</span>,
                <BizName id={isBuyer ? o.sellerId : o.buyerId} />,
                <RecordLink id={o.packageId} />,
                grams(o.grams),
                `${inr(o.agreedPerGram)}/g`,
                inr(o.grams * o.agreedPerGram),
                fmtDateTime(o.at),
                <StatusPill status={o.status} />,
                canAdvance ? (
                  <Button size="sm" onClick={() => run((d) => op.advanceOrder(d, { orderId: o.id, actorId: biz.id }), isBuyer ? 'Marked as delivered' : 'Marked as dispatched')}>
                    {isBuyer ? 'Mark delivered' : 'Mark dispatched'}
                  </Button>
                ) : (
                  ''
                ),
              ],
            }
          })}
        />
      </Panel>
    </>
  )
}
