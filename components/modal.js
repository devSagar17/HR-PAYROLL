export function openModal({ title, body, onConfirm }) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";

  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `
    <div class="modal-header">
      <h2>${title}</h2>
      <button type="button" class="btn btn-ghost btn-close">Close</button>
    </div>
    <div class="modal-body">${body}</div>
    <div class="modal-footer">
      <button type="button" class="btn btn-ghost btn-cancel">Cancel</button>
      <button type="button" class="btn btn-primary btn-confirm">Save</button>
    </div>
  `;

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  const close = () => backdrop.remove();

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  modal.querySelector(".btn-close").addEventListener("click", close);
  modal.querySelector(".btn-cancel").addEventListener("click", close);
  modal.querySelector(".btn-confirm").addEventListener("click", async () => {
    if (onConfirm) await onConfirm(modal);
    close();
  });
}

