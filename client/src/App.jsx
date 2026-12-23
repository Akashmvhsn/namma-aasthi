import { lazy, Suspense } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Navbar, { MobileNav } from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import { Loader, ProtectedRoute } from './components/Common.jsx';
import PhoneRequiredModal from './components/PhoneRequiredModal.jsx';
import { usePageScroll } from './hooks/usePageScroll.js';
import Home from './pages/Home.jsx';
import Properties from './pages/Properties.jsx';
import PropertyDetail from './pages/PropertyDetail.jsx';
import PostProperty from './pages/PostProperty.jsx';
import Chat from './pages/Chat.jsx';
import { ForgotPassword, Login, Register } from './pages/Auth.jsx';
import { Favorites, MyAds, NotFound, Profile, SellerProfile } from './pages/Account.jsx';

// Admin code is a separate bundle — regular visitors never download it.
const AdminPanel = lazy(() => import('./pages/Admin.jsx'));
const Documents = lazy(() => import('./pages/Documents.jsx')); // big sample papers: loaded only when opened
const AdminLogin = lazy(() => import('./pages/Admin.jsx').then((m) => ({ default: m.AdminLogin })));
const AdminRoute = lazy(() => import('./pages/Admin.jsx').then((m) => ({ default: m.AdminRoute })));

function Layout() {
  const { pathname } = useLocation();
  const isChat = pathname.startsWith('/chat');
  usePageScroll();

  return (
    <div className={`app ${isChat ? 'app--chat' : ''}`}>
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
      {!isChat && <Footer />}
      <MobileNav />
      <PhoneRequiredModal />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Admin area: own layout, own login, server-enforced role check */}
      <Route path="/admin/login" element={<Suspense fallback={<Loader full />}><AdminLogin /></Suspense>} />
      <Route
        path="/admin"
        element={
          <Suspense fallback={<Loader full />}>
            <AdminRoute><AdminPanel /></AdminRoute>
          </Suspense>
        }
      />

      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/property/:id" element={<PropertyDetail />} />
        <Route path="/user/:id" element={<SellerProfile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/documents" element={<Suspense fallback={<Loader />}><Documents /></Suspense>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/post" element={<PostProperty />} />
          <Route path="/property/:id/edit" element={<PostProperty />} />
          <Route path="/my-ads" element={<MyAds />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/chat/:conversationId" element={<Chat />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
