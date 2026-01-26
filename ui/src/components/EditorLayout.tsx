import { useRef, useState, useCallback, useEffect } from "react";
import "./EditorLayout.css";

interface EditorLayoutProps {
  children?: React.ReactNode;
}

const EditorLayout: React.FC<EditorLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [headerHeight, setHeaderHeight] = useState(48);
  const [footerHeight, setFooterHeight] = useState(32);

  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<string | null>(null);

  const handleMouseDown = useCallback((type: string) => {
    isDraggingRef.current = type;
    document.body.style.cursor = type === "sidebar" ? "ew-resize" : "ns-resize";
    document.body.style.userSelect = "none";
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();

    if (isDraggingRef.current === "sidebar") {
      const newWidth = e.clientX - rect.left;
      if (newWidth >= 150 && newWidth <= 400) {
        setSidebarWidth(newWidth);
      }
    } else if (isDraggingRef.current === "header") {
      const newHeight = e.clientY - rect.top;
      if (newHeight >= 32 && newHeight <= 100) {
        setHeaderHeight(newHeight);
      }
    } else if (isDraggingRef.current === "footer") {
      const newHeight = rect.bottom - e.clientY;
      if (newHeight >= 24 && newHeight <= 80) {
        setFooterHeight(newHeight);
      }
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = null;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div className="editor-layout" ref={containerRef}>
      {/* 左侧边栏 */}
      <aside
        className={`sidebar ${sidebarOpen ? "open" : "collapsed"}`}
        style={{ width: sidebarOpen ? sidebarWidth : 0 }}
      >
        <div className="sidebar-content">
          <div className="sidebar-header">
            <span>文件树</span>
          </div>
          <div className="file-tree-placeholder">
            <p>📁 项目目录</p>
            <p>&nbsp;&nbsp;📁 src</p>
            <p>&nbsp;&nbsp;&nbsp;&nbsp;📄 index.md</p>
            <p>&nbsp;&nbsp;&nbsp;&nbsp;📄 readme.md</p>
            <p>&nbsp;&nbsp;📁 docs</p>
            <p>&nbsp;&nbsp;&nbsp;&nbsp;📄 guide.md</p>
          </div>
        </div>
        {sidebarOpen && (
          <div
            className="resize-handle resize-handle-sidebar"
            onMouseDown={() => handleMouseDown("sidebar")}
          />
        )}
      </aside>

      {/* 侧边栏切换按钮 */}
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{ left: sidebarOpen ? sidebarWidth : 0 }}
      >
        {sidebarOpen ? "◀" : "▶"}
      </button>

      {/* 主内容区 */}
      <main
        className="main-container"
        style={{ marginLeft: sidebarOpen ? sidebarWidth : 0 }}
      >
        {/* 页眉 */}
        <header className="header" style={{ height: headerHeight }}>
          <div className="header-content">
            <span>📝 iWonder Editor</span>
            <span className="header-info">页眉占位符 - 自定义信息区域</span>
          </div>
          <div
            className="resize-handle resize-handle-header"
            onMouseDown={() => handleMouseDown("header")}
          />
        </header>

        {/* 内容区 */}
        <div
          className="content-area"
          style={{
            height: `calc(100vh - ${headerHeight}px - ${footerHeight}px)`,
          }}
        >
          {/* 左侧填充区 */}
          <div className="content-padding left-padding" />

          {/* 中央编辑区 */}
          <div className="editor-container">
            <div className="editor-wrapper">{children}</div>
          </div>

          {/* 右侧填充区 */}
          <div className="content-padding right-padding" />
        </div>

        {/* 页脚 */}
        <footer className="footer" style={{ height: footerHeight }}>
          <div
            className="resize-handle resize-handle-footer"
            onMouseDown={() => handleMouseDown("footer")}
          />
          <div className="footer-content">
            <span>页脚占位符 - 状态信息</span>
            <span>字数: 0 | 行数: 0</span>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default EditorLayout;
