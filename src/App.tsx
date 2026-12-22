import { Route, Routes } from 'react-router-dom';
import { Layout } from './layout/Layout';
import { HomePage } from './features/consumer/HomePage';
import { BrandPage } from './features/consumer/BrandPage';
import { InfluencerPage } from './features/consumer/InfluencerPage';
import { FavoritesPage } from './features/consumer/FavoritesPage';
import { AlertsPage } from './features/consumer/AlertsPage';
import { InfluencerDashboard } from './features/influencer/InfluencerDashboard';
import { BrandDashboard } from './features/brand/BrandDashboard';
import { AdminDashboard } from './features/admin/AdminDashboard';

/**
 * מפת הדפים של האתר, מסודרת לפי תפקיד.
 * דפים מוגנים עטופים ב-RequireRole בתוך הקומפוננטה עצמה.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* צרכנים (כולם) */}
        <Route index element={<HomePage />} />
        <Route path="brand/:id" element={<BrandPage />} />
        <Route path="influencer/:id" element={<InfluencerPage />} />
        {/* כתובות ישנות, כדי שקישורים קודמים ימשיכו לעבוד */}
        <Route path="brands/:id" element={<BrandPage />} />
        <Route path="influencers/:id" element={<InfluencerPage />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        {/* משפיעניות */}
        <Route path="dashboard/influencer" element={<InfluencerDashboard />} />
        {/* מותגים */}
        <Route path="dashboard/brand" element={<BrandDashboard />} />
        {/* מנהלת */}
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="*" element={<HomePage />} />
      </Route>
    </Routes>
  );
}
