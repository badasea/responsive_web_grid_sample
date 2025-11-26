import React, { useState, useEffect, useMemo } from "react";

const viewports = [
  { id: 1, label: "Mobile_Min", width: 375, height: 600 },
  { id: 2, label: "Mobile_Max", width: 768, height: 600 },
  { id: 3, label: "Tablet", width: 1000, height: 600 },
  { id: 4, label: "Desktop", width: 1920, height: 1000 },
];

// 윈도우 크기 실시간 감지 훅
function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    function onResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return size;
}

export default function MultiView() {
  const { width: windowWidth, height: windowHeight } = useWindowSize();

  // 브라우저 창 크기에서 여백(패딩 등) 빼서 컨테이너 크기 산출
  const containerWidth = windowWidth * 0.95; // 좌우 5% 패딩
  const containerHeight = windowHeight * 0.8; // 위아래 20% 여유 (주소창, 버튼 등 고려)

  const [url, setUrl] = useState("https://www.parnashotel.com/");
  const [selectedIds, setSelectedIds] = useState<number[]>(
    viewports.map((vp) => vp.id)
  );

  // 각 뷰포트에 대응하는 축소 비율 계산 (2x2 그리드 기준)
  const scaleFactors = useMemo(() => {
    const perWidth = containerWidth / 2;
    const perHeight = containerHeight / 2;

    return viewports.map(({ width, height }) => {
      const scaleX = perWidth / width;
      const scaleY = perHeight / height;
      return Math.min(scaleX, scaleY);
    });
  }, [containerWidth, containerHeight]);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
  };

  const handleSelectChange = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((sid) => sid !== id));
    } else {
      if (selectedIds.length >= 4) return;
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectedViewports = viewports.filter((vp) =>
    selectedIds.includes(vp.id)
  );

  return (
    <div
      style={{
        padding: 24,
        backgroundColor: "#f9fafe",
        minHeight: "100vh",
        color: "#222",
        boxSizing: "border-box",
      }}
    >
      <label htmlFor="url-input" style={{ fontWeight: "700", fontSize: 18 }}>
        Enter URL to test:
      </label>
      <input
        id="url-input"
        type="text"
        value={url}
        onChange={handleUrlChange}
        placeholder="https://example.com"
        style={{
          width: "100%",
          padding: "10px 14px",
          margin: "12px 0 24px",
          fontSize: 16,
          borderRadius: 6,
          border: "1px solid #ccc",
          boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
          outline: "none",
          transition: "border-color 0.2s ease",
        }}
        onFocus={(e) => (e.currentTarget.style.borderColor = "#3f51b5")}
        onBlur={(e) => (e.currentTarget.style.borderColor = "#ccc")}
      />

      <div style={{ marginBottom: 24 }}>
        <strong style={{ fontSize: 17 }}>Select viewports (max 4):</strong>
        <div
          style={{ display: "flex", gap: 14, marginTop: 12, flexWrap: "wrap" }}
        >
          {viewports.map(({ id, label }) => {
            const isSelected = selectedIds.includes(id);
            const isDisabled = !isSelected && selectedIds.length >= 4;
            return (
              <button
                key={id}
                onClick={() => handleSelectChange(id)}
                disabled={isDisabled}
                style={{
                  padding: "8px 18px",
                  cursor: isDisabled ? "not-allowed" : "pointer",
                  backgroundColor: isSelected ? "#3f51b5" : "white",
                  color: isSelected ? "white" : "#444",
                  border: `2px solid ${isSelected ? "#3f51b5" : "#ccc"}`,
                  borderRadius: 8,
                  fontWeight: "600",
                  fontSize: 15,
                  userSelect: "none",
                  boxShadow: isSelected
                    ? "0 4px 8px rgba(63,81,181,0.3)"
                    : "none",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isDisabled && !isSelected)
                    e.currentTarget.style.borderColor = "#3f51b5";
                }}
                onMouseLeave={(e) => {
                  if (!isDisabled && !isSelected)
                    e.currentTarget.style.borderColor = "#ccc";
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: containerHeight + 40,
          minHeight: containerHeight + 40,
        }}
      >
        <div
          style={{
            width: containerWidth,
            height: containerHeight,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: selectedViewports.length > 2 ? "1fr 1fr" : "1fr",
            gap: 24,
            borderRadius: 12,
            border: "1px solid #ddd",
            overflow: "hidden",
            boxSizing: "border-box",
            backgroundColor: "white",
            boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
          }}
        >
          {selectedViewports.map(({ id, label, width, height }) => {
            const idx = viewports.findIndex((vp) => vp.id === id);
            const scale = scaleFactors[idx];
            const scaledWidth = width * scale;
            const scaledHeight = height * scale;
            return (
              <div
                key={id}
                style={{
                  width: scaledWidth,
                  height: scaledHeight,
                  overflow: "hidden",
                  borderRadius: 12,
                  position: "relative",
                  boxSizing: "border-box",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
                  backgroundColor: "white",
                  border: "1px solid #e0e0e0",
                  transition: "box-shadow 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow =
                    "0 8px 20px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow =
                    "0 4px 10px rgba(0,0,0,0.05)";
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 6,
                    left: 6,
                    background: "#f0f0f0",
                    padding: "3px 8px",
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: "700",
                    zIndex: 10,
                    color: "#444",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    userSelect: "none",
                  }}
                >
                  {label} ({width}×{height})
                </div>
                <iframe
                  src={url}
                  title={`viewport-${label}`}
                  width={width}
                  height={height}
                  style={{
                    border: "none",
                    transformOrigin: "top left",
                    transform: `scale(${scale})`,
                    display: "block",
                    pointerEvents: "auto",
                    userSelect: "none",
                  }}
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
