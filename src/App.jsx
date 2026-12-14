import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { AppLayout, ContainerOutlet } from "./components/AppLayout"
import { PublicRoute } from "./app/PublicRoute"
import { ProtectedRoute } from "./app/ProtectedRoute"
import { RoleRoute } from "./app/RoleRoute"
import { CatalogProvider } from "./context/CatalogContext"
import { CartProvider } from "./context/CartContext"
import { FavoritesProvider } from "./context/FavoritesContext"
import { CompareProvider } from "./context/CompareContext"
import { NotificationsProvider } from "./context/NotificationsContext"
import { HomePage } from "./pages/HomePage"
import { NotFound } from "./pages/NotFound"
import { LoginPage } from "./features/auth/LoginPage"
import { RegisterPage } from "./features/auth/RegisterPage"
import { ForgotPasswordPage } from "./features/auth/ForgotPasswordPage"
import { AccountPage } from "./features/auth/AccountPage"
import { CatalogPage } from "./features/catalog/CatalogPage"
import { ProductDetailPage } from "./features/catalog/ProductDetailPage"
import { FavoritesPage } from "./features/catalog/FavoritesPage"
import { ComparePage } from "./features/catalog/ComparePage"
import { CartPage } from "./features/cart/CartPage"
import { CheckoutPage } from "./features/cart/CheckoutPage"
import { OrdersPage } from "./features/orders/OrdersPage"
import { OrderDetailPage } from "./features/orders/OrderDetailPage"
import { ConsultasPage } from "./features/consultas/ConsultasPage"
import { NotificationsPage } from "./features/notifications/NotificationsPage"
import { DistributorLayout } from "./features/distributor/DistributorLayout"
import { DistributorHome } from "./features/distributor/DistributorHome"
import { ProductsPage } from "./features/distributor/ProductsPage"
import { ProductFormPage } from "./features/distributor/ProductFormPage"
import { DocumentosPage } from "./features/distributor/DocumentosPage"
import { AdminLayout } from "./features/admin/AdminLayout"
import { AdminDistribuidoresPage } from "./features/admin/AdminDistribuidoresPage"
import { AdminUsuariosPage } from "./features/admin/AdminUsuariosPage"
import { AdminCategoriasPage } from "./features/admin/AdminCategoriasPage"
import { AdminProductosPage } from "./features/admin/AdminProductosPage"
import { AdminOrdenesPage } from "./features/admin/AdminOrdenesPage"

export const App = () => {
  return (
    <BrowserRouter>
      <CatalogProvider>
        <CartProvider>
          <FavoritesProvider>
            <CompareProvider>
              <NotificationsProvider>
                <Routes>
                  {/* Solo visitantes (sin sesión) */}
                  <Route element={<PublicRoute />}>
                    <Route path="/ingresar" element={<LoginPage />} />
                    <Route path="/registro" element={<RegisterPage />} />
                    <Route path="/recuperar" element={<ForgotPasswordPage />} />
                  </Route>

                  <Route element={<AppLayout />}>
                    {/* Páginas a todo el ancho */}
                    <Route index element={<HomePage />} />
                    <Route path="/catalogo" element={<CatalogPage />} />
                    <Route path="/alquiler" element={<CatalogPage modalidadFija="alquiler" />} />
                    <Route path="/producto/:id" element={<ProductDetailPage />} />

                    {/* Paneles */}
                    <Route element={<RoleRoute roles={["distribuidor"]} />}>
                      <Route path="/distribuidor" element={<DistributorLayout />}>
                        <Route index element={<DistributorHome />} />
                        <Route path="productos" element={<ProductsPage />} />
                        <Route path="productos/nuevo" element={<ProductFormPage />} />
                        <Route path="productos/:id/editar" element={<ProductFormPage />} />
                        <Route path="ordenes" element={<OrdersPage vista="distribuidor" />} />
                        <Route path="ordenes/:id" element={<OrderDetailPage vista="distribuidor" />} />
                        <Route path="consultas" element={<ConsultasPage vista="distribuidor" />} />
                        <Route path="documentos" element={<DocumentosPage />} />
                      </Route>
                    </Route>
                    <Route element={<RoleRoute roles={["administrador"]} />}>
                      <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<AdminDistribuidoresPage />} />
                        <Route path="usuarios" element={<AdminUsuariosPage />} />
                        <Route path="categorias" element={<AdminCategoriasPage />} />
                        <Route path="productos" element={<AdminProductosPage />} />
                        <Route path="ordenes" element={<AdminOrdenesPage />} />
                      </Route>
                    </Route>

                    {/* Páginas dentro de contenedor */}
                    <Route element={<ContainerOutlet />}>
                      <Route path="/favoritos" element={<FavoritesPage />} />
                      <Route path="/comparar" element={<ComparePage />} />
                      <Route path="/carrito" element={<CartPage />} />

                      <Route element={<ProtectedRoute />}>
                        <Route path="/cuenta" element={<AccountPage />} />
                        <Route path="/notificaciones" element={<NotificationsPage />} />
                      </Route>

                      <Route element={<RoleRoute roles={["comprador"]} />}>
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/ordenes" element={<OrdersPage vista="comprador" />} />
                        <Route path="/ordenes/:id" element={<OrderDetailPage vista="comprador" />} />
                        <Route path="/consultas" element={<ConsultasPage vista="comprador" />} />
                      </Route>

                      <Route path="/como-funciona" element={<Navigate to="/#como-funciona" replace />} />
                      <Route path="*" element={<NotFound />} />
                    </Route>
                  </Route>
                </Routes>
              </NotificationsProvider>
            </CompareProvider>
          </FavoritesProvider>
        </CartProvider>
      </CatalogProvider>
    </BrowserRouter>
  )
}
