import { Outlet } from "react-router-dom"
import { AppNavbar } from "./AppNavbar"
import { AppFooter } from "./AppFooter"
import { CompareBar } from "./CompareBar"
import { ScrollManager } from "./ScrollManager"

export const AppLayout = () => (
  <div className="min-vh-100 d-flex flex-column">
    <ScrollManager />
    <AppNavbar />
    <main className="flex-grow-1">
      <Outlet />
    </main>
    <AppFooter />
    <CompareBar />
  </div>
)

// Para las páginas que van dentro de un contenedor centrado
export const ContainerOutlet = () => (
  <div className="container py-4">
    <Outlet />
  </div>
)
