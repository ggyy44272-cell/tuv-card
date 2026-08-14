import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import "./VerifyCard.css";

const VerifyCard = () => {
  const [card, setCard] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cert = params.get("cert");

    if (!cert) {
      setNotFound(true);
      return;
    }

    const cards = JSON.parse(localStorage.getItem("demoCards")) || [];
    const found = cards.find((c) => c.certificateNo === cert);
    if (found) {
      setCard(found);
    } else {
      setNotFound(true);
    }
  }, []);

  const baseUrl = window.location.origin;
  const verifyUrl = `${baseUrl}/verify?cert=${card?.certificateNo || ""}`;

  if (notFound) {
    return (
      <div className="verify-container">
        <div className="verify-card">
          <h2>❌ Card Not Found</h2>
          <p>The certificate number you provided is invalid or does not exist.</p>
          <button onClick={() => (window.location.href = "/")}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="verify-container">
        <div className="verify-card">
          <h2>🔍 Verifying...</h2>
          <p>Please wait while we fetch the card details.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="verify-container">
      <div className="verify-card">
        <div className="verify-header">
          <h1>✅ Card Verification</h1>
          <p className="cert-number">Certificate: {card.certificateNo}</p>
        </div>

        <div className="verify-content">
          <div className="verify-details">
            <div className="detail-row">
              <span className="label">Name:</span>
              <span className="value">{card.name}</span>
            </div>
            <div className="detail-row">
              <span className="label">ID No:</span>
              <span className="value">{card.idNo}</span>
            </div>
            <div className="detail-row">
              <span className="label">Company:</span>
              <span className="value">{card.company || "N/A"}</span>
            </div>
            <div className="detail-row">
              <span className="label">Issued On:</span>
              <span className="value">
                {card.issuedOn ? new Date(card.issuedOn).toLocaleDateString() : "N/A"}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Valid Until:</span>
              <span className="value">
                {card.validUntil ? new Date(card.validUntil).toLocaleDateString() : "N/A"}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Model:</span>
              <span className="value">{card.model || "N/A"}</span>
            </div>
            <div className="detail-row">
              <span className="label">Trainer:</span>
              <span className="value">{card.trainer || "N/A"}</span>
            </div>
          </div>

          <div className="verify-qr">
            <h3>Scan to Verify</h3>
            <div className="qr-wrapper">
              <QRCodeSVG
                value={verifyUrl}
                level="H"
                includeMargin
                style={{
                  width: "450px",   // এইখানে যত বড় চাও তত দাও (পিক্সেলে)
                  height: "450px",
                  maxWidth: "100%",
                }}
              />
            </div>
            <p className="qr-hint">Scan this QR code to view the card online.</p>
          </div>
        </div>

        <div className="verify-actions">
          <button onClick={() => (window.location.href = "/")}>Back to Dashboard</button>
        </div>

        <div className="verify-footer">
          <p className="demo-label">DEMO / SAMPLE – Not an official document</p>
        </div>
      </div>
    </div>
  );
};

export default VerifyCard;