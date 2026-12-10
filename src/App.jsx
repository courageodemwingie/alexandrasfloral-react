
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef
} from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from "react-router-dom";

import AnnouncementBar from "./components/AnnouncementBar.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";

// Customer pages - lazy loaded
const Home = lazy(() => import("./pages/Home.jsx"));
const Shop = lazy(() => import("./pages/Shop.jsx"));
const Category = lazy(() => import("./pages/Category.jsx"));
const ProductDetails = lazy(() => import("./pages/ProductDetails.jsx"));
const Cart = lazy(() => import("./pages/Cart.jsx"));
const Checkout = lazy(() => import("./pages/Checkout.jsx"));
const BridalLookbook = lazy(() => import("./pages/BridalLookbook.jsx"));
const FAQ = lazy(() => import("./pages/FAQ.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));

// Journal pages - lazy loaded
const Journal = lazy(() => import("./pages/Journal.jsx"));
const JournalCategory = lazy(() => import("./pages/JournalCategory.jsx"));
const JournalArticle = lazy(() => import("./pages/JournalArticle.jsx"));

// Admin pages - lazy loaded
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin.jsx"));
const AdminForgotPassword = lazy(
  () => import("./pages/admin/AdminForgotPassword.jsx")
);
const AdminResetPassword = lazy(
  () => import("./pages/admin/AdminResetPassword.jsx")
);
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout.jsx"));
const AdminDashboard = lazy(
  () => import("./pages/admin/AdminDashboard.jsx")
);
const AdminProducts = lazy(
  () => import("./pages/admin/AdminProducts.jsx")
);
const AdminProductForm = lazy(
  () => import("./pages/admin/AdminProductForm.jsx")
);

// Admin enquiry pages
const AdminEnquiries = lazy(
  () => import("./pages/admin/AdminEnquiries.jsx")
);
const AdminEnquiryDetails = lazy(
  () => import("./pages/admin/AdminEnquiryDetails.jsx")
);

// Admin order pages
const Orders = lazy(() => import("./pages/orders/Orders.jsx"));
const CreateOrder = lazy(() => import("./pages/orders/CreateOrder.jsx"));
const OrderDetails = lazy(() => import("./pages/orders/OrderDetails.jsx"));

// Admin authentication and context
import AdminProtectedRoute from "./components/AdminProtectedRoute.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { AdminAuthProvider } from "./context/AdminAuthContext.jsx";

// Loading fallback
function PageLoader() {
  return (
    <div
      className="page-loading"
      role="status"
      aria-live="polite"
    >
      <p>Loading...</p>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const lastTrackedPage = useRef("");

  // Exclude the entire admin area from GA4
  useLayoutEffect(() => {
    const isAdminPage = location.pathname.startsWith("/admin");

    window["ga-disable-G-1HNGR1PN7D"] = isAdminPage;

    if (isAdminPage) {
      lastTrackedPage.current = "";
      return;
    }

    const pageKey = `${location.pathname}${location.search}${location.hash}`;

    if (lastTrackedPage.current === pageKey) return;

    lastTrackedPage.current = pageKey;

    // Google Analytics
    if (typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_path: pageKey,
        page_title: document.title,
        page_location: window.location.href
      });
    }

    // Meta Pixel
    if (typeof window.fbq === "function") {
      window.fbq("track", "PageView");
    }

    // TikTok Pixel
    if (window.ttq && typeof window.ttq.page === "function") {
      window.ttq.page();
    }
  }, [
    location.pathname,
    location.search,
    location.hash
  ]);

  const isCheckoutPage = location.pathname === "/checkout";
  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <>
      {!isCheckoutPage && !isAdminPage && (
        <>
          <AnnouncementBar />
          <Header />
        </>
      )}

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Customer storefront */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:categorySlug" element={<Category />} />
          <Route path="/product/:productSlug" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/bridal-lookbook" element={<BridalLookbook />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Journal */}
          <Route path="/journal" element={<Journal />} />
          <Route
            path="/journal/category/:categorySlug"
            element={<JournalCategory />}
          />
          <Route path="/journal/:slug" element={<JournalArticle />} />

          {/* Admin authentication */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/forgot-password"
            element={<AdminForgotPassword />}
          />
          <Route
            path="/admin/reset-password"
            element={<AdminResetPassword />}
          />

          {/* Protected admin pages */}
          <Route element={<AdminProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />

              {/* Products */}
              <Route path="products" element={<AdminProducts />} />
              <Route path="products/new" element={<AdminProductForm />} />
              <Route
                path="products/:productId"
                element={<AdminProductForm />}
              />

              {/* Enquiries */}
              <Route path="enquiries" element={<AdminEnquiries />} />
              <Route
                path="enquiries/:enquiryId"
                element={<AdminEnquiryDetails />}
              />

              {/* Orders */}
              <Route path="orders" element={<Orders />} />
              <Route path="orders/new" element={<CreateOrder />} />
              <Route path="orders/:orderId" element={<OrderDetails />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>

      {!isCheckoutPage && !isAdminPage && <Footer />}
    </>
  );
}

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <AdminAuthProvider>
          <AppLayout />
        </AdminAuthProvider>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
