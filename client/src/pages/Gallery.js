export default function Gallery() {
  const gallery = JSON.parse(localStorage.getItem("gallery")) || [];

  const deletePhoto = (index) => {
    const newPhotos = gallery.filter((_, i) => i !== index);
    localStorage.setItem("gallery", JSON.stringify(newPhotos));
    window.location.reload(); // refresh
  };

  const savePhoto = (img, index) => {
    const a = document.createElement("a");
    a.href = img;
    a.download = `capture-${index}.png`;
    a.click();
  };

  return (
    <div className="page-container">
      <div className="main-card" style={{ width: "80%", maxWidth: "900px" }}>
        <h1 style={{ textAlign: "center", marginBottom: "20px", color: "white" }}>Gallery</h1>

        {gallery.length === 0 ? (
          <p style={{ textAlign: "center" }}>No photos captured yet.</p>
        ) : (
          <div
            style={{
              display: "flex",
              gap: "15px",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {gallery.map((g, i) => (
              <div
                key={i}
                style={{
                  background: "rgba(42,42,61,0.6)",
                  padding: "10px",
                  borderRadius: "10px",
                  textAlign: "center",
                  width: "140px",
                  backdropFilter: "blur(8px)",
                }}
              >
                <img
                  src={g.img}
                  alt={`capture-${i}`}
                  style={{ width: "100%", borderRadius: "6px" }}
                />
                <p style={{ fontSize: "0.8rem", marginTop: "5px" }}>{g.emotion}</p>

                <div style={{ marginTop: "8px" }}>
                  <button
                    onClick={() => savePhoto(g.img, i)}
                    className="primary-btn"
                    style={{ marginRight: "6px", padding: "5px 10px", fontSize: "0.8rem" }}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => deletePhoto(i)}
                    style={{
                      background: "#ef4444",
                      padding: "5px 10px",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      color: "white",
                      fontSize: "0.8rem",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
