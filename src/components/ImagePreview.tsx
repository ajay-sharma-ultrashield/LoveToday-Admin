export function ImagePreview({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  return <div
    className="fixed inset-0 z-[80] grid place-items-center bg-black/80 p-4"
    role="presentation"
    onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
  >
    <section className="relative grid max-h-[92vh] max-w-[94vw] place-items-center" role="dialog" aria-modal="true" aria-label="Image preview">
      <button className="absolute -right-3 -top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-black/70 text-xl text-white hover:bg-black" type="button" aria-label="Close image preview" onClick={onClose}>×</button>
      <img className="max-h-[88vh] max-w-[94vw] rounded-lg object-contain" src={src} alt={alt} />
    </section>
  </div>;
}
