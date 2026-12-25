import "./skeleton.scss";

export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="loadingSkeleton" role="status" aria-label="Загрузка данных">
      {Array.from({ length: rows }, (_, i) => (
        <i key={i} aria-hidden />
      ))}
    </div>
  );
}
