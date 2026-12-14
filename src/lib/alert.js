import Swal from "sweetalert2";

export const toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2600,
  timerProgressBar: true,
});

export function showSuccess(title) {
  return toast.fire({ icon: "success", title });
}

export function showError(error, fallback = "No fue posible completar la operación.") {
  const message = typeof error === "string" ? error : error?.message || fallback;
  return Swal.fire({
    icon: "error",
    title: "Ocurrió un error",
    text: message,
    confirmButtonText: "Ok",
    confirmButtonColor: "#0d6efd",
  });
}

export function confirmDelete(productName) {
  return Swal.fire({
    icon: "warning",
    title: "¿Eliminar producto?",
    html: `Se eliminará <strong>${escapeHtml(productName)}</strong> de forma permanente.`,
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#dc3545",
    reverseButtons: true,
    focusCancel: true,
  });
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}
 