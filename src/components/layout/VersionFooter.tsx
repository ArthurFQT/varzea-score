export function VersionFooter() {
  return (
    <p className="py-4 text-center text-[10px] text-zinc-600" title={__APP_COMMIT_HASH__}>
      v{__APP_VERSION__}
    </p>
  );
}
