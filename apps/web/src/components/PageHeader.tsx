type Props = {
  label?: string;
  title: string;
  description?: string;
  centered?: boolean;
};

export function PageHeader({ label, title, description, centered }: Props) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {label && (
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          {label}
        </p>
      )}
      <h1
        className={`font-display text-3xl font-bold tracking-tight sm:text-4xl ${label ? "mt-3" : ""}`}
      >
        {title}
      </h1>
      {description && (
        <p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>
      )}
    </div>
  );
}
