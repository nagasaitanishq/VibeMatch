import { useState, useRef, useEffect } from "react";
import "./UploadCard.css";

function UploadCard({
  image,
  setImage,
  prompt,
  setPrompt,
  language,
  setLanguage,
  uploadImage,
  loading,
}) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);

  const fileInputRef = useRef(null);

  // ========================================
  // IMAGE PREVIEW
  // ========================================

  useEffect(() => {
    if (!image) {
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(image);

    setPreview(objectUrl);

    // Clean up old object URL
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [image]);


  // ========================================
  // HANDLE FILE
  // ========================================

  const handleFile = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    setImage(file);
  };


  // ========================================
  // DRAG & DROP
  // ========================================

  const handleDrop = (e) => {
    e.preventDefault();

    setDragActive(false);

    const file = e.dataTransfer.files?.[0];

    if (file) {
      handleFile(file);
    }
  };


  // ========================================
  // REMOVE IMAGE
  // ========================================

  const removeImage = () => {
    setImage(null);

    setPreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };


  // ========================================
  // UPLOAD
  // ========================================

  const handleUpload = () => {
    if (!image && prompt.trim() === "") {
      alert("Please upload an image or enter a description.");
      return;
    }

    uploadImage();
  };


  // ========================================
  // JSX
  // ========================================

  return (
    <div className="upload-card">

      <h2>🎵 Find Your Perfect Song</h2>

      <p>
        Upload an image, describe the songs you want, or do both.
      </p>


      {/* ========================================
          IMAGE DROP AREA
          ======================================== */}

      <div
        className={`drop-zone ${
          dragActive ? "active" : ""
        }`}

        onDragEnter={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}

        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}

        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}

        onDrop={handleDrop}
      >

        {preview ? (
          <>
            <img
              src={preview}
              alt="Selected preview"
              className="preview-image"
            />

            <button
              type="button"
              className="remove-image-btn"
              onClick={removeImage}
            >
              ❌ Remove Image
            </button>
          </>
        ) : (
          <>
            <h3>📂 Drop Image Here</h3>

            <p>
              or choose a file below
            </p>
          </>
        )}


        {/* Hidden file input */}

        <input
          ref={fileInputRef}
          type="file"
          id="fileInput"
          hidden
          accept=".jpg,.jpeg,.png,.webp,.heic,image/*"
          onChange={(e) =>
            handleFile(e.target.files?.[0])
          }
        />


        {/* Browse button */}

        <button
          type="button"
          className="browse-btn"
          onClick={() =>
            fileInputRef.current?.click()
          }
        >
          📁 Browse Files
        </button>

      </div>


      {/* ========================================
          PROMPT
          ======================================== */}

      <div className="prompt-section">

        <label>
          Describe what you want (Optional)
        </label>

        <textarea
          placeholder={`Example:
I want beautiful Telugu melody songs
Recommend relaxing songs for a rainy evening
Suggest energetic gym songs`}
          value={prompt}
          onChange={(e) =>
            setPrompt(e.target.value)
          }
          rows={5}
        />

      </div>


      {/* ========================================
          LANGUAGE
          ======================================== */}

      <div className="language-section">

        <label>
          Select Song Language
        </label>

        <select
          value={language}
          onChange={(e) =>
            setLanguage(e.target.value)
          }
        >

          <option value="Any">
            🌍 Any Language
          </option>


          {/* Indian Languages */}

          <optgroup label="🇮🇳 Indian Languages">

            <option value="Telugu">
              Telugu
            </option>

            <option value="Hindi">
              Hindi
            </option>

            <option value="Tamil">
              Tamil
            </option>

            <option value="Kannada">
              Kannada
            </option>

            <option value="Malayalam">
              Malayalam
            </option>

            <option value="Bengali">
              Bengali
            </option>

            <option value="Marathi">
              Marathi
            </option>

            <option value="Punjabi">
              Punjabi
            </option>

            <option value="Gujarati">
              Gujarati
            </option>

            <option value="Odia">
              Odia
            </option>

            <option value="Assamese">
              Assamese
            </option>

          </optgroup>


          {/* International Languages */}

          <optgroup label="🌍 International Languages">

            <option value="English">
              English
            </option>

            <option value="Spanish">
              Spanish
            </option>

            <option value="French">
              French
            </option>

            <option value="German">
              German
            </option>

            <option value="Italian">
              Italian
            </option>

            <option value="Portuguese">
              Portuguese
            </option>

            <option value="Russian">
              Russian
            </option>

            <option value="Japanese">
              Japanese
            </option>

            <option value="Korean">
              Korean
            </option>

            <option value="Chinese">
              Chinese
            </option>

            <option value="Arabic">
              Arabic
            </option>

            <option value="Turkish">
              Turkish
            </option>

          </optgroup>

        </select>

      </div>


      {/* ========================================
          RECOMMEND BUTTON
          ======================================== */}

      <button
        type="button"
        onClick={handleUpload}
        disabled={loading}
      >
        {loading
          ? "🎵 Finding Songs..."
          : "🎵 Recommend Songs"}
      </button>

    </div>
  );
}

export default UploadCard;