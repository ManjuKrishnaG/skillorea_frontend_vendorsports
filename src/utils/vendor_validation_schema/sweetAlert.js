import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";



export const sweetLoading = (title = "Please wait...") => {
  if (!document.getElementById("sweetalert-custom-style")) {
    const style = document.createElement("style");
    style.id = "sweetalert-custom-style";
   style.innerHTML = `
      .custom-loader {
        width: 50px;
        height: 50px;
        border: 4px solid #f3f3f3;
        border-top: 4px solid #423e4b;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 1rem auto;
      }

      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      .tick-container {
        width: 80px;
        height: 80px;
        margin: 0 auto 1rem;
      }

      .tick-svg {
        width: 100%;
        height: 100%;
      }

      .tick-circle {
        stroke-dasharray: 166;
        stroke-dashoffset: 166;
        stroke-width: 2;
        stroke: #00c624;
        fill: none;
        animation: circleAnim 0.6s ease-out forwards;
      }

      .tick-check {
        stroke-dasharray: 48;
        stroke-dashoffset: 48;
        stroke-width: 2;
        stroke: #00c624;
        fill: none;
        animation: checkAnim 0.4s 0.6s ease-out forwards;
      }

      @keyframes circleAnim {
        to { stroke-dashoffset: 0; }
      }

      @keyframes checkAnim {
        to { stroke-dashoffset: 0; }
      }

      .custom-swal-popup {
        max-width: 320px !important;
        padding: 1rem 1rem !important;
        border-radius: 20px;
        box-shadow: 0 6px 20px rgba(106, 66, 219, 0.2);
        text-align: center;
      }
      .custom-swal-title {
        font-size: 1rem;
        font-weight: 600;
        color: #06103B;
        margin-top: 0.8rem;
        margin-bottom: 0.5rem;
      }
      .custom-swal-html-container {
        font-size: 0.95rem;
        color: #444;
      }
      .custom-swal-confirm {
        border-radius: 8px !important;
        padding: 0.4rem 1.2rem;
        font-size: 0.85rem;
        background-color: #06103B !important;
        color: #fff !important;
        font-weight: 500;
        transition: 0.3s;
      }
        .bold-text {
  font-weight: 600;
  color: #333;
}
  .tick-check {
  stroke-dasharray: 40;
  stroke-dashoffset: 40;
  stroke-width: 2;
  fill: none;
  animation: checkAnim 0.4s 0.6s ease-out forwards;
}

    `;
    document.head.appendChild(style);
  }

  Swal.fire({
    title,
    html: `<div class="custom-loader"></div>`,
    showConfirmButton: false,
    allowOutsideClick: false,
    background: "#fff",
    customClass: {
      popup: "custom-swal-popup",
      title: "custom-swal-title",
      htmlContainer: "custom-swal-html-container",
      confirmButton: "custom-swal-confirm",
    },
  });
};


export const sweetSuccess = (title = "Success!", text = "Action completed.") => {
  Swal.fire({
    title,
    html: `
      <div class="tick-container">
        <svg class="tick-svg" viewBox="0 0 52 52">
          <circle class="tick-circle" cx="26" cy="26" r="25" fill="none" />
          <path class="tick-check" fill="none" d="M14 27l7 7 16-16" />
        </svg>
      </div>
      <div class="bold-text">${text}</div>
    `,
    showConfirmButton: false,
    timer: 3000,
    background: "#fff",
    customClass: {
      popup: "custom-swal-popup",
      title: "custom-swal-title",
      htmlContainer: "custom-swal-html-container",
      confirmButton: "custom-swal-confirm",
    },
  });
};



export const sweetError = (title = "Error!", text = "Something went wrong.") => {
  Swal.fire({
    title,
    html: `
      <div class="tick-container">
        <svg class="tick-svg" viewBox="0 0 52 52">
          <circle class="tick-circle" cx="26" cy="26" r="25" fill="none" stroke="#ff4d4f"/>
          <path class="tick-check" fill="none" stroke="#ff4d4f" d="M16 16 l20 20 M36 16 l-20 20" />
        </svg>
      </div>
      <div class="bold-text" style="color: #ff4d4f">${text}</div>
    `,
    showConfirmButton: false,
    timer: 3000,
    background: "#fff",
    customClass: {
      popup: "custom-swal-popup",
      title: "custom-swal-title",
      htmlContainer: "custom-swal-html-container",
      confirmButton: "custom-swal-confirm",
    },
  });
};


