import "./CardBack.css";
import { QRCodeCanvas } from "qrcode.react";

export default function CardBack({ card }) {
  if (!card) return null;

  // =========================
  // QR VERIFICATION URL
  // =========================
  const verificationUrl =
    `${window.location.origin}/?certificate=${encodeURIComponent(
      card.certificateNo
    )}`;

  return (
    <div className="back-page">
      <div className="back-card">

        {/* ================= QR ================= */}
        <div className="qr-area">
          <QRCodeCanvas
            value={verificationUrl}
            size={450}
            bgColor="#ffffff"
            fgColor="#000000"
            level="H"
            includeMargin={true}
          />
        </div>


        {/* ================= RIGHT INFORMATION ================= */}
        <div className="back-information">

          <div className="back-row">
            CERTIFICATE NO/: {card.certificateNo}
          </div>

          <div className="back-row">
            TYPE : {card.type}
          </div>

          <div className="back-row">
            MODEL : {card.model}
          </div>

          <div className="back-row">
            TRAINER : {card.trainer}
          </div>

        </div>


        {/* ================= DISCLAIMER ================= */}
        <div className="back-disclaimer">

          <p>
            This card does not release the operator from his duty
            obligation with regards to the safehandling, performance
            in operation and/or reliability of the listed equipment.
            Any person not part of the contract pursuant which this
            card is delivered may not assert a claim against Bureau
            Veritas for any liability arising out of errors or omissions
            which may be contained in said card or for errors of
            judgment, fault or negligence committed by personnel of
            the
            society or of its Agents in est. or issuance of this card
            and in connection with any activities for which it may
            provide. SAG license is client responsibility.
          </p>

        </div>


        {/* ================= VERIFY ================= */}
        <div className="verify-text">
          SCAN THE QR CODE FOR DEMO VERIFICATION
        </div>


        {/* ================= DEMO ================= */}
        <div className="demo-mark"></div>

      </div>
    </div>
  );
}