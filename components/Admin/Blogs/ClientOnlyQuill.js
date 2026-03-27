import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";

// Fix React 19 compatibility issues with ReactQuill
if (typeof window !== "undefined") {
  // Polyfill findDOMNode for React 19 compatibility
  const ReactDOM = require('react-dom');
  if (!ReactDOM.findDOMNode) {
    ReactDOM.findDOMNode = (instance) => {
      if (instance && instance.current) {
        return instance.current;
      }
      if (instance && typeof instance.getDOMNode === 'function') {
        return instance.getDOMNode();
      }
      return instance;
    };
  }

  // Suppress deprecated warnings
  const originalConsoleWarn = console.warn;
  console.warn = (...args) => {
    if (
      typeof args[0] === 'string' && 
      (args[0].includes('findDOMNode') || 
       args[0].includes('ReactDOMComponent') ||
       args[0].includes('componentWillReceiveProps'))
    ) {
      return;
    }
    originalConsoleWarn.apply(console, args);
  };
}

const ReactQuill = dynamic(() => import("react-quill"), {
  ssr: false,
  loading: () => (
    <div className="h-72 bg-gray-700 rounded-md flex items-center justify-center border border-gray-600">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
        <p className="text-gray-400 text-sm">Loading editor...</p>
      </div>
    </div>
  ),
});

const ClientOnlyQuill = ({
  value,
  onChange,
  placeholder,
  className,
  modules,
  formats,
}) => {
  const [hasMounted, setHasMounted] = useState(false);
  const [editorValue, setEditorValue] = useState(value || "");
  const quillRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    setHasMounted(true);
    // Import CSS dynamically
    import("react-quill/dist/quill.snow.css");
  }, []);

  // Update editor value when prop value changes (important for loading existing content)
  useEffect(() => {
    if (hasMounted && value !== undefined && value !== editorValue) {
      setEditorValue(value || "");
    }
  }, [value, hasMounted, editorValue]);

  const handleChange = (content, delta, source, editor) => {
    setEditorValue(content);
    if (onChange) {
      onChange(content);
    }
  };

  if (!hasMounted) {
    return (
      <div className="h-72 bg-gray-700 rounded-md flex items-center justify-center border border-gray-600">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-400 text-sm">Loading editor...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Custom styles for dark theme */}
      <style jsx global>{`
        .ql-toolbar {
          border-top: 1px solid #4b5563 !important;
          border-left: 1px solid #4b5563 !important;
          border-right: 1px solid #4b5563 !important;
          border-bottom: none !important;
          background: #374151 !important;
          border-radius: 6px 6px 0 0 !important;
        }

        .ql-toolbar .ql-stroke {
          fill: none;
          stroke: #e5e7eb !important;
        }

        .ql-toolbar .ql-fill {
          fill: #e5e7eb !important;
          stroke: none;
        }

        .ql-toolbar .ql-picker-label {
          color: #e5e7eb !important;
        }

        .ql-toolbar .ql-picker {
          color: #e5e7eb !important;
        }

        .ql-toolbar .ql-picker-options {
          background: #374151 !important;
          border: 1px solid #4b5563 !important;
        }

        .ql-toolbar .ql-picker-item:hover {
          background: #4b5563 !important;
          color: #fff !important;
        }

        .ql-container {
          border-bottom: 1px solid #4b5563 !important;
          border-left: 1px solid #4b5563 !important;
          border-right: 1px solid #4b5563 !important;
          border-top: none !important;
          background: #1f2937 !important;
          border-radius: 0 0 6px 6px !important;
          font-family: inherit !important;
        }

        .ql-editor {
          min-height: 300px !important;
          font-size: 14px !important;
          line-height: 1.6 !important;
          padding: 20px !important;
          color: #e5e7eb !important;
          background: #1f2937 !important;
        }

        .ql-editor.ql-blank::before {
          color: #9ca3af !important;
          font-style: italic !important;
          left: 20px !important;
        }

        .ql-editor p {
          color: #e5e7eb !important;
        }

        .ql-editor h1,
        .ql-editor h2,
        .ql-editor h3,
        .ql-editor h4,
        .ql-editor h5,
        .ql-editor h6 {
          color: #f3f4f6 !important;
        }

        .ql-snow .ql-tooltip {
          background: #374151 !important;
          border: 1px solid #4b5563 !important;
          color: #e5e7eb !important;
          z-index: 1000 !important;
        }

        .ql-snow .ql-tooltip input[type="text"] {
          background: #1f2937 !important;
          border: 1px solid #4b5563 !important;
          color: #e5e7eb !important;
        }

        .ql-snow .ql-tooltip a.ql-action::after {
          color: #60a5fa !important;
        }

        .ql-snow .ql-tooltip a.ql-remove::before {
          color: #ef4444 !important;
        }
      `}</style>

      <div ref={containerRef} className="relative">
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={editorValue}
          onChange={handleChange}
          placeholder={placeholder}
          className={className}
          modules={
            modules || {
              toolbar: [
                [{ header: [1, 2, 3, 4, 5, 6, false] }],
                [{ font: [] }],
                [{ size: ["small", false, "large", "huge"] }],
                ["bold", "italic", "underline", "strike"],
                [{ color: [] }, { background: [] }],
                [{ script: "sub" }, { script: "super" }],
                ["blockquote", "code-block"],
                [{ list: "ordered" }, { list: "bullet" }],
                [{ indent: "-1" }, { indent: "+1" }],
                [{ direction: "rtl" }],
                [{ align: [] }],
                ["link", "image", "video"],
                ["clean"],
              ],
              clipboard: {
                matchVisual: false,
              },
            }
          }
          formats={
            formats || [
              "header",
              "font",
              "size",
              "bold",
              "italic",
              "underline",
              "strike",
              "color",
              "background",
              "script",
              "blockquote",
              "code-block",
              "list",
              "bullet",
              "indent",
              "direction",
              "align",
              "link",
              "image",
              "video",
            ]
          }
          style={{
            minHeight: "350px",
          }}
        />
      </div>
    </>
  );
};

export default ClientOnlyQuill;
