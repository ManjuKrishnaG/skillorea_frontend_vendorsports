import React from "react";
import { Modal, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export const Underline = ({ width = "150px", children }) => (
  <span
    style={{ borderBottom: "1px solid #000", display: "inline-block", width }}
  >
    {children}
  </span>
);

const MouPdfViewer = ({
  show,
  onHide,
  selectedRowData = null,
  showContinueButton = true,
  redirectPath = "/vendor/register",
  onContinue = null,
}) => {
  const navigate = useNavigate();

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    } else {
      navigate(redirectPath);
    }
  };

  const downloadPDF = async () => {
    const pdfUrl = selectedRowData?.pdf_link;
    if (!pdfUrl) {
      console.error("No PDF URL found!");
      return;
    }

    try {
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = `MoU_${Date.now()}.pdf`;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(pdfUrl, "_blank");
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      aria-labelledby="mou-pdf-modal"
      centered
    >
      <Modal.Header closeButton></Modal.Header>
      <Modal.Body>
        <div
          id="mou-content"
          className="bg-white px-3 mt-4"
          style={{
            fontFamily: "Times New Roman, serif",
            fontSize: "12pt",
            lineHeight: "1.6",
            maxHeight: "70vh",
            overflowY: "auto",
          }}
        >
          <div className="text-center mb-5">
            <div className="fw-bold fs-5 mb-3">
              MEMORANDUM OF UNDERSTANDING (MOU)
            </div>
            <div className="fw-bold fs-5 mb-2">BETWEEN</div>
            <div className="fw-bold fs-5 mb-2">
              BR ACADEMY PRIVATE LTD, COIMBATORE
            </div>
            <div className="fw-bold fs-5 mb-2">AND</div>
            <div className="my-4 text-center">
              <span className="fw-bold">
                -----------------------------------------------
              </span>
            </div>
          </div>

          {/* <div className="text-center fw-bold fs-5 mb-4">
            MEMORANDUM OF UNDERSTANDING
          </div> */}

          {/* Section 1 */}
          <div className="mb-4">
            <div className="fw-bold mb-3">1. Parties</div>
            <p>
              This MoU is made on this{" "}
              <Underline width="30px">
                {selectedRowData?.date
                  ? new Date(selectedRowData.date).getDate()
                  : "24"}
              </Underline>{" "}
              day of{" "}
              <Underline width="80px">
                {selectedRowData?.date
                  ? new Date(selectedRowData.date).toLocaleString("default", {
                      month: "long",
                    })
                  : "July"}
              </Underline>
              ,{" "}
              {selectedRowData?.date
                ? new Date(selectedRowData.date).getFullYear()
                : "2025"}{" "}
              between the following parties:-
            </p>
            <p>
              BR Academy Private Ltd., an educational technology company focused
              on providing Sports & Arts education and training programs for
              school children, with its principal place of business at RSV
              Towers, 1247 Mettupalayam Road, Near Saibaba Temple, Coimbatore.
              641 043 hereinafter referred to as "EduTech".
            </p>
            <p>
              <Underline width="300px">
                {selectedRowData?.academy_name || "XXX Sports Academy"}
              </Underline>
              , an organization that owns and operates sports, arts training
              facilities, coaching staff, and related services, with its
              principal place of business at{" "}
              <Underline width="300px">
                {selectedRowData?.address ||
                  "No.45, North Street, Chennai - 600001"}
              </Underline>{" "}
              <Underline width="300px">
                {selectedRowData?.academy_name || "XXX Academy"}
              </Underline>{" "}
              <Underline width="300px">
                {selectedRowData?.email || "xxxacademy@email.com"}
              </Underline>
              , hereinafter referred to as "Sports Platform".
            </p>
          </div>

          {/* Section 2 */}
          <div className="mb-4">
            <div className="fw-bold mb-3">2. Purpose</div>
            <p>
              The purpose of this MoU is to establish a collaborative
              partnership to promote and deliver{" "}
              <strong>sports education and Arts activities</strong> through the{" "}
              <strong>Skillorea™ App</strong>, using the Sports Platform's
              physical infrastructure and coaching expertise.
            </p>
            <ul>
              <li>
                Develop and deliver blended sports and Arts training programs
                (on-field training).
              </li>
              <li>
                Provide access to quality coaches, Sports & Arts facilities, and
                resources for school students.
              </li>
              <li>
                Promote physical education, fitness, and sports and Arts skills
                among school children.
              </li>
            </ul>
          </div>

          {/* Section 3 */}
          <div className="mb-4">
            <div className="fw-bold mb-3">3. Scope of Collaboration</div>
            <p className="fw-bold">BR Academy shall:</p>
            <ul>
              <li>
                Provide leads through digital mode to access your sports and
                Arts academy.
              </li>
              <li>
                Facilitate online registration, scheduling, and progress
                tracking for students.
              </li>
              <li>
                Promote programs through its Skillorea™ App and other channels.
              </li>
            </ul>
            <p className="fw-bold">Sports & Arts Platform shall:</p>
            <ul>
              <li>
                Provide qualified coaches and trainers for on-field sessions.
              </li>
              <li>
                Make sports grounds, equipment, and facilities available as
                scheduled.
              </li>
              <li>
                Ensure safety and well-being of students during physical
                activities.
              </li>
              <li>
                Medical expenses for members during visits will be borne by the
                sending party.
              </li>
            </ul>
            <p className="fw-bold">Both Parties shall:</p>
            <ul>
              <li>Conduct regular assessments and feedback.</li>
              <li>Organize competitions, camps, and events mutually.</li>
              <li>Resolve disputes amicably through consultations.</li>
            </ul>
          </div>

          {/* Section 4 */}
          <div className="mb-4">
            <div className="fw-bold mb-3">4. Financial Arrangement</div>
            <ul>
              <li>Rs.100 per student per visit (1 hour/day, 20 hrs/month).</li>
              <li>Marketing and other expenses will not be deducted.</li>
              <li>
                Monthly settlements by 10<sup>th</sup> through electronic mode.
              </li>
            </ul>
          </div>

          {/* Section 5 */}
          <div className="mb-4">
            <div className="fw-bold mb-3">5. Confidentiality</div>
            <p>
              Parties will maintain confidentiality regarding data, content, and
              finances during the MoU.
            </p>
          </div>

          {/* Section 6 */}
          <div className="mb-4">
            <div className="fw-bold mb-3">6. Duration and Termination</div>
            <ul>
              <li>Valid for 3 years from signing date.</li>
              <li>60 days' notice for termination by either party.</li>
              <li>Immediate termination on legal/material breach.</li>
            </ul>
          </div>

          {/* Section 7 */}
          <div className="mb-4">
            <div className="fw-bold mb-3">7. General Provisions</div>
            <ul>
              <li>
                This MoU shows intent but is not legally binding except
                confidentiality & financial terms.
              </li>
              <li>
                Any additional operational or licensing agreements will be made
                separately.
              </li>
            </ul>
          </div>

          {/* Signatures */}
          <div className="mt-5">
            <div className="fw-bold mb-4">Signed by:</div>

            <div className="mb-5">
              <div className="fw-bold mb-2">For BR Academy Private Ltd:</div>
              <div>Name: Vimalakannan N</div>
              <div>Designation: Director</div>
              <div>
                Signature: <Underline width="200px" />
              </div>
              <div>
                Date:{" "}
                <Underline width="200px">
                  {selectedRowData?.date || "24/07/2025"}
                </Underline>
              </div>
            </div>

            <div>
              <div className="fw-bold mb-2">For Sports or Arts Academy:</div>
              <div>
                Academy Name:{" "}
                <Underline width="300px">
                  {selectedRowData?.academy_name || "XXX Academy"}
                </Underline>
              </div>
              <div>
                Signing Authority Name:{" "}
                <Underline width="300px">
                  {selectedRowData?.signingAuthority_Name || "Mr. Test"}
                </Underline>
              </div>
              <div>
                Designation:{" "}
                <Underline width="300px">
                  {selectedRowData?.designation || "Founder & Head Coach"}
                </Underline>
              </div>
              <div>
                Signature: <Underline width="200px" />
              </div>
              <div>
                Date:{" "}
                <Underline width="200px">
                  {selectedRowData?.date || "24/07/2025"}
                </Underline>
              </div>
              <div>
                Mobile No:{" "}
                <Underline width="200px">
                  {selectedRowData?.mobile_number || "+91 9876543210"}
                </Underline>
              </div>
              <div>
                Email ID:{" "}
                <Underline width="250px">
                  {selectedRowData?.email || "xxxacademy@email.com"}
                </Underline>
              </div>
            </div>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        {showContinueButton && (
          <button
            onClick={handleContinue}
            className="small text-decoration-none rounded-2 py-1 small fw-semibold"
            style={{
              backgroundColor: "#06103B",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "14px",
              fontWeight: "500",
              cursor: "pointer",
              padding: "10px 16px",
            }}
          >
            <span>Continue to Fill this Form</span>
          </button>
        )}

        {selectedRowData?.pdf_link && (
          <button
            onClick={downloadPDF}
            className="small text-decoration-none rounded-2 py-1 small fw-semibold"
            style={{
              backgroundColor: "#170645",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "14px",
              fontWeight: "500",
              cursor: "pointer",
              padding: "10px 16px",
            }}
          >
            <i className="fa-solid fa-download me-2"></i>
            <span>Download PDF</span>
          </button>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default MouPdfViewer;
