import "./CardPreview.css";

export default function CardPreview({ card }) {
  return (
    <div className="page">

      <div className="demo-card">

        {/* Watermark */}
        <div className="watermark">
          <img src="/tuv-logo.webp" alt="" />
        </div>

        {/* Logo */}
        <div className="logo-box">
          <img src="/tuv-logo.webp" alt="Logo" />
        </div>

        {/* Information */}
        <div className="information">

          <div className="row">
            <b>Certificate No.:</b>
            <strong>{card.certificateNo}</strong>
          </div>

          <div className="row">
            <b>Ref. no.:</b>
            <strong>{card.refNo || "JUB.IVS.24.08.8520"}</strong>
          </div>

          <div className="row">
            <b>Name:</b>
            <strong>{card.name}</strong>
          </div>

          <div className="row">
            <b>ID no:</b>
            <strong>{card.idNo}</strong>
          </div>

          <div className="row">
            <b>Company:</b>
            <strong>{card.company}</strong>
          </div>

          <div className="row">
            <b>Issued on:</b>
            <strong>{card.issuedOn}</strong>
          </div>

          <div className="row">
            <b>Valid until:</b>
            <strong>{card.validUntil}</strong>
          </div>

          <div className="row">
            <b>Issuance no.:</b>
            <strong>{card.certificateNo?.slice(-8, -2)}</strong>
          </div>

          <div className="row">
            <b>Training location:</b>
            <strong>{card.trainingLocation}</strong>
          </div>

        </div>

      <div className="photo-box">
  {card.photo ? (
    <img
      src={card.photo}
      alt="Demo"
      className="card-photo"
    />
  ) : (
    "PHOTO"
  )}
</div>

        {/* Border */}
        <div className="line line-one"></div>

        {/* Statement */}
        <div className="statement">
          <div>
           The undersigned certified that the person has satisfactorily attended BV safety course
specified on the reverse side of this card.
          </div>
        </div>

        {/* Border */}
        <div className="line line-two"></div>

        {/* Footer */}
        <div className="footer">

          <div>
            For any enquiries: Tel 00966 13 3617702
          </div>

          <div className="email">
            demo@example.com
          </div>

          
            
        
        </div>

      </div>

    </div>
  );
}