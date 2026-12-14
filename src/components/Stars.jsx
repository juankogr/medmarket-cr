// Estrellas de solo lectura (valor decimal) o seleccionables (onChange)
export const Stars = ({ value = 0, onChange, size = "1rem" }) => {
  if (onChange) {
    return (
      <div className="mm-stars" role="radiogroup" aria-label="Puntuación">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} de 5`}
            className="btn btn-link p-0 me-1 text-decoration-none mm-stars"
            style={{ fontSize: "1.6rem" }}
            onClick={() => onChange(n)}
          >
            <i className={`bi ${n <= value ? "bi-star-fill" : "bi-star"}`} />
          </button>
        ))}
      </div>
    );
  }
  const redondeado = Math.round(value);
  return (
    <span className="mm-stars" style={{ fontSize: size }} aria-label={`${value} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={`bi bi-star-fill ${n <= redondeado ? "" : "off"}`} />
      ))}
    </span>
  );
};
