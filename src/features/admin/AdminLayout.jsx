import { Outlet } from "react-router-dom"
import { PanelLayout } from "../../components/PanelLayout"

const ENLACES = [
  ["/admin", "Distribuidores", true],
  ["/admin/usuarios", "Usuarios"],
  ["/admin/categorias", "Categorías"],
  ["/admin/productos", "Productos"],
  ["/admin/ordenes", "Órdenes"],
]

export const AdminLayout = () => (
  <PanelLayout titulo="Administración" enlaces={ENLACES}><Outlet /></PanelLayout>
)
