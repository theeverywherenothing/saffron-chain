import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from './ui/Toaster'
import Landing from './landing/Landing'
import { PublicLayout } from './public/PublicLayout'
import Verify from './public/Verify'
import Market from './public/Market'
import ListingDetail from './public/ListingDetail'
import Checkout from './public/Checkout'
import { WorkspaceRoutes } from './workspace/WorkspaceRoutes'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<PublicLayout />}>
          <Route path="/verify" element={<Verify />} />
          <Route path="/verify/:id" element={<Verify />} />
          <Route path="/market" element={<Market />} />
          <Route path="/market/:listingId" element={<ListingDetail />} />
          <Route path="/checkout" element={<Checkout />} />
        </Route>
        <Route path="/app/*" element={<WorkspaceRoutes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </HashRouter>
  )
}
