import React from "react";

const Pagination = ({ totalPages, currentPage, setCurrentPage, loading }) => {
  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (currentPage > 3) {
        pages.push("ellipsis");
      }

      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        if (i > 1 && i < totalPages) {
          pages.push(i);
        }
      }

      if (currentPage < totalPages - 2) {
        pages.push("ellipsis");
      }

      pages.push(totalPages);
    }

    return pages;
  };

  const handlePageChange = (page) => {
    if (!loading && page !== "ellipsis" && page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="d-flex justify-content-end align-items-center mt-3">
      {/* Previous Button */}
      <button
        className="btn btn-sm mx-1"
        disabled={currentPage === 1 || loading}
        onClick={() => handlePageChange(currentPage - 1)}
       style={{
    fontSize: "14px",
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #170645",
    background:
      currentPage === 1 || loading ? "#999999" : "#FFFFFF",
    color:
      currentPage === 1 || loading ? "#FFFFFF" : "#000000",
    cursor:
      currentPage === 1 || loading ? "not-allowed" : "pointer",
    transition: "all 0.3s ease",
  }}
      >
        Prev
      </button>

      {/* Page Numbers */}
      {getPageNumbers().map((num, index) => {
        if (num === "ellipsis") {
          return (
            <span
              key={`ellipsis-${index}`}
              className="mx-1"
              style={{
                fontSize: "14px",
                padding: "6px 12px",
                color: "#666",
              }}
            >
              ...
            </span>
          );
        }

        return (
          <button
            key={num}
            className="btn btn-sm mx-1"
            onClick={() => handlePageChange(num)}
            disabled={loading}
            style={{
              background: num === currentPage ? "#170645" : "#FFFFFF",
              color: num === currentPage ? "#FFFFFF" : "#000000",
              fontSize: "14px",
              border: "1px solid #170645",
              padding: "6px 12px",
              borderRadius: "6px",
              transition: "all 0.3s ease-in-out",
              transform: num === currentPage ? "scale(1.1)" : "scale(1)",
              boxShadow:
                num === currentPage
                  ? "0px 4px 8px rgba(0, 0, 0, 0.2)"
                  : "none",
            }}
          >
            {num}
          </button>
        );
      })}

      {/* Next Button */}
      <button
        className="btn btn-sm mx-1"
        disabled={currentPage === totalPages || loading}
        onClick={() => handlePageChange(currentPage + 1)}
        style={{
    fontSize: "14px",
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #170645",
    background:
      currentPage === totalPages || loading ? "#999999" : "#FFFFFF",
    color:
      currentPage === totalPages || loading ? "#FFFFFF" : "#000000",
    cursor:
      currentPage === totalPages || loading ? "not-allowed" : "pointer",
    transition: "all 0.3s ease",
  }}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
