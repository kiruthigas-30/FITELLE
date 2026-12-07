/**
 * Clearly marked placeholder for an original Figma asset that has not been
 * uploaded yet. Replace with the exported image once it is available.
 * Do not substitute a different photo.
 */
export default function AssetPlaceholder({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <div className={`asset-placeholder h-full w-full ${className}`} role="img" aria-label={`Placeholder: ${name}`}>
      <span>
        PLACEHOLDER
        <br />
        {name}
        <br />
        (original Figma export pending)
      </span>
    </div>
  );
}
