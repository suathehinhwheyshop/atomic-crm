import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router";

import { ZALO_OA_ID } from "./config";
import { DeviceCheckPage } from "./device-check/DeviceCheckPage";
import type { Diagnostics } from "./device-check/diagnostics";
import type { KeyValueStore } from "./device-check/stores";
import { usePageTimings } from "./device-check/timings";
import { CartPage } from "./storefront/CartPage";
import { CategoryPage } from "./storefront/CategoryPage";
import { CheckoutPage } from "./storefront/CheckoutPage";
import { HomePage } from "./storefront/HomePage";
import { LoyaltyProvider } from "./storefront/LoyaltyContext";
import { OrdersPage } from "./storefront/OrdersPage";
import { ProductPage } from "./storefront/ProductPage";
import { ShopProvider } from "./storefront/ShopContext";
import type { ShopStorage } from "./storefront/useShop";

interface AppProps {
  diagnostics: Diagnostics;
  storage?: ShopStorage;
  loyaltyStore?: KeyValueStore;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function KeyedProductRoute() {
  const { slug } = useParams();
  return <ProductPage key={slug ?? ""} />;
}

function DeviceCheckRoute({ diagnostics }: { diagnostics: Diagnostics }) {
  const timings = usePageTimings();
  const { origin, pathname } = window.location;

  return (
    <DeviceCheckPage
      diagnostics={diagnostics}
      timings={timings}
      oaId={ZALO_OA_ID || null}
      pageUrl={`${origin}${pathname}`}
    />
  );
}

export function ShopRoutes({ diagnostics }: { diagnostics: Diagnostics }) {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/uu-dai" element={<HomePage dealsOnly />} />
        <Route path="/danh-muc" element={<CategoryPage />} />
        <Route path="/san-pham/:slug" element={<KeyedProductRoute />} />
        <Route path="/gio-hang" element={<CartPage />} />
        <Route path="/dat-hang" element={<CheckoutPage />} />
        <Route path="/don-hang" element={<OrdersPage />} />
        <Route path="/don-hang/:code" element={<OrdersPage />} />
        <Route
          path="/device-check"
          element={<DeviceCheckRoute diagnostics={diagnostics} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App({ diagnostics, storage, loyaltyStore }: AppProps) {
  return (
    <LoyaltyProvider store={loyaltyStore}>
      <ShopProvider storage={storage}>
        <BrowserRouter>
          <ShopRoutes diagnostics={diagnostics} />
        </BrowserRouter>
      </ShopProvider>
    </LoyaltyProvider>
  );
}
