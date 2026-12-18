import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { fadeIn, textVariant } from "../utils/motion";
import { useAdmin } from "../hooks/useAdmin";
import { useGallery } from "../hooks/useGallery";
import { isCloudinaryConfigured } from "../config";
import Lightbox from "./Lightbox";

const PREVIEW_COUNT = 4;

const makeGallery = ({ storeKey, sectionId, heading, blurb, uploadLabel, altLabel }) => () => {
  const { isAdmin } = useAdmin();
  const { photos, uploadFiles, deletePhoto, status } = useGallery(storeKey);
  const [uploading, setUploading] = useState(false);
  const [localHint, setLocalHint] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const fileInputRef = useRef(null);

  const handleUploadClick = () => {
    if (!isCloudinaryConfigured()) {
      setLocalHint(
        "Photo hosting isn't connected yet — add your Cloudinary details in src/config.js."
      );
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    await uploadFiles(files);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDelete = async (index) => {
    if (!confirm("Delete this photo? This can't be undone.")) return;
    if (lightboxIndex !== null) setLightboxIndex(null);
    await deletePhoto(index);
  };

  const hintText = localHint || status;

  const renderThumb = (p, i, big = false) => (
    <div
      key={p.url + i}
      className={`relative ${big ? "w-[104px] h-[130px]" : "w-[84px] h-[105px]"} bg-tertiary overflow-hidden cursor-pointer group`}
      onClick={() => setLightboxIndex(i)}
    >
      <span className="absolute top-1 left-1 font-mono text-[8px] tracking-[0.08em] text-gold bg-primary/70 px-1 py-px z-[1]">
        {String(i + 1).padStart(2, "0")}
      </span>
      <img
        src={p.url}
        alt={`${altLabel} ${i + 1}`}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
      />
      {isAdmin && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(i);
          }}
          aria-label={`Delete photo ${i + 1}`}
          title="Delete photo"
          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary/80 border border-line text-white-100 text-[13px] leading-none flex items-center justify-center hover:bg-velvet hover:border-velvet transition-colors z-[1]"
        >
          ×
        </button>
      )}
    </div>
  );

  return (
    <>
      <motion.div variants={textVariant()} className="text-center">
        <p className={styles.sectionSubText}>Portfolio</p>
        <h2 className={styles.sectionHeadText}>{heading}</h2>
        <p className="text-secondary max-w-[52ch] mx-auto mt-3">{blurb}</p>
      </motion.div>

      <motion.div
        variants={fadeIn("up", "spring", 0.2, 0.8)}
        className="mt-10 flex flex-col items-center"
      >
        {photos.length === 0 && (
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-secondary">
            {isAdmin ? "No photos yet — upload your first one below." : "Photos coming soon."}
          </p>
        )}

        {photos.length > 0 && (
          <div className="bg-black-100 border border-line inline-block max-w-full">
            <div className="sprockets" aria-hidden="true" />
            <div className="flex flex-wrap justify-center gap-[2px] bg-line p-[2px]">
              {photos.slice(0, PREVIEW_COUNT).map((p, i) => renderThumb(p, i))}
            </div>
            <div className="sprockets" aria-hidden="true" />
          </div>
        )}

        {photos.length > PREVIEW_COUNT && (
          <button
            onClick={() => setShowAll(true)}
            className="mt-6 font-mono text-[12px] uppercase tracking-[0.08em] border border-gold text-gold px-5 py-2 hover:bg-gold hover:text-primary transition-colors"
          >
            View all ({photos.length})
          </button>
        )}
      </motion.div>

      {showAll &&
        createPortal(
        <div
          className="fixed inset-0 z-[90] bg-black/95 overflow-y-auto p-6 sm:p-10"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAll(false);
          }}
        >
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-gold">
                {heading} — all {photos.length}
              </p>
              <button
                onClick={() => setShowAll(false)}
                aria-label="Close"
                className="text-white-100 text-4xl leading-none bg-transparent border-none cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="flex flex-wrap gap-[2px] bg-line p-[2px]">
              {photos.map((p, i) => renderThumb(p, i, true))}
            </div>
          </div>
        </div>,
        document.body
      )}

      {isAdmin && (
        <div className="mt-9 flex flex-col items-start gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleFileChange}
          />
          <button
            onClick={handleUploadClick}
            disabled={uploading}
            className="font-mono text-[13px] uppercase tracking-[0.08em] border border-gold text-gold px-6 py-3 hover:bg-gold hover:text-primary transition-colors disabled:opacity-50"
          >
            {uploading ? "Uploading…" : uploadLabel}
          </button>

          {hintText && (
            <p className="font-mono text-[12px] text-secondary max-w-[52ch]">{hintText}</p>
          )}

          <div className="mt-2 p-5 bg-black-100 border border-line max-w-[52ch]">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-gold mb-2">
              How to upload
            </p>
            <ol className="list-decimal list-inside text-white-100 text-[14px] leading-[1.7] space-y-0.5">
              <li>
                Click <strong>"{uploadLabel}"</strong> above.
              </li>
              <li>Choose one or more image files from your device.</li>
              <li>Wait for the button to say "Uploading…" — this sends each photo to your online media library.</li>
              <li>Once it finishes, the new photo(s) appear instantly at the front of the gallery, numbered.</li>
              <li>They're now live for anyone visiting your public link.</li>
            </ol>
          </div>
        </div>
      )}

      {createPortal(
      <Lightbox
        photos={photos}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNext={() => setLightboxIndex((i) => (i + 1) % photos.length)}
        onPrev={() => setLightboxIndex((i) => (i - 1 + photos.length) % photos.length)}
      />,
      document.body
      )}
    </>
  );
};

const GallerySection = makeGallery({
  storeKey: "photos",
  heading: "Images",
  blurb: "Everyday looks — headshots, full-body shots, and lookbook images. Click any photo to view it full size.",
  uploadLabel: "+ Upload New Photo(s)",
  altLabel: "Portfolio photo",
});

const CostumeSection = makeGallery({
  storeKey: "costumePhotos",
  heading: "Costume Pics",
  blurb: "Looks from the sets — period, character and costume photos. Click any photo to view it full size.",
  uploadLabel: "+ Upload Costume Pic(s)",
  altLabel: "Costume photo",
});

export const CostumeGallery = SectionWrapper(CostumeSection, "costumes");
export default SectionWrapper(GallerySection, "gallery");
