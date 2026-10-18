import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { usePersona } from '../store/store'
import PersonaSelect from './PersonaSelect'
import Shell from './Shell'
import Home from './pages/Home'
import Record from './pages/Record'
import LedgerPage from './pages/LedgerPage'
import Inventory from './pages/Inventory'
import Transfers from './pages/Transfers'
import RegisterBatch from './pages/RegisterBatch'
import Batches from './pages/Batches'
import Processing from './pages/Processing'
import Listings from './pages/Listings'
import Enquiries from './pages/Enquiries'
import Orders from './pages/Orders'
import { Accounts, Audit, Discrepancies, Moderation, Prices, Review } from './pages/Admin'

function RequirePersona({ children }: { children: ReactNode }) {
  const persona = usePersona()
  if (!persona) return <Navigate to="/app" replace />
  return <>{children}</>
}

export function WorkspaceRoutes() {
  return (
    <Routes>
      <Route index element={<PersonaSelect />} />
      <Route
        element={
          <RequirePersona>
            <Shell />
          </RequirePersona>
        }
      >
        <Route path="home" element={<Home />} />
        <Route path="record/:id" element={<Record />} />
        <Route path="ledger" element={<LedgerPage />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="transfers" element={<Transfers />} />
        <Route path="register" element={<RegisterBatch />} />
        <Route path="batches" element={<Batches />} />
        <Route path="processing" element={<Processing />} />
        <Route path="listings" element={<Listings />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="orders" element={<Orders />} />
        <Route path="shop" element={<Navigate to="/market" replace />} />
        <Route path="review" element={<Review />} />
        <Route path="accounts" element={<Accounts />} />
        <Route path="discrepancies" element={<Discrepancies />} />
        <Route path="moderation" element={<Moderation />} />
        <Route path="prices" element={<Prices />} />
        <Route path="audit" element={<Audit />} />
        <Route path="*" element={<Navigate to="/app/home" replace />} />
      </Route>
    </Routes>
  )
}
