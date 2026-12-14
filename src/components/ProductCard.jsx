import { Link } from "react-router-dom";
import { useFavorites } from "../context/FavoritesContext";
import { useCompare } from "../context/CompareContext";
import { useCart } from "../context/CartContext";
import { permiteAlquiler, permiteCompra } from "../domain/pricing";
import { toast } from "../lib/alert";
import { PrecioProducto } from "./PrecioProducto";
import { Stars } from "./Stars";

export const ProductCard = ({ producto: p }) => {
  const { esFavorito, toggle } = useFavorites();
  const { enComparador, toggle: toggleComparar } = useCompare();
  const { agregar } = useCart();
  const agotado = !(Number(p.stock) > 0);
  const soloCompra = permiteCompra(p) && !permiteAlquiler(p);

  function agregarRapido() {
    agregar({ id_producto: p.id, modo: "compra", cantidad: 1 });
    toast.fire({ icon: "success", title: "Agregado al carrito" });
  }

  return (
    <article className="mm-product mm-card-hover">
      <div className="position-relative">
        {p.imagenes?.[0] ? (
          <img className="mm-product-img" src={p.imagenes[0]} alt={p.nombre} loading="lazy" />
        ) : (
          <div className="mm-product-noimg"><i className="bi bi-image" /></div>
        )}
        <div className="mm-product-badges">
          {permiteCompra(p) && <span className="badge text-bg-light border">Compra</span>}
          {permiteAlquiler(p) && <span className="badge text-bg-info">Alquiler</span>}
          {p.condicion === "reacondicionado" && <span className="badge text-bg-warning">Reacondicionado</span>}
        </div>
        <button
          type="button"
          className={`mm-fav ${esFavorito(p.id) ? "active" : ""}`}
          aria-label={esFavorito(p.id) ? "Quitar de favoritos" : "Agregar a favoritos"}
          aria-pressed={esFavorito(p.id)}
          onClick={() => toggle(p.id)}
        >
          <i className={`bi ${esFavorito(p.id) ? "bi-heart-fill" : "bi-heart"}`} />
        </button>
      </div>
      <div className="p-3 d-flex flex-column gap-2 flex-grow-1">
        <div className="small mm-text-teal fw-semibold">{p.nombre_categoria}</div>
        <h3 className="h6 mb-0"><Link to={`/producto/${p.id}`}>{p.nombre}</Link></h3>
        <div className="small text-body-secondary">{p.nombre_distribuidor}</div>
        <div className="small">
          {p.rating_cantidad > 0 ? (
            <><Stars value={p.rating_promedio} /> <span className="text-body-secondary">({p.rating_cantidad})</span></>
          ) : (
            <span className="text-body-secondary">Sin calificaciones</span>
          )}
        </div>
        <PrecioProducto producto={p} />
        <div className={`small ${agotado ? "text-danger" : "text-body-secondary"}`}>
          {agotado ? "Agotado" : `${p.stock} disponibles`}
        </div>
        <div className="mt-auto d-flex gap-2 pt-2 align-items-center">
          {soloCompra && !agotado ? (
            <button type="button" className="btn btn-primary btn-sm flex-grow-1" onClick={agregarRapido}>
              <i className="bi bi-bag-plus me-1" />Agregar
            </button>
          ) : (
            <Link to={`/producto/${p.id}`} className="btn btn-primary btn-sm flex-grow-1">
              {permiteAlquiler(p) ? "Ver opciones" : "Ver detalle"}
            </Link>
          )}
          <button
            type="button"
            className={`btn btn-sm ${enComparador(p.id) ? "btn-secondary" : "btn-outline-secondary"}`}
            aria-pressed={enComparador(p.id)}
            title="Comparar"
            onClick={() => toggleComparar(p.id)}
          >
            <i className="bi bi-arrow-left-right" /><span className="visually-hidden"> Comparar</span>
          </button>
        </div>
      </div>
    </article>
  );
};
