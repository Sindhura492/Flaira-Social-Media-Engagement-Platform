"use client";

export function SocialMediaWatermark() {
  return (
    <div 
      className="fixed inset-0 overflow-hidden pointer-events-none" 
      style={{ 
        zIndex: 1,
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      {/* Instagram Watermark */}
      <div
        className="absolute select-none"
        style={{
          top: "10%",
          left: "8%",
          fontSize: "150px",
          opacity: 0.25,
          background:
            "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          fontWeight: "bold",
          lineHeight: 1,
        }}
      >
        📸
      </div>

      {/* LinkedIn Watermark */}
      <div 
        className="absolute select-none"
        style={{
          top: "25%",
          right: "12%",
          fontSize: "150px",
          opacity: 0.25,
          color: "#0077b5",
          fontWeight: "bold",
          lineHeight: 1,
        }}
      >
        💼
      </div>

      {/* Facebook Watermark */}
      <div 
        className="absolute select-none"
        style={{
          bottom: "25%",
          left: "10%",
          fontSize: "150px",
          opacity: 0.25,
          color: "#1877f2",
          fontWeight: "bold",
          lineHeight: 1,
        }}
      >
        📘
      </div>

      {/* X (Twitter) Watermark */}
      <div 
        className="absolute select-none"
        style={{
          bottom: "10%",
          right: "8%",
          fontSize: "150px",
          opacity: 0.25,
          color: "#000000",
          fontWeight: "bold",
          lineHeight: 1,
        }}
      >
        🐦
      </div>

      {/* Additional subtle watermarks scattered */}
      <div 
        className="absolute select-none"
        style={{
          top: "35%",
          left: "25%",
          fontSize: "100px",
          opacity: 0.2,
          background:
            "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          lineHeight: 1,
        }}
      >
        📸
      </div>
      <div 
        className="absolute select-none"
        style={{
          top: "50%",
          right: "30%",
          fontSize: "100px",
          opacity: 0.2,
          color: "#0077b5",
          lineHeight: 1,
        }}
      >
        💼
      </div>
      <div 
        className="absolute select-none"
        style={{
          bottom: "35%",
          left: "30%",
          fontSize: "100px",
          opacity: 0.2,
          color: "#1877f2",
          lineHeight: 1,
        }}
      >
        📘
      </div>
      <div 
        className="absolute select-none"
        style={{
          top: "65%",
          right: "25%",
          fontSize: "100px",
          opacity: 0.2,
          color: "#000000",
          lineHeight: 1,
        }}
      >
        🐦
      </div>
      
      {/* More scattered watermarks for better coverage */}
      <div 
        className="absolute select-none"
        style={{
          top: "20%",
          right: "20%",
          fontSize: "80px",
          opacity: 0.18,
          background:
            "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          lineHeight: 1,
        }}
      >
        📸
      </div>
      <div 
        className="absolute select-none"
        style={{
          bottom: "20%",
          left: "50%",
          fontSize: "80px",
          opacity: 0.18,
          color: "#0077b5",
          lineHeight: 1,
        }}
      >
        💼
      </div>
      <div 
        className="absolute select-none"
        style={{
          top: "75%",
          left: "20%",
          fontSize: "80px",
          opacity: 0.18,
          color: "#1877f2",
          lineHeight: 1,
        }}
      >
        📘
      </div>
      <div 
        className="absolute select-none"
        style={{
          bottom: "50%",
          right: "15%",
          fontSize: "80px",
          opacity: 0.18,
          color: "#000000",
          lineHeight: 1,
        }}
      >
        🐦
      </div>
    </div>
  );
}
