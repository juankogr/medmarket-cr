import { Link } from "react-router-dom";
import { useCompare } from "../context/CompareContext";

export const CompareBar = () => {
  const { ids, limpiar } = useCompare();
  if (ids.length === 0) return null;
  return (
    <div className="mm-compare-bar py-2">
      <div className="container d-flex align-items-center gap-3 flex-wrap">
        <span><i className="bi bi-arrow-left-right me-2" />{ids.length} {ids.length === 1 ? "producto" : "productos"} para comparar</span>
        <Link to="/comparar" className={`btn btn-light btn-sm ${ids.length < 2 ? "disabled" : ""}`} aria-disabled={ids.length < 2}>
          Comparar{ids.length < 2 ? " (elige al menos 2)" : ""}
        </Link>
        <button type="button" className="btn btn-link btn-sm text-white" onClick={limpiar}>Limpiar</button>
      </div>
    </div>
  );
};
