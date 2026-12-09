export function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <span className={small ? "wordmark wordmark--small" : "wordmark"}>
      <span className="sr-only">Titip</span>
      <span aria-hidden="true">
        Tit<span className="wordmark__i">ı</span>p
      </span>
    </span>
  );
}
